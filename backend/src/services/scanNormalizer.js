const Asset = require('../models/Asset');
const Vulnerability = require('../models/Vulnerability');
const Setting = require('../models/Setting');
const { logAudit, createNotification } = require('../middlewares/logger');

const getSlaDays = async (severite, settings) => {
  const s = settings || (await Setting.findOne()) || {};
  switch (severite) {
    case 'Critical':
      return s.slaCriticalJours || 2;
    case 'High':
      return s.slaHighJours || 7;
    case 'Medium':
      return s.slaMediumJours || 30;
    case 'Low':
      return s.slaLowJours || 90;
    default:
      return 90;
  }
};

const upsertAssetFromHost = async (host, userId) => {
  let asset = await Asset.findOne({ adresseIP: host.ip });

  if (!asset) {
    asset = await Asset.create({
      nom: host.hostname ? host.hostname : `Hôte ${host.ip}`,
      adresseIP: host.ip,
      hostname: host.hostname || `host-${host.ip.replace(/\./g, '-')}`,
      type: 'Serveur',
      systemeExploitation: host.os || 'Inconnu',
      departement: 'IT',
      responsable: userId || undefined,
    });
  } else {
    if (host.os && host.os !== 'Inconnu') {
      asset.systemeExploitation = host.os;
    }
    if (host.hostname) {
      asset.hostname = host.hostname;
    }
  }

  if (host.ports && host.ports.length > 0) {
    const now = new Date();
    asset.ports = host.ports.map((p) => ({
      port: p.port,
      protocol: p.protocol || 'tcp',
      state: p.state || 'open',
      service: p.service,
      version: p.version,
      product: p.product,
      derniereDetection: now,
    }));
  }

  asset.dernierScan = new Date();
  await asset.save();
  return asset;
};

const inferVulnerabilitiesFromPorts = (hotes) => {
  const vulns = [];
  const riskyServices = {
    telnet: { titre: 'Service Telnet non chiffré', cvss: 7.5, severite: 'High' },
    ftp: { titre: 'Service FTP exposé', cvss: 6.5, severite: 'Medium' },
    rdp: { titre: 'Service RDP exposé', cvss: 7.0, severite: 'High' },
    vnc: { titre: 'Service VNC exposé', cvss: 7.0, severite: 'High' },
    mysql: { titre: 'Base MySQL exposée sur le réseau', cvss: 7.5, severite: 'High' },
    mssql: { titre: 'SQL Server exposé sur le réseau', cvss: 7.5, severite: 'High' },
    redis: { titre: 'Redis exposé sans authentification probable', cvss: 8.0, severite: 'High' },
    mongodb: { titre: 'MongoDB exposé sur le réseau', cvss: 8.0, severite: 'High' },
    http: { titre: 'Service HTTP non chiffré', cvss: 5.0, severite: 'Medium' },
  };

  for (const host of hotes) {
    for (const port of host.ports || []) {
      const svc = (port.service || '').toLowerCase();
      for (const [key, info] of Object.entries(riskyServices)) {
        if (svc.includes(key) || (key === 'mssql' && svc.includes('ms-sql'))) {
          vulns.push({
            cve: 'N/A',
            cwe: 'N/A',
            titre: info.titre,
            description: `Service ${port.service} détecté sur ${host.ip}:${port.port}${port.version ? ` (${port.version})` : ''}.`,
            cvssScore: info.cvss,
            severite: info.severite,
            ip: host.ip,
            port: port.port,
            service: port.service,
            source: 'port-analysis',
          });
        }
      }

      if (port.version && /openssh.*7\.[0-4]/i.test(port.version)) {
        vulns.push({
          cve: 'CVE-2018-15473',
          cwe: 'CWE-200',
          titre: 'OpenSSH version potentiellement vulnérable',
          description: `Version détectée: ${port.version} sur ${host.ip}:${port.port}`,
          cvssScore: 5.3,
          severite: 'Medium',
          ip: host.ip,
          port: port.port,
          service: port.service,
          source: 'version-analysis',
        });
      }
    }
  }

  return vulns;
};

