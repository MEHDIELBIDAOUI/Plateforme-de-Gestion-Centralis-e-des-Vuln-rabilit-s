/**
 * Service OpenVAS / Greenbone GVM
 * Nécessite un serveur GVM configuré. Si indisponible, le moteur de scan
 * bascule automatiquement sur Nmap (--script vuln).
 */

const isOpenvasConfigured = () => {
  return Boolean(
    process.env.OPENVAS_HOST &&
      process.env.OPENVAS_USERNAME &&
      process.env.OPENVAS_PASSWORD
  );
};

const parseOpenvasXmlReport = (xml) => {
  const vulnerabilites = [];
  const resultBlocks = xml.match(/<result[\s\S]*?<\/result>/g) || [];

  for (const block of resultBlocks) {
    const getTag = (tag) => {
      const match = block.match(new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`));
      return match ? match[1].trim() : null;
    };

    const cveRefs = block.match(/CVE-\d{4}-\d+/g) || [];
    const cve = cveRefs[0] || 'N/A';
    const titre = getTag('name') || getTag('nvt') || 'Vulnérabilité OpenVAS';
    const description = getTag('description') || getTag('summary') || 'Détectée via OpenVAS';
    const severity = parseFloat(getTag('severity') || getTag('cvss_base') || '5.0');
    const host = getTag('host') || getTag('ip') || 'unknown';
    const port = parseInt(getTag('port') || '0', 10) || null;

    let severite = 'Medium';
    if (severity >= 9.0) severite = 'Critical';
    else if (severity >= 7.0) severite = 'High';
    else if (severity >= 4.0) severite = 'Medium';
    else severite = 'Low';

    vulnerabilites.push({
      cve,
      cwe: getTag('cwe') || 'N/A',
      titre,
      description,
      cvssScore: Math.min(10, Math.max(0, severity)),
      severite,
      ip: host.replace(/^\d+\//, '').split('/')[0],
      port,
      service: getTag('service') || null,
      source: 'openvas',
    });
  }

  return vulnerabilites;
};

/**
 * Placeholder pour intégration GMP/REST Greenbone.
 * Retourne null si OpenVAS n'est pas joignable — le scanEngine utilisera Nmap.
 */
const runOpenvasScan = async (target) => {
  if (!isOpenvasConfigured()) {
    return null;
  }

  const host = process.env.OPENVAS_HOST;
  const port = process.env.OPENVAS_PORT || '9390';

  try {
    // Tentative de connexion TCP basique au daemon GVM
    const net = require('net');
    const reachable = await new Promise((resolve) => {
      const socket = net.createConnection({ host, port: parseInt(port, 10) }, () => {
        socket.destroy();
        resolve(true);
      });
      socket.setTimeout(5000);
      socket.on('timeout', () => {
        socket.destroy();
        resolve(false);
      });
      socket.on('error', () => resolve(false));
    });

    if (!reachable) {
      console.warn(`[OpenVAS] Serveur ${host}:${port} injoignable. Fallback Nmap.`);
      return null;
    }

    // Intégration GMP complète : à brancher selon l'environnement entreprise.
    // Pour le PFE, l'import de rapports OpenVAS XML reste la voie recommandée.
    console.warn('[OpenVAS] Serveur détecté mais API GMP non implémentée. Utilisez l\'import XML ou configurez Nmap vuln.');
    return null;
  } catch (error) {
    console.warn('[OpenVAS] Erreur:', error.message);
    return null;
  }
};

module.exports = {
  isOpenvasConfigured,
  parseOpenvasXmlReport,
  runOpenvasScan,
};
