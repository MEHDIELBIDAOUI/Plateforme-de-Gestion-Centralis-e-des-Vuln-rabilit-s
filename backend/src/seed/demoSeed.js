const crypto = require('crypto');
const User = require('../models/User');
const Asset = require('../models/Asset');
const Vulnerability = require('../models/Vulnerability');
const Scan = require('../models/Scan');
const History = require('../models/History');
const Notification = require('../models/Notification');
const Setting = require('../models/Setting');

const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);
const daysFromNow = (n) => new Date(Date.now() + n * 24 * 60 * 60 * 1000);

async function seedDemoData() {
  const demoMarker = await Asset.findOne({ hostname: 'srv-web-01' });
  if (demoMarker) {
    return {
      alreadySeeded: true,
      counts: {
        users: await User.countDocuments(),
        assets: await Asset.countDocuments(),
        vulnerabilities: await Vulnerability.countDocuments(),
        scans: await Scan.countDocuments(),
        notifications: await Notification.countDocuments(),
        history: await History.countDocuments(),
      },
    };
  }

  const demoUsers = [
    { nom: 'Benali', prenom: 'Sara', email: 'sara.benali@vuln-platform.local', role: 'Analyste Sécurité', departement: 'SOC' },
    { nom: 'El Amrani', prenom: 'Youssef', email: 'youssef.elamrani@vuln-platform.local', role: 'Analyste Sécurité', departement: 'SOC' },
    { nom: 'Rami', prenom: 'Karim', email: 'karim.rami@vuln-platform.local', role: 'Technicien', departement: 'Infrastructure' },
    { nom: 'Haddad', prenom: 'Lina', email: 'lina.haddad@vuln-platform.local', role: 'Technicien', departement: 'Réseau' },
  ];
  const users = [];
  for (const u of demoUsers) {
    let user = await User.findOne({ email: u.email });
    if (!user) {
      user = await User.create({
        ...u,
        motDePasse: crypto.randomBytes(24).toString('hex'),
        telephone: '',
      });
    }
    users.push(user);
  }
  const [sara, youssef, karim, lina] = users;
  const admin = await User.findOne({ role: 'Administrateur' });
  const author = admin || sara;
  const authorName = `${author.prenom} ${author.nom}`;

  const assets = await Asset.insertMany([
    { nom: 'Serveur Web Principal', adresseIP: '10.10.1.10', hostname: 'srv-web-01', type: 'Serveur', systemeExploitation: 'Ubuntu', version: '22.04 LTS', departement: 'Infrastructure', responsable: karim._id, responsableNom: 'Karim Rami', statutCritique: true, dernierScan: daysAgo(2), ports: [{ port: 80, service: 'http', version: 'Apache 2.4.52' }, { port: 443, service: 'https', version: 'Apache 2.4.52' }, { port: 22, service: 'ssh', version: 'OpenSSH 8.9' }] },
    { nom: 'Serveur Base de Données', adresseIP: '10.10.1.20', hostname: 'srv-db-01', type: 'Base de données', systemeExploitation: 'Debian', version: '12', departement: 'Infrastructure', responsable: karim._id, responsableNom: 'Karim Rami', statutCritique: true, dernierScan: daysAgo(2), ports: [{ port: 3306, service: 'mysql', version: 'MySQL 8.0.32' }, { port: 22, service: 'ssh', version: 'OpenSSH 9.2' }] },
    { nom: 'Pare-feu Périmétrique', adresseIP: '10.10.0.1', hostname: 'fw-edge-01', type: 'Firewall', systemeExploitation: 'FortiOS', version: '7.2.5', departement: 'Réseau', responsable: lina._id, responsableNom: 'Lina Haddad', statutCritique: true, dernierScan: daysAgo(5), ports: [{ port: 443, service: 'https', version: 'FortiGate admin' }, { port: 8443, service: 'https-alt', version: 'SSL VPN' }] },
    { nom: 'Routeur Core', adresseIP: '10.10.0.254', hostname: 'rtr-core-01', type: 'Routeur', systemeExploitation: 'Cisco IOS XE', version: '17.9', departement: 'Réseau', responsable: lina._id, responsableNom: 'Lina Haddad', statutCritique: false, dernierScan: daysAgo(5), ports: [{ port: 22, service: 'ssh', version: 'Cisco SSH' }, { port: 161, protocol: 'udp', service: 'snmp', version: 'SNMPv2c' }] },
    { nom: 'Serveur Active Directory', adresseIP: '10.10.1.30', hostname: 'srv-ad-01', type: 'Serveur', systemeExploitation: 'Windows Server', version: '2022', departement: 'Infrastructure', responsable: karim._id, responsableNom: 'Karim Rami', statutCritique: true, dernierScan: daysAgo(3), ports: [{ port: 389, service: 'ldap', version: 'Active Directory' }, { port: 445, service: 'microsoft-ds', version: 'SMB' }, { port: 3389, service: 'ms-wbt-server', version: 'RDP' }] },
    { nom: 'Poste Direction', adresseIP: '10.10.2.15', hostname: 'ws-direction-01', type: 'Poste de travail', systemeExploitation: 'Windows', version: '11 Pro', departement: 'Direction', responsable: lina._id, responsableNom: 'Lina Haddad', statutCritique: false, dernierScan: daysAgo(7), ports: [{ port: 445, service: 'microsoft-ds', version: 'SMB' }] },
    { nom: 'Instance Cloud API', adresseIP: '10.20.1.10', hostname: 'cloud-api-01', type: 'Cloud', systemeExploitation: 'Amazon Linux', version: '2023', departement: 'Cloud', responsable: sara._id, responsableNom: 'Sara Benali', statutCritique: false, dernierScan: daysAgo(1), ports: [{ port: 443, service: 'https', version: 'Node.js API' }, { port: 22, service: 'ssh', version: 'OpenSSH 9.3' }] },
    { nom: 'Serveur Fichiers', adresseIP: '10.10.1.40', hostname: 'srv-files-01', type: 'Serveur', systemeExploitation: 'Ubuntu', version: '20.04 LTS', departement: 'Infrastructure', responsable: karim._id, responsableNom: 'Karim Rami', statutCritique: false, dernierScan: daysAgo(10), ports: [{ port: 445, service: 'microsoft-ds', version: 'Samba 4.13' }, { port: 21, service: 'ftp', version: 'vsftpd 3.0.3' }] },
  ]);

  const vulnTemplates = [
    { titre: 'Exécution de code à distance Apache', cve: 'CVE-2024-38476', cwe: 'CWE-94', cvssScore: 9.8, severite: 'Critical', statut: 'En cours', asset: 0, resp: karim, service: 'https', port: 443, discovered: 6, deadline: 1, impact: 'Compromission complète du serveur web exposé.', solution: 'Mettre à jour Apache vers la dernière version stable et redémarrer le service.' },
    { titre: 'Injection SQL sur le portail client', cve: '', cwe: 'CWE-89', cvssScore: 9.1, severite: 'Critical', statut: 'Assigné', asset: 0, resp: sara, service: 'https', port: 443, discovered: 4, deadline: 2, impact: 'Extraction ou altération des données clients.', solution: 'Utiliser des requêtes paramétrées et valider toutes les entrées.' },
    { titre: 'MySQL exposé sans restriction réseau', cve: '', cwe: 'CWE-284', cvssScore: 8.6, severite: 'High', statut: 'En cours', asset: 1, resp: karim, service: 'mysql', port: 3306, discovered: 9, deadline: -1, impact: 'Accès direct à la base depuis des segments non autorisés.', solution: 'Restreindre le pare-feu aux seuls serveurs applicatifs.' },
    { titre: 'SSL VPN FortiGate vulnérable', cve: 'CVE-2024-21762', cwe: 'CWE-787', cvssScore: 9.6, severite: 'Critical', statut: 'Corrigé', asset: 2, resp: lina, service: 'https-alt', port: 8443, discovered: 20, deadline: 5, impact: 'Contournement possible de l’accès distant sécurisé.', solution: 'Firmware mis à jour et accès VPN revérifié.' },
    { titre: 'SNMPv2c avec communauté par défaut', cve: '', cwe: 'CWE-798', cvssScore: 7.5, severite: 'High', statut: 'Nouveau', asset: 3, resp: lina, service: 'snmp', port: 161, discovered: 5, deadline: 9, impact: 'Divulgation de la topologie et de la configuration réseau.', solution: 'Migrer vers SNMPv3 avec authentification et chiffrement.' },
    { titre: 'RDP exposé sur le contrôleur de domaine', cve: '', cwe: 'CWE-284', cvssScore: 8.8, severite: 'High', statut: 'Assigné', asset: 4, resp: karim, service: 'ms-wbt-server', port: 3389, discovered: 8, deadline: 3, impact: 'Attaques par force brute sur les comptes privilégiés.', solution: 'Limiter RDP au bastion d’administration et activer le MFA.' },
    { titre: 'SMBv1 activé sur poste de travail', cve: 'CVE-2017-0144', cwe: 'CWE-119', cvssScore: 8.1, severite: 'High', statut: 'En cours', asset: 5, resp: lina, service: 'microsoft-ds', port: 445, discovered: 12, deadline: 4, impact: 'Propagation latérale de rançongiciel.', solution: 'Désactiver SMBv1 et appliquer les correctifs Windows.' },
    { titre: 'Certificat TLS expirant sous 15 jours', cve: '', cwe: 'CWE-295', cvssScore: 5.3, severite: 'Medium', statut: 'Assigné', asset: 6, resp: sara, service: 'https', port: 443, discovered: 3, deadline: 12, impact: 'Interruption de service et alertes navigateur.', solution: 'Renouveler le certificat et automatiser le renouvellement.' },
    { titre: 'FTP en clair sur serveur de fichiers', cve: '', cwe: 'CWE-319', cvssScore: 6.5, severite: 'Medium', statut: 'Nouveau', asset: 7, resp: karim, service: 'ftp', port: 21, discovered: 10, deadline: 18, impact: 'Interception des identifiants et des fichiers transférés.', solution: 'Remplacer FTP par SFTP et fermer le port 21.' },
    { titre: 'En-têtes de sécurité HTTP manquants', cve: '', cwe: 'CWE-693', cvssScore: 4.3, severite: 'Medium', statut: 'Corrigé', asset: 0, resp: youssef, service: 'https', port: 443, discovered: 25, deadline: 10, impact: 'Risque accru de clickjacking et de MIME sniffing.', solution: 'Ajout de CSP, X-Frame-Options et X-Content-Type-Options.' },
    { titre: 'Version OpenSSH obsolète', cve: 'CVE-2024-6387', cwe: 'CWE-362', cvssScore: 8.1, severite: 'High', statut: 'En cours', asset: 6, resp: youssef, service: 'ssh', port: 22, discovered: 7, deadline: 6, impact: 'Exécution de code non authentifiée potentielle.', solution: 'Mettre à jour OpenSSH et limiter les sources autorisées.' },
    { titre: 'Politique de mot de passe AD faible', cve: '', cwe: 'CWE-521', cvssScore: 6.8, severite: 'Medium', statut: 'Assigné', asset: 4, resp: sara, service: 'ldap', port: 389, discovered: 15, deadline: 20, impact: 'Comptes compromis par mots de passe prévisibles.', solution: 'Longueur minimale 14, historique et verrouillage renforcés.' },
    { titre: 'Sauvegardes base de données non chiffrées', cve: '', cwe: 'CWE-311', cvssScore: 7.4, severite: 'High', statut: 'Nouveau', asset: 1, resp: youssef, service: 'mysql', port: 3306, discovered: 2, deadline: 11, impact: 'Fuite de données en cas d’accès aux sauvegardes.', solution: 'Chiffrer les sauvegardes au repos et tester la restauration.' },
    { titre: 'Bannière de service divulguant la version', cve: '', cwe: 'CWE-200', cvssScore: 3.1, severite: 'Low', statut: 'Ignoré', asset: 7, resp: lina, service: 'ftp', port: 21, discovered: 30, deadline: 30, impact: 'Facilite la reconnaissance par un attaquant.', solution: 'Masquer les bannières de version.' },
    { titre: 'Journalisation centralisée incomplète', cve: '', cwe: 'CWE-778', cvssScore: 5.9, severite: 'Medium', statut: 'En cours', asset: 2, resp: sara, service: 'https', port: 443, discovered: 14, deadline: 16, impact: 'Détection tardive des incidents périmétriques.', solution: 'Envoyer les logs du pare-feu vers le SIEM avec alertes.' },
    { titre: 'Correctif Windows en retard', cve: '', cwe: 'CWE-1104', cvssScore: 6.1, severite: 'Medium', statut: 'Fermé', asset: 5, resp: karim, service: 'microsoft-ds', port: 445, discovered: 40, deadline: 15, impact: 'Exposition à des vulnérabilités connues corrigées.', solution: 'Correctifs appliqués et poste redémarré.' },
  ];

  const vulnerabilities = [];
  for (const v of vulnTemplates) {
    const asset = assets[v.asset];
    const vuln = await Vulnerability.create({
      titre: v.titre,
      description: `${v.titre} détectée sur ${asset.nom} (${asset.hostname}). Analyse SOC de démonstration à traiter selon le SLA de sévérité ${v.severite}.`,
      cve: v.cve,
      cwe: v.cwe,
      cvssScore: v.cvssScore,
      severite: v.severite,
      impact: v.impact,
      solutionProposee: v.solution,
      dateDecouverte: daysAgo(v.discovered),
      dateLimite: daysFromNow(v.deadline),
      statut: v.statut,
      responsable: v.resp._id,
      responsableNom: `${v.resp.prenom} ${v.resp.nom}`,
      actifConcerne: asset._id,
      service: v.service,
      port: v.port,
      commentaires: [
        {
          auteur: v.resp._id,
          auteurNom: `${v.resp.prenom} ${v.resp.nom}`,
          auteurRole: v.resp.role,
          texte: v.statut === 'Corrigé' || v.statut === 'Fermé'
            ? 'Correction appliquée et vérifiée par un nouveau contrôle.'
            : 'Prise en charge confirmée, plan de correction en préparation.',
          date: daysAgo(Math.max(v.discovered - 1, 0)),
          nouveauStatut: v.statut,
        },
      ],
    });
    vulnerabilities.push(vuln);
  }

  const scans = await Scan.insertMany([
    { nom: 'Scan hebdomadaire périmètre', type: 'Réseau', modeScan: 'Vulnerability Scan', cible: '10.10.0.0/24', moteur: 'simulation', progression: 100, cibleDisponible: true, dateDebut: daysAgo(2), dateFin: daysAgo(2), duree: '42 min', nbActifsAnalyses: 8, nbVulnerabilitesTrouvees: 16, nbVulnerabilitesCreees: 6, statut: 'Vulnérabilités déclarées', autorisationConfirmee: true, lancePar: author._id, lanceParNom: authorName, vulnerabilitesCreees: vulnerabilities.slice(0, 6).map((v) => v._id), resultats: { hotes: assets.slice(0, 4).map((a) => ({ ip: a.adresseIP, hostname: a.hostname, status: 'up', os: a.systemeExploitation, ports: a.ports })), vulnerabilitesBrutes: [] } },
    { nom: 'Découverte actifs internes', type: 'Réseau', modeScan: 'Discovery', cible: '10.10.1.0/24', moteur: 'simulation', progression: 100, cibleDisponible: true, dateDebut: daysAgo(5), dateFin: daysAgo(5), duree: '18 min', nbActifsAnalyses: 6, nbVulnerabilitesTrouvees: 5, nbVulnerabilitesCreees: 3, statut: 'Résultats analysés', autorisationConfirmee: true, lancePar: sara._id, lanceParNom: 'Sara Benali', vulnerabilitesCreees: vulnerabilities.slice(6, 9).map((v) => v._id), resultats: { hotes: [], vulnerabilitesBrutes: [] } },
    { nom: 'Contrôle ports cloud API', type: 'Hostname', modeScan: 'Ports', cible: 'cloud-api-01', moteur: 'simulation', progression: 100, cibleDisponible: true, dateDebut: daysAgo(1), dateFin: daysAgo(1), duree: '9 min', nbActifsAnalyses: 1, nbVulnerabilitesTrouvees: 2, nbVulnerabilitesCreees: 2, statut: 'Terminé', autorisationConfirmee: true, lancePar: youssef._id, lanceParNom: 'Youssef El Amrani', vulnerabilitesCreees: vulnerabilities.slice(7, 9).map((v) => v._id), resultats: { hotes: [], vulnerabilitesBrutes: [] } },
    { nom: 'Scan mensuel conformité', type: 'Actifs', modeScan: 'Vulnerability Scan', cible: 'Actifs critiques', moteur: 'simulation', progression: 100, cibleDisponible: true, dateDebut: daysAgo(12), dateFin: daysAgo(12), duree: '1 h 05', nbActifsAnalyses: 8, nbVulnerabilitesTrouvees: 11, nbVulnerabilitesCreees: 5, statut: 'Vulnérabilités déclarées', autorisationConfirmee: true, lancePar: author._id, lanceParNom: authorName, vulnerabilitesCreees: vulnerabilities.slice(9, 14).map((v) => v._id), resultats: { hotes: [], vulnerabilitesBrutes: [] } },
  ]);

  const history = [];
  for (const vuln of vulnerabilities) {
    history.push({
      auteur: author._id, auteurNom: authorName, auteurRole: author.role,
      typeEntite: 'Vulnerability', entiteId: vuln._id, entiteNom: vuln.titre,
      action: 'Création', champModifie: 'statut', ancienneValeur: '', nouvelleValeur: vuln.statut,
      dateModification: vuln.dateDecouverte,
    });
  }
  for (const scan of scans) {
    history.push({
      auteur: scan.lancePar, auteurNom: scan.lanceParNom, auteurRole: 'Analyste Sécurité',
      typeEntite: 'Scan', entiteId: scan._id, entiteNom: scan.nom,
      action: 'Création', champModifie: 'statut', ancienneValeur: '', nouvelleValeur: scan.statut,
      dateModification: scan.dateDebut,
    });
  }
  await History.insertMany(history);

  await Notification.insertMany([
    { titre: 'Vulnérabilité critique détectée', message: 'Exécution de code à distance Apache sur le serveur web principal.', type: 'Vulnérabilité critique', destinataireRole: 'Tous', entiteLieeId: vulnerabilities[0]._id, dateCreation: daysAgo(6) },
    { titre: 'Date limite dépassée', message: 'MySQL exposé sans restriction réseau a dépassé son SLA.', type: 'Date limite dépassée', destinataireRole: 'Administrateur', entiteLieeId: vulnerabilities[2]._id, dateCreation: daysAgo(1) },
    { titre: 'Scan terminé', message: 'Le scan hebdomadaire périmètre est terminé : 16 vulnérabilités trouvées.', type: 'Scan terminé', destinataireRole: 'Tous', entiteLieeId: scans[0]._id, dateCreation: daysAgo(2) },
    { titre: 'Vulnérabilité corrigée', message: 'SSL VPN FortiGate vulnérable a été corrigée et vérifiée.', type: 'Vulnérabilité corrigée', destinataireRole: 'Tous', entiteLieeId: vulnerabilities[3]._id, lue: true, dateCreation: daysAgo(15) },
    { titre: 'Nouvelle affectation', message: 'Injection SQL sur le portail client affectée à Sara Benali.', type: 'Affectation', destinataireRole: 'Analyste Sécurité', destinataireUser: sara._id, entiteLieeId: vulnerabilities[1]._id, dateCreation: daysAgo(4) },
    { titre: 'Certificat TLS à renouveler', message: 'Le certificat de cloud-api-01 expire sous 15 jours.', type: 'Info', destinataireRole: 'Tous', entiteLieeId: vulnerabilities[7]._id, dateCreation: daysAgo(3) },
  ]);

  await Setting.findOneAndUpdate(
    {},
    { nomPlateforme: 'Plateforme de Gestion Centralisée des Vulnérabilités', slaCriticalJours: 7, slaHighJours: 30, slaMediumJours: 60, slaLowJours: 90, notificationsEmailActives: true, themeDefaut: 'dark' },
    { upsert: true, new: true }
  );

  return {
    alreadySeeded: false,
    counts: {
      users: await User.countDocuments(),
      assets: await Asset.countDocuments(),
      vulnerabilities: await Vulnerability.countDocuments(),
      scans: await Scan.countDocuments(),
      notifications: await Notification.countDocuments(),
      history: await History.countDocuments(),
    },
  };
}

module.exports = { seedDemoData };