const declareVulnerabilities = async (scan, user) => {
  const settings = await Setting.findOne();
  const brutes = scan.resultats?.vulnerabilitesBrutes || [];
  const hotes = scan.resultats?.hotes || [];

  let vulnsToProcess = [...brutes];
  if (vulnsToProcess.length === 0 && hotes.length > 0) {
    vulnsToProcess = inferVulnerabilitiesFromPorts(hotes);
  }

  const createdIds = [];
  let criticalCount = 0;

  for (const vuln of vulnsToProcess) {
    const host = hotes.find((h) => h.ip === vuln.ip) || hotes[0];
    if (!host && !vuln.ip) continue;

    const asset = await upsertAssetFromHost(
      host || { ip: vuln.ip, hostname: null, os: 'Inconnu', ports: [] },
      scan.lancePar
    );

    const dedupQuery = {
      actifConcerne: asset._id,
      statut: { $nin: ['Fermé', 'Ignoré'] },
    };
    if (vuln.cve && vuln.cve !== 'N/A') {
      dedupQuery.cve = vuln.cve;
    } else {
      dedupQuery.titre = vuln.titre;
      if (vuln.port) dedupQuery.port = vuln.port;
    }

    const existing = await Vulnerability.findOne(dedupQuery);
    if (existing) continue;

    const slaDays = await getSlaDays(vuln.severite, settings);
    const dateLimite = new Date(Date.now() + slaDays * 24 * 60 * 60 * 1000);

    const created = await Vulnerability.create({
      titre: vuln.titre,
      description: vuln.description,
      cve: vuln.cve || 'N/A',
      cwe: vuln.cwe || 'N/A',
      cvssScore: vuln.cvssScore || 5.0,
      severite: vuln.severite || 'Medium',
      impact: `Détectée automatiquement lors du scan "${scan.nom}" (${scan.modeScan}).`,
      solutionProposee: 'Appliquer les correctifs de sécurité recommandés et mettre à jour le service concerné.',
      dateDecouverte: new Date(),
      dateLimite,
      statut: 'Nouveau',
      actifConcerne: asset._id,
      scanOrigine: scan._id,
      service: vuln.service || null,
      port: vuln.port || null,
    });

    createdIds.push(created._id);

    await logAudit({
      user,
      typeEntite: 'Vulnerability',
      entiteId: created._id,
      entiteNom: created.titre,
      action: 'Création',
      nouvelleValeur: `Scan automatique ${scan.nom}`,
    });

    if (created.severite === 'Critical') {
      criticalCount++;
      await createNotification({
        titre: 'Vulnérabilité critique détectée',
        message: `${created.titre} (${created.cve}) sur ${asset.adresseIP} — scan "${scan.nom}".`,
        type: 'Vulnérabilité critique',
        destinataireRole: 'Analyste Sécurité',
        entiteLieeId: created._id,
      });
    } else {
      await createNotification({
        titre: 'Nouvelle vulnérabilité',
        message: `${created.titre} détectée sur ${asset.adresseIP} via scan "${scan.nom}".`,
        type: 'Nouvelle vulnérabilité',
        destinataireRole: 'Analyste Sécurité',
        entiteLieeId: created._id,
      });
    }
  }

  return { createdIds, criticalCount, totalFound: vulnsToProcess.length };
};

const syncAssetsFromHosts = async (hotes, userId) => {
  const assets = [];
  for (const host of hotes) {
    if (host.status === 'up' || (host.ports && host.ports.length > 0)) {
      assets.push(await upsertAssetFromHost(host, userId));
    }
  }
  return assets;
};

module.exports = {
  upsertAssetFromHost,
  inferVulnerabilitiesFromPorts,
  declareVulnerabilities,
  syncAssetsFromHosts,
  getSlaDays,
};
