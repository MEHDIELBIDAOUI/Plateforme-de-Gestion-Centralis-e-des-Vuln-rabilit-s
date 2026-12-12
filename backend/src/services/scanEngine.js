const Scan = require('../models/Scan');
const Asset = require('../models/Asset');
const nmapService = require('./nmapService');
const openvasService = require('./openvasService');
const { syncAssetsFromHosts, declareVulnerabilities } = require('./scanNormalizer');
const { logAudit, createNotification } = require('../middlewares/logger');

const formatDuration = (start, end) => {
  const dureeMs = end - start;
  const minutes = Math.floor(dureeMs / 60000);
  const secondes = Math.floor((dureeMs % 60000) / 1000);
  return `${minutes}:${secondes < 10 ? '0' : ''}${secondes}`;
};

const updateScan = async (scanId, fields) => {
  return Scan.findByIdAndUpdate(scanId, fields, { new: true });
};

const resolveTarget = async (scan) => {
  if (scan.type === 'Actifs') {
    const assets = scan.cible
      ? await Asset.find({ $or: [{ adresseIP: scan.cible }, { hostname: scan.cible }] })
      : await Asset.find().limit(20);
    if (assets.length === 0) throw new Error('Aucun actif trouvé pour le scan.');
    return assets.map((a) => a.adresseIP).join(' ');
  }
  return scan.cible;
};

const simulateScanResults = (target, modeScan) => {
  const ip = target.split(/[\s,]+/)[0] || '127.0.0.1';
  const hotes = [
    {
      ip,
      hostname: `host-${ip.replace(/\./g, '-')}`,
      status: 'up',
      os: 'Linux 5.x',
      ports:
        modeScan === 'Discovery'
          ? []
          : [
              { port: 22, protocol: 'tcp', state: 'open', service: 'ssh', version: 'OpenSSH 8.2', product: 'OpenSSH' },
              { port: 80, protocol: 'tcp', state: 'open', service: 'http', version: 'Apache 2.4.41', product: 'Apache' },
              { port: 443, protocol: 'tcp', state: 'open', service: 'https', version: 'Apache 2.4.41', product: 'Apache' },
              ...(modeScan === 'Vulnerability Scan'
                ? [{ port: 3306, protocol: 'tcp', state: 'open', service: 'mysql', version: 'MySQL 5.7', product: 'MySQL' }]
                : []),
            ],
    },
  ];

  const vulnerabilitesBrutes =
    modeScan === 'Vulnerability Scan'
      ? [
          {
            cve: 'CVE-2021-44228',
            cwe: 'CWE-502',
            titre: 'Apache Log4j Remote Code Execution (Log4Shell)',
            description: `Service HTTP/HTTPS détecté sur ${ip}. Vérifier la présence de Log4j.`,
            cvssScore: 10.0,
            severite: 'Critical',
            ip,
            port: 443,
            service: 'https',
            source: 'simulation',
          },
          {
            cve: 'CVE-2019-9193',
            cwe: 'CWE-78',
            titre: 'PostgreSQL/MySQL command execution',
            description: `Base de données exposée sur ${ip}:3306.`,
            cvssScore: 7.2,
            severite: 'High',
            ip,
            port: 3306,
            service: 'mysql',
            source: 'simulation',
          },
        ]
      : [];

  return { hotes, vulnerabilitesBrutes, moteur: 'simulation' };
};

