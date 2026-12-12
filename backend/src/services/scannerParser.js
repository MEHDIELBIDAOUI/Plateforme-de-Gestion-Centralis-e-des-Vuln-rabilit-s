const Asset = require('../models/Asset');
const Scan = require('../models/Scan');
const nmapService = require('./nmapService');
const openvasService = require('./openvasService');
const { syncAssetsFromHosts, declareVulnerabilities } = require('./scanNormalizer');

const parseNmapXmlFull = async (fileContent, scanId, user) => {
  const hotes = nmapService.parseNmapXml(fileContent);
  const vulnerabilitesBrutes = nmapService.parseNmapVulnScripts(fileContent);

  await syncAssetsFromHosts(hotes, user._id);

  const scan = await Scan.findById(scanId);
  scan.resultats = { hotes, vulnerabilitesBrutes };
  await scan.save();

  const { createdIds } = await declareVulnerabilities(scan, user);

  return {
    nbActifsAnalyses: hotes.length,
    nbVulnerabilitesTrouvees: vulnerabilitesBrutes.length,
    nbVulnerabilitesCreees: createdIds.length,
    vulnerabilitesCreees: createdIds,
    resultats: { hotes, vulnerabilitesBrutes },
  };
};

const parseOpenvasXml = async (fileContent, scanId, user) => {
  const vulnerabilitesBrutes = openvasService.parseOpenvasXmlReport(fileContent);
  const ips = [...new Set(vulnerabilitesBrutes.map((v) => v.ip))];
  const hotes = ips.map((ip) => ({ ip, hostname: null, status: 'up', os: 'Inconnu', ports: [] }));

  await syncAssetsFromHosts(hotes, user._id);

  const scan = await Scan.findById(scanId);
  scan.resultats = { hotes, vulnerabilitesBrutes };
  await scan.save();

  const { createdIds } = await declareVulnerabilities(scan, user);

  return {
    nbActifsAnalyses: hotes.length,
    nbVulnerabilitesTrouvees: vulnerabilitesBrutes.length,
    nbVulnerabilitesCreees: createdIds.length,
    vulnerabilitesCreees: createdIds,
    resultats: { hotes, vulnerabilitesBrutes },
  };
};

const parseJsonReport = async (fileContent, fileName, scanId, user) => {
  const data = JSON.parse(fileContent);
  const items = Array.isArray(data) ? data : data.vulnerabilities || [];

  let defaultAsset = await Asset.findOne();
  if (!defaultAsset) {
    defaultAsset = await Asset.create({
      nom: 'Actif Import JSON',
      type: 'Serveur',
      adresseIP: '127.0.0.1',
      hostname: 'localhost',
      systemeExploitation: 'Inconnu',
      departement: 'Sécurité',
    });
  }

  const vulnerabilitesBrutes = items.map((item) => ({
    cve: item.cve || 'N/A',
    cwe: item.cwe || 'N/A',
    titre: item.title || item.name || 'Vulnérabilité importée JSON',
    description: item.description || `Importé depuis ${fileName}`,
    cvssScore: item.cvss || item.cvssScore || 5.0,
    severite: item.severity || 'Medium',
    ip: item.ip || defaultAsset.adresseIP,
    port: item.port || null,
    service: item.service || null,
    source: 'json-import',
  }));

  const hotes = [{ ip: defaultAsset.adresseIP, hostname: defaultAsset.hostname, status: 'up', os: 'Inconnu', ports: [] }];

  const scan = await Scan.findById(scanId);
  scan.resultats = { hotes, vulnerabilitesBrutes };
  await scan.save();

  const { createdIds } = await declareVulnerabilities(scan, user);

  return {
    nbActifsAnalyses: 1,
    nbVulnerabilitesTrouvees: items.length,
    nbVulnerabilitesCreees: createdIds.length,
    vulnerabilitesCreees: createdIds,
    resultats: { hotes, vulnerabilitesBrutes },
  };
};

exports.parseScannerData = async (fileContent, fileName, scanId, user) => {
  if (fileContent.includes('<nmaprun')) {
    return parseNmapXmlFull(fileContent, scanId, user);
  }

  if (fileContent.includes('<report') || fileContent.includes('<results')) {
    return parseOpenvasXml(fileContent, scanId, user);
  }

  if (fileContent.trim().startsWith('{') || fileContent.trim().startsWith('[')) {
    try {
      return await parseJsonReport(fileContent, fileName, scanId, user);
    } catch {
      throw new Error('Format JSON invalide');
    }
  }

  throw new Error('Format de fichier non reconnu. Formats supportés : Nmap XML, OpenVAS XML, JSON.');
};
