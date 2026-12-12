const { execFile } = require('child_process');
const { promisify } = require('util');

const execFileAsync = promisify(execFile);

let nmapAvailable = null;

const getNmapPath = () => process.env.NMAP_PATH || 'nmap';

const isNmapAvailable = async () => {
  if (nmapAvailable !== null) return nmapAvailable;
  try {
    await execFileAsync(getNmapPath(), ['--version'], { timeout: 5000, windowsHide: true });
    nmapAvailable = true;
  } catch {
    nmapAvailable = false;
  }
  return nmapAvailable;
};

const runNmap = async (args, timeoutMs = 120000) => {
  const available = await isNmapAvailable();
  if (!available) {
    throw new Error('Nmap non installé ou non accessible. Installez Nmap et ajoutez-le au PATH.');
  }

  const { stdout } = await execFileAsync(getNmapPath(), args, {
    timeout: timeoutMs,
    maxBuffer: 20 * 1024 * 1024,
    windowsHide: true,
  });

  return stdout;
};

const parseNmapXml = (xml) => {
  const hotes = [];
  const hostBlocks = xml.match(/<host[\s\S]*?<\/host>/g) || [];

  for (const block of hostBlocks) {
    const ipMatch = block.match(/<address addr="([^"]+)" addrtype="ipv4"/);
    if (!ipMatch) continue;

    const ip = ipMatch[1];
    const hostnameMatch = block.match(/<hostname name="([^"]+)"/);
    const hostname = hostnameMatch ? hostnameMatch[1] : null;
    const statusMatch = block.match(/<status state="([^"]+)"/);
    const status = statusMatch ? statusMatch[1] : 'unknown';

    const osMatch = block.match(/<osmatch name="([^"]+)"/);
    const os = osMatch ? osMatch[1] : null;

    const ports = [];
    const portBlocks = block.match(/<port protocol="[^"]+" portid="[^"]+">[\s\S]*?<\/port>/g) || [];

    for (const portBlock of portBlocks) {
      const portIdMatch = portBlock.match(/portid="(\d+)"/);
      const protocolMatch = portBlock.match(/protocol="([^"]+)"/);
      const stateMatch = portBlock.match(/<state state="([^"]+)"/);
      if (!portIdMatch) continue;

      const state = stateMatch ? stateMatch[1] : 'unknown';
      if (state !== 'open' && state !== 'open|filtered') continue;

      const serviceMatch = portBlock.match(/<service([^/]*)\/>/);
      let service = 'unknown';
      let product = '';
      let version = '';

      if (serviceMatch) {
        const attrs = serviceMatch[1];
        const nameMatch = attrs.match(/name="([^"]+)"/);
        const productMatch = attrs.match(/product="([^"]+)"/);
        const versionMatch = attrs.match(/version="([^"]+)"/);
        service = nameMatch ? nameMatch[1] : 'unknown';
        product = productMatch ? productMatch[1] : '';
        version = versionMatch ? versionMatch[1] : '';
      }

      ports.push({
        port: parseInt(portIdMatch[1], 10),
        protocol: protocolMatch ? protocolMatch[1] : 'tcp',
        state,
        service,
        product,
        version: [product, version].filter(Boolean).join(' ').trim() || null,
      });
    }

    hotes.push({ ip, hostname, status, os, ports });
  }

  return hotes;
};

const parseNmapVulnScripts = (xml) => {
  const vulnerabilites = [];
  const hostBlocks = xml.match(/<host[\s\S]*?<\/host>/g) || [];

  for (const block of hostBlocks) {
    const ipMatch = block.match(/<address addr="([^"]+)" addrtype="ipv4"/);
    if (!ipMatch) continue;
    const ip = ipMatch[1];

    const scriptBlocks = block.match(/<script id="([^"]+)"[\s\S]*?<\/script>/g) || [];
    for (const scriptBlock of scriptBlocks) {
      const scriptIdMatch = scriptBlock.match(/id="([^"]+)"/);
      const scriptId = scriptIdMatch ? scriptIdMatch[1] : 'unknown';

      const cveMatches = scriptBlock.match(/CVE-\d{4}-\d+/g) || [];
      const portMatch = block.match(/portid="(\d+)"/);
      const port = portMatch ? parseInt(portMatch[1], 10) : null;

      if (cveMatches.length > 0) {
        for (const cve of [...new Set(cveMatches)]) {
          vulnerabilites.push({
            cve,
            cwe: 'N/A',
            titre: `Vulnérabilité détectée (${scriptId})`,
            description: `Détectée par le script Nmap ${scriptId} sur ${ip}${port ? `:${port}` : ''}.`,
            cvssScore: 7.0,
            severite: 'High',
            ip,
            port,
            service: scriptId,
            source: 'nmap-vuln',
          });
        }
      } else if (scriptId.includes('vuln') || scriptId.includes('VULN')) {
        const outputMatch = scriptBlock.match(/output="([^"]+)"/);
        const output = outputMatch ? outputMatch[1].slice(0, 500) : scriptId;
        vulnerabilites.push({
          cve: 'N/A',
          cwe: 'N/A',
          titre: `Alerte sécurité Nmap - ${scriptId}`,
          description: output,
          cvssScore: 5.0,
          severite: 'Medium',
          ip,
          port,
          service: scriptId,
          source: 'nmap-vuln',
        });
      }
    }
  }

  return vulnerabilites;
};

const checkTargetReachability = async (target) => {
  try {
    const xml = await runNmap(['-sn', '-oX', '-', target], 60000);
    const hotes = parseNmapXml(xml);
    return { reachable: hotes.some((h) => h.status === 'up'), hotes };
  } catch (error) {
    return { reachable: false, hotes: [], error: error.message };
  }
};

const runDiscoveryScan = async (target) => {
  const xml = await runNmap(['-sn', '-oX', '-', target], 120000);
  return parseNmapXml(xml);
};

const runPortScan = async (target) => {
  const args = ['-sT', '-sV', '--open', '-T4', '-oX', '-', target];
  const xml = await runNmap(args, 300000);
  return parseNmapXml(xml);
};

const runVulnerabilityScan = async (target) => {
  const args = ['-sT', '-sV', '--open', '-T4', '--script', 'vuln', '-oX', '-', target];
  const xml = await runNmap(args, 600000);
  const hotes = parseNmapXml(xml);
  const vulnerabilites = parseNmapVulnScripts(xml);
  return { hotes, vulnerabilites };
};

module.exports = {
  isNmapAvailable,
  runNmap,
  parseNmapXml,
  parseNmapVulnScripts,
  checkTargetReachability,
  runDiscoveryScan,
  runPortScan,
  runVulnerabilityScan,
};