const executeScan = async (scanId) => {
  let scan = await Scan.findById(scanId);
  if (!scan || !['En attente', 'Planifié'].includes(scan.statut)) return;

  const user = { _id: scan.lancePar, prenom: scan.lanceParNom.split(' ')[0], nom: scan.lanceParNom.split(' ').slice(1).join(' '), role: 'Analyste Sécurité' };

  try {
    scan = await updateScan(scanId, {
      statut: 'En cours',
      dateDebut: new Date(),
      progression: 5,
      messageErreur: null,
    });

    await logAudit({
      user,
      typeEntite: 'Scan',
      entiteId: scan._id,
      entiteNom: scan.nom,
      action: 'Changement Statut',
      nouvelleValeur: 'En cours',
    });

    const target = await resolveTarget(scan);

    // Vérification disponibilité cible
    let hotes = [];
    let vulnerabilitesBrutes = [];
    let moteur = 'nmap';

    const nmapOk = await nmapService.isNmapAvailable();

    if (nmapOk) {
      const reachability = await nmapService.checkTargetReachability(target);
      scan = await updateScan(scanId, {
        cibleDisponible: reachability.reachable,
        progression: 15,
      });

      if (!reachability.reachable && scan.type !== 'Réseau') {
        throw new Error(`Cible ${target} injoignable. Vérifiez l'IP et l'autorisation réseau.`);
      }

      scan = await updateScan(scanId, { progression: 30 });

      if (scan.modeScan === 'Discovery') {
        hotes = await nmapService.runDiscoveryScan(target);
        moteur = 'nmap';
      } else if (scan.modeScan === 'Ports') {
        hotes = await nmapService.runPortScan(target);
        moteur = 'nmap';
      } else {
        // Vulnerability Scan : OpenVAS si dispo, sinon Nmap vuln
        const openvasResult = await openvasService.runOpenvasScan(target);
        if (openvasResult) {
          hotes = openvasResult.hotes;
          vulnerabilitesBrutes = openvasResult.vulnerabilites;
          moteur = 'openvas';
        } else {
          const result = await nmapService.runVulnerabilityScan(target);
          hotes = result.hotes;
          vulnerabilitesBrutes = result.vulnerabilites;
          moteur = openvasService.isOpenvasConfigured() ? 'nmap' : 'nmap';
        }
      }
    } else {
      console.warn('[ScanEngine] Nmap indisponible — mode simulation activé.');
      const simulated = simulateScanResults(target, scan.modeScan);
      hotes = simulated.hotes;
      vulnerabilitesBrutes = simulated.vulnerabilitesBrutes;
      moteur = 'simulation';
      scan = await updateScan(scanId, { cibleDisponible: true, progression: 40 });
    }

    scan = await updateScan(scanId, {
      statut: 'Terminé',
      progression: 60,
      moteur,
      resultats: { hotes, vulnerabilitesBrutes },
      nbActifsAnalyses: hotes.filter((h) => h.status === 'up' || h.ports?.length).length || hotes.length,
      nbVulnerabilitesTrouvees: vulnerabilitesBrutes.length,
    });

    // Analyse des résultats
    scan = await updateScan(scanId, { statut: 'Résultats analysés', progression: 75 });
    await syncAssetsFromHosts(hotes, scan.lancePar);

    // Déclaration automatique des vulnérabilités
    scan = await Scan.findById(scanId);
    const { createdIds, criticalCount } = await declareVulnerabilities(scan, user);

    const dateFin = new Date();
    scan = await updateScan(scanId, {
      statut: 'Vulnérabilités déclarées',
      progression: 100,
      dateFin,
      duree: formatDuration(scan.dateDebut, dateFin),
      nbVulnerabilitesCreees: createdIds.length,
      nbVulnerabilitesTrouvees: Math.max(scan.nbVulnerabilitesTrouvees, createdIds.length),
      vulnerabilitesCreees: createdIds,
    });

    await logAudit({
      user,
      typeEntite: 'Scan',
      entiteId: scan._id,
      entiteNom: scan.nom,
      action: 'Modification',
      nouvelleValeur: `Terminé — ${createdIds.length} vulnérabilité(s) déclarée(s)`,
    });

    await createNotification({
      titre: 'Scan terminé',
      message: `Scan "${scan.nom}" terminé : ${createdIds.length} nouvelle(s) vulnérabilité(s) déclarée(s).`,
      type: 'Scan terminé',
      destinataireRole: 'Analyste Sécurité',
      entiteLieeId: scan._id,
    });

    if (criticalCount > 0) {
      await createNotification({
        titre: 'Alerte scan — vulnérabilités critiques',
        message: `${criticalCount} vulnérabilité(s) critique(s) détectée(s) lors du scan "${scan.nom}".`,
        type: 'Vulnérabilité critique',
        destinataireRole: 'Tous',
        entiteLieeId: scan._id,
      });
    }
  } catch (error) {
    console.error(`[ScanEngine] Erreur scan ${scanId}:`, error.message);
    await updateScan(scanId, {
      statut: 'Échec',
      messageErreur: error.message,
      dateFin: new Date(),
      progression: 0,
    });

    await createNotification({
      titre: 'Scan échoué',
      message: `Le scan "${scan?.nom || scanId}" a échoué : ${error.message}`,
      type: 'Scan échoué',
      destinataireRole: 'Analyste Sécurité',
      entiteLieeId: scanId,
    });
  }
};

module.exports = { executeScan };
