const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Asset = require('../models/Asset');
const Vulnerability = require('../models/Vulnerability');
const History = require('../models/History');
const Notification = require('../models/Notification');
const Setting = require('../models/Setting');

const seedDatabase = async () => {
  try {
    console.log('🌱 Nettoyage des collections existantes (Préparation SOC Al-Maghrib)...');
    await User.deleteMany({});
    await Asset.deleteMany({});
    await Vulnerability.deleteMany({});
    await History.deleteMany({});
    await Notification.deleteMany({});
    await Setting.deleteMany({});

    console.log('👥 Création des utilisateurs du SOC Al-Maghrib (Casablanca, Rabat, Marrakech)...');
    const salt = await bcrypt.genSalt(10);
    
    // Comptes démo (avec mêmes e-mails de démo pour accès instantané) + collaborateurs marocaine
    const adminPassword = await bcrypt.hash('Admin@2026', salt);
    const analystPassword = await bcrypt.hash('Analyst@2026', salt);
    const techPassword = await bcrypt.hash('Tech@2026', salt);
    const defaultPassword = await bcrypt.hash('Maroc@2026', salt);

    const users = await User.insertMany([
      {
        nom: 'ALAMI',
        prenom: 'Youssef',
        email: 'admin@security.soc',
        motDePasse: adminPassword,
        role: 'Administrateur',
        departement: 'Direction Cybersécurité',
        telephone: '+212 6 61 23 45 67',
      },
      {
        nom: 'BENJELLOUN',
        prenom: 'Fatima Zahra',
        email: 'analyste@security.soc',
        motDePasse: analystPassword,
        role: 'Analyste Sécurité',
        departement: 'SOC Opérationnel',
        telephone: '+212 6 62 34 56 78',
      },
      {
        nom: 'EL IDRISSI',
        prenom: 'Amine',
        email: 'tech@security.soc',
        motDePasse: techPassword,
        role: 'Technicien',
        departement: 'IT & Support',
        telephone: '+212 6 63 45 67 89',
      },
      {
        nom: 'TAHIRI',
        prenom: 'Khadija',
        email: 'k.tahiri@dgssi-audit.ma',
        motDePasse: defaultPassword,
        role: 'Analyste Sécurité',
        departement: 'Audit & Conformité',
        telephone: '+212 6 64 56 78 90',
      },
      {
        nom: 'OUALI',
        prenom: 'Omar',
        email: 'o.ouali@tangermed-sec.ma',
        motDePasse: defaultPassword,
        role: 'Technicien',
        departement: 'Production & Web',
        telephone: '+212 6 65 67 89 01',
      },
      {
        nom: 'CHRAIBI',
        prenom: 'Driss',
        email: 'd.chraibi@bank-almaghrib-cs.ma',
        motDePasse: defaultPassword,
        role: 'Administrateur',
        departement: 'Finance',
        telephone: '+212 6 66 78 90 12',
      },
    ]);

    const admin = users[0];
    const analyst = users[1];
    const tech = users[2];
    const khadija = users[3];
    const omar = users[4];

    console.log('🖥️ Création de l\'inventaire des actifs informatiques (Infrastructure Maroc)...');
    const assets = await Asset.insertMany([
      {
        nom: 'SRV-CASA-DC01',
        type: 'Serveur',
        hostname: 'srv-casa-dc01.technopark.soc.ma',
        adresseIP: '192.168.10.10',
        systemeExploitation: 'Windows Server 2022',
        version: '21H2',
        departement: 'IT',
        statutCritique: true,
        responsable: admin._id,
        responsableNom: 'Youssef ALAMI',
      },
      {
        nom: 'FW-RABAT-CORE01',
        type: 'Firewall',
        hostname: 'fw-rabat-core.technopolis.soc.ma',
        adresseIP: '10.200.1.1',
        systemeExploitation: 'Cisco ASA',
        version: '9.16(3)',
        departement: 'SOC Opérationnel',
        statutCritique: true,
        responsable: analyst._id,
        responsableNom: 'Fatima Zahra BENJELLOUN',
      },
      {
        nom: 'K8S-TANGERMED-PROD',
        type: 'Cloud',
        hostname: 'k8s-prod.tangermed.soc.ma',
        adresseIP: '172.16.50.20',
        systemeExploitation: 'Linux (Ubuntu 22.04 LTS)',
        version: 'v1.27.3',
        departement: 'Production',
        statutCritique: true,
        responsable: omar._id,
        responsableNom: 'Omar OUALI',
      },
      {
        nom: 'SRV-DB-BANK-AGADIR',
        type: 'Base de données',
        hostname: 'db-oracle.bank.agadir.soc.ma',
        adresseIP: '192.168.20.15',
        systemeExploitation: 'Red Hat Enterprise Linux 8',
        version: 'Oracle 19c',
        departement: 'Finance',
        statutCritique: true,
        responsable: admin._id,
        responsableNom: 'Youssef ALAMI',
      },
      {
        nom: 'WEB-PORTAIL-MAROC',
        type: 'Serveur',
        hostname: 'www.portail-services.ma',
        adresseIP: '41.250.22.100',
        systemeExploitation: 'Debian 12 / Nginx',
        version: '1.24.0',
        departement: 'Direction Cybersécurité',
        statutCritique: true,
        responsable: khadija._id,
        responsableNom: 'Khadija TAHIRI',
      },
      {
        nom: 'SRV-ERP-MARRAKECH',
        type: 'Serveur',
        hostname: 'erp-finance.marrakech.soc.ma',
        adresseIP: '192.168.30.5',
        systemeExploitation: 'Windows Server 2019',
        version: '1809',
        departement: 'Finance',
        statutCritique: false,
        responsable: tech._id,
        responsableNom: 'Amine EL IDRISSI',
      },
      {
        nom: 'VPN-GW-CASABLANCA',
        type: 'Routeur',
        hostname: 'vpn-remote.casablanca.soc.ma',
        adresseIP: '10.100.0.1',
        systemeExploitation: 'Palo Alto PAN-OS',
        version: '11.0.2',
        departement: 'IT',
        statutCritique: true,
        responsable: analyst._id,
        responsableNom: 'Fatima Zahra BENJELLOUN',
      },
      {
        nom: 'MAIL-EXC-RABAT',
        type: 'Serveur',
        hostname: 'mail.security.soc.ma',
        adresseIP: '192.168.10.25',
        systemeExploitation: 'Windows Server 2019 / Exchange 2019',
        version: 'CU13',
        departement: 'IT',
        statutCritique: false,
        responsable: tech._id,
        responsableNom: 'Amine EL IDRISSI',
      },
    ]);

    console.log('🚨 Génération du catalogue de vulnérabilités CVE contextualisé (Audit DGSSI Maroc)...');
    const now = new Date();

    const vulns = await Vulnerability.insertMany([
      {
        cve: 'CVE-2021-44228',
        cwe: 'CWE-502',
        titre: 'Log4Shell - Remote Code Execution (RCE) sur le cluster de logistique Tanger Med',
        description: 'Vulnérabilité critique dans Apache Log4j (2.0-beta9 à 2.14.1). Une requête HTTP frauduleuse avec une payload JNDI malveillante peut permettre l’exécution de code arbitraire sur le microservice de gestion douanière.',
        impact: 'Exécution de code à distance avec privilèges système. Prise de contrôle totale de l\'infrastructure conteneurisée du port de Tanger Med.',
        solutionProposee: 'Application immédiate du patch Apache Log4j v2.17.1, désactivation des lookups JNDI par variable d\'environnement, et isolation réseau par le WAF.',
        cvssScore: 10.0,
        severite: 'Critical',
        actifConcerne: assets[2]._id,
        statut: 'Nouveau',
        responsable: analyst._id,
        responsableNom: 'Fatima Zahra BENJELLOUN',
        dateLimite: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000),
        commentaires: [
          {
            auteur: analyst._id,
            auteurNom: 'Fatima Zahra BENJELLOUN',
            auteurRole: 'Analyste Sécurité',
            texte: 'Alerte maximale détectée par le pare-feu applicatif. Directive DGSSI : isoler immédiatement le pod K8S concerné et appliquer le patch Log4j v2.17.1.',
            dateCreation: new Date(now.getTime() - 4 * 60 * 60 * 1000),
          },
        ],
      },
      {
        cve: 'CVE-2024-3094',
        cwe: 'CWE-506',
        titre: 'XZ Utils Backdoor - Code malicieux inséré dans liblzma sur le serveur web public',
        description: 'Découverte d’une backdoor sophistiquée dans XZ Utils (versions 5.6.0 et 5.6.1) compromettant l’authentification SSH sur notre passerelle publique hébergée à Rabat.',
        impact: 'Contournement de l\'authentification SSH et accès root non autorisé pour un attaquant externe en possession de la clé privée de la backdoor.',
        solutionProposee: 'Rétrograder immédiatement XZ Utils vers la version 5.4.5 non compromise, réinitialiser tous les identifiants et auditer les clés authorized_keys.',
        cvssScore: 9.8,
        severite: 'Critical',
        actifConcerne: assets[4]._id,
        statut: 'En cours',
        responsable: tech._id,
        responsableNom: 'Amine EL IDRISSI',
        dateLimite: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000),
        commentaires: [
          {
            auteur: tech._id,
            auteurNom: 'Amine EL IDRISSI',
            auteurRole: 'Technicien',
            texte: 'Rétrogradage d’urgence (downgrade) de la bibliothèque XZ vers la version stable 5.4.5 sous surveillance du RSSI du Technopark.',
            dateCreation: new Date(now.getTime() - 2 * 60 * 60 * 1000),
          },
        ],
      },
      {
        cve: 'CVE-2023-20198',
        cwe: 'CWE-269',
        titre: 'Cisco ASA & IOS XE - Élévation de privilèges non authentifiée sur le cœur Rabat',
        description: 'Faille permettant à un attaquant distant d’obtenir un accès privilège de niveau 15 au pare-feu principal du siège Technopolis sans identifiants valides.',
        impact: 'Création de comptes administrateurs factices niveau 15, compromission des tables de routage BGP et interception du trafic VPN.',
        solutionProposee: 'Mettre à jour le firmware Cisco vers la version corrigée certifiée et bloquer l\'accès externe à l\'interface web HTTPS HTTP de management.',
        cvssScore: 10.0,
        severite: 'Critical',
        actifConcerne: assets[1]._id,
        statut: 'Corrigé',
        responsable: admin._id,
        responsableNom: 'Youssef ALAMI',
        dateLimite: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
        commentaires: [
          {
            auteur: admin._id,
            auteurNom: 'Youssef ALAMI',
            auteurRole: 'Administrateur',
            texte: 'Correctif Cisco officiel appliqué pendant la fenêtre de maintenance nocturne. Audit des logs système effectué : aucune tentative d’exfiltration détectée.',
            dateCreation: new Date(now.getTime() - 12 * 60 * 60 * 1000),
          },
        ],
      },
      {
        cve: 'CVE-2023-34362',
        cwe: 'CWE-89',
        titre: 'MOVEit Transfer SQL Injection - Menace sur les flux financiers Agadir',
        description: 'Injection SQL critique dans l’application d’échanges de fichiers bancaires permettant à un tiers de dérober la base de données de transactions du Souss.',
        impact: 'Exfiltration de données bancaires confidentielles, transactions clients et secrets interbancaires.',
        solutionProposee: 'Appliquer le correctif Progress MOVEit, bloquer les ports HTTP/HTTPS publics sur le serveur de transfert et effectuer une analyse IOC.',
        cvssScore: 9.8,
        severite: 'Critical',
        actifConcerne: assets[3]._id,
        statut: 'Assigné',
        responsable: khadija._id,
        responsableNom: 'Khadija TAHIRI',
        dateLimite: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
        commentaires: [
          {
            auteur: khadija._id,
            auteurNom: 'Khadija TAHIRI',
            auteurRole: 'Analyste Sécurité',
            texte: 'Analyse forensique en cours par l\'équipe conformité Bank Al-Maghrib. Bloqué au niveau du pare-feu applicatif (WAF).',
            dateCreation: new Date(now.getTime() - 6 * 60 * 60 * 1000),
          },
        ],
      },
      {
        cve: 'CVE-2023-23397',
        cwe: 'CWE-288',
        titre: 'Microsoft Outlook - Fuite automatique de hachages NTLM (Phishing Ciblé)',
        description: 'Vulnérabilité zéro-click où un simple e-mail malveillant contenant une propriété MAPI personnalisée exfiltre les condensats de mots de passe Windows vers un serveur distant.',
        impact: 'Vol de hachages Net-NTLMv2 de nos collaborateurs permettant des attaques de relais NTLM sur l\'Active Directory marocain.',
        solutionProposee: 'Déploiement du patch Microsoft KB5023763 et blocage strict du trafic SMB (port TCP 445) vers l\'extérieur au niveau des pare-feux.',
        cvssScore: 8.8,
        severite: 'High',
        actifConcerne: assets[7]._id,
        statut: 'En cours',
        responsable: tech._id,
        responsableNom: 'Amine EL IDRISSI',
        dateLimite: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000),
        commentaires: [
          {
            auteur: tech._id,
            auteurNom: 'Amine EL IDRISSI',
            auteurRole: 'Technicien',
            texte: 'Blocage du port TCP 445 en sortie au niveau de l’Active Directory Casablanca/Rabat et déploiement du patch KB5023763 via WSUS.',
            dateCreation: new Date(now.getTime() - 8 * 60 * 60 * 1000),
          },
        ],
      },
      {
        cve: 'CVE-2024-21887',
        cwe: 'CWE-77',
        titre: 'Ivanti Connect Secure - Injection de commandes web sur le VPN Casablanca',
        description: 'Vulnérabilité d’injection de commandes web dans les composants VPN d’entreprise, permettant à un utilisateur authentifié ou un administrateur d’exécuter des commandes système.',
        impact: 'Compromission de la passerelle VPN de Casablanca et rebond latéral vers le sous-réseau des serveurs internes Technopolis.',
        solutionProposee: 'Mise à niveau immédiate de l\'appliance PAN-OS Ivanti vers la dernière build corrigée par l\'éditeur et inspection du trafic SSL.',
        cvssScore: 9.1,
        severite: 'Critical',
        actifConcerne: assets[6]._id,
        statut: 'Nouveau',
        responsable: analyst._id,
        responsableNom: 'Fatima Zahra BENJELLOUN',
        dateLimite: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
        commentaires: [
          {
            auteur: analyst._id,
            auteurNom: 'Fatima Zahra BENJELLOUN',
            auteurRole: 'Analyste Sécurité',
            texte: 'ATTENTION : Délais SLA dépassé ! Mise à jour PAN-OS planifiée en urgence ce soir à 23h00 WET (Heure de Casablanca).',
            dateCreation: new Date(now.getTime() - 26 * 60 * 60 * 1000),
          },
        ],
      },
      {
        cve: 'CVE-2022-26134',
        cwe: 'CWE-94',
        titre: 'Atlassian Confluence OGNL Injection - Compromission du Wiki de Documentation IT',
        description: 'Injection de commandes OGNL sur le serveur Wiki interne permettant d’exécuter des instructions sous l’utilisateur web au sein de l’Active Directory Casablanca.',
        impact: 'Exécution de scripts pirates sous l\'utilisateur Confluence, divulgation de documentations réseau sensibles.',
        solutionProposee: 'Mise à jour d\'Atlassian Confluence vers la version 7.18.1 et renforcement des permissions de l\'utilisateur service sous Linux.',
        cvssScore: 8.5,
        severite: 'High',
        actifConcerne: assets[0]._id,
        statut: 'Corrigé',
        responsable: omar._id,
        responsableNom: 'Omar OUALI',
        dateLimite: new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000),
        commentaires: [
          {
            auteur: omar._id,
            auteurNom: 'Omar OUALI',
            auteurRole: 'Technicien',
            texte: 'Mise à jour du conteneur Confluence et vérification d\'intégrité des comptes du Domaine AD accomplies avec succès.',
            dateCreation: new Date(now.getTime() - 18 * 60 * 60 * 1000),
          },
        ],
      },
      {
        cve: 'CVE-2023-4863',
        cwe: 'CWE-787',
        titre: 'Libwebp Heap Buffer Overflow - Risque d’exécution lors de l’upload de justificatifs',
        description: 'Dépassement de tampon dans la bibliothèque de traitement WebP affectant les portails de télé-déclaration et de réception d’images.',
        impact: 'Plantage du processus web (Déni de service) ou exécution potentielle de code malicieux lors de la compilation des vignettes photos.',
        solutionProposee: 'Mettre à jour la bibliothèque système libwebp sur l\'image de base Debian 12 vers la version patchée 1.3.2.',
        cvssScore: 7.8,
        severite: 'High',
        actifConcerne: assets[4]._id,
        statut: 'Assigné',
        responsable: analyst._id,
        responsableNom: 'Fatima Zahra BENJELLOUN',
        dateLimite: new Date(now.getTime() + 6 * 24 * 60 * 60 * 1000),
      },
      {
        cve: 'CVE-2023-38545',
        cwe: 'CWE-122',
        titre: 'cURL SOCKS5 Heap Buffer Overflow - Flaw dans les échanges d’API portuaires',
        description: 'Dépassement de mémoire tampon lors de l’utilisation de proxy SOCKS5 avec des noms d’hôtes de plus de 255 octets dans les scripts de synchronisation Tanger Med.',
        impact: 'Corruption de mémoire dans le client HTTP automated et instabilité des processus de synchronisation conteneurisée.',
        solutionProposee: 'Mise à niveau de libcurl/curl vers la version 8.4.0 dans tous les conteneurs Docker de l\'application logistique.',
        cvssScore: 6.5,
        severite: 'Medium',
        actifConcerne: assets[2]._id,
        statut: 'Nouveau',
        responsable: omar._id,
        responsableNom: 'Omar OUALI',
        dateLimite: new Date(now.getTime() + 25 * 24 * 60 * 60 * 1000),
      },
      {
        cve: 'CVE-2023-35636',
        cwe: 'CWE-200',
        titre: 'Microsoft Office ERP - Fuite de métadonnées confidentielles sur filiale Marrakech',
        description: 'Vulnérabilité dans le traitement de fichiers Excel contenant des macros mal configurées au sein du service finance de Marrakech.',
        impact: 'Exposition de chemins système locaux et d\'informations comptables dans les fichiers temporaires partagés sur le réseau.',
        solutionProposee: 'Déployer le patch de sécurité Microsoft Office d\'octobre 2023 et durcir l\'exécution des macros VBA par politique d\'entreprise.',
        cvssScore: 5.4,
        severite: 'Medium',
        actifConcerne: assets[5]._id,
        statut: 'Fermé',
        responsable: tech._id,
        responsableNom: 'Amine EL IDRISSI',
        dateLimite: new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000),
        commentaires: [
          {
            auteur: tech._id,
            auteurNom: 'Amine EL IDRISSI',
            auteurRole: 'Technicien',
            texte: 'Durcissement par GPO Windows de l’exécution des macros Office pour tout le département Finance Maroc. Risque neutralisé.',
            dateCreation: new Date(now.getTime() - 48 * 60 * 60 * 1000),
          },
        ],
      },
    ]);

    console.log('📜 Initialisation du journal d\'Audit DGSSI (Module 5) et alertes SOC Al-Maghrib...');
    await History.insertMany([
      {
        auteur: analyst._id,
        auteurNom: 'Fatima Zahra BENJELLOUN',
        auteurRole: 'Analyste Sécurité',
        typeEntite: 'Vulnerability',
        entiteId: vulns[0]._id,
        entiteNom: vulns[0].titre,
        action: 'Création',
        champModifie: 'Statut',
        ancienneValeur: 'N/A',
        nouvelleValeur: 'Nouveau',
        dateModification: new Date(now.getTime() - 10 * 60 * 60 * 1000),
      },
      {
        auteur: admin._id,
        auteurNom: 'Youssef ALAMI',
        auteurRole: 'Administrateur',
        typeEntite: 'Vulnerability',
        entiteId: vulns[2]._id,
        entiteNom: vulns[2].titre,
        action: 'Changement Statut',
        champModifie: 'Statut',
        ancienneValeur: 'En cours',
        nouvelleValeur: 'Corrigé',
        dateModification: new Date(now.getTime() - 5 * 60 * 60 * 1000),
      },
      {
        auteur: tech._id,
        auteurNom: 'Amine EL IDRISSI',
        auteurRole: 'Technicien',
        typeEntite: 'Vulnerability',
        entiteId: vulns[1]._id,
        entiteNom: vulns[1].titre,
        action: 'Commentaire',
        champModifie: 'Commentaires',
        ancienneValeur: '0 commentaire',
        nouvelleValeur: '1 commentaire (Downgrade XZ)',
        dateModification: new Date(now.getTime() - 2 * 60 * 60 * 1000),
      },
      {
        auteur: admin._id,
        auteurNom: 'Youssef ALAMI',
        auteurRole: 'Administrateur',
        typeEntite: 'Asset',
        entiteId: assets[0]._id,
        entiteNom: assets[0].nom,
        action: 'Création',
        champModifie: 'Statut Critique',
        ancienneValeur: 'N/A',
        nouvelleValeur: 'Critique (Datacenter Casa)',
        dateModification: new Date(now.getTime() - 48 * 60 * 60 * 1000),
      }
    ]);

    await Notification.insertMany([
      {
        titre: '🚨 Alerte Critique : Log4Shell détecté à Tanger Med !',
        message: 'Une faille de score CVSS 10.0 a été déclarée sur l\'actif K8S-TANGERMED-PROD (Portail douanier). Action de confinement immédiate requise.',
        type: 'Vulnérabilité critique',
        destinataireRole: 'Analyste Sécurité',
        entiteLieeId: vulns[0]._id,
        lue: false,
        dateCreation: new Date(now.getTime() - 3 * 60 * 60 * 1000),
      },
      {
        titre: '⏳ VIOLATION DE SLA SOC : VPN Casablanca (Ivanti)',
        message: 'La vulnérabilité CVE-2024-21887 sur le pare-feu VPN Casablanca a dépassé le délai maximal imparti par la politique de sécurité DGSSI (J+2).',
        type: 'Date limite dépassée',
        destinataireRole: 'Analyste Sécurité',
        destinataireUser: analyst._id,
        entiteLieeId: vulns[5]._id,
        lue: false,
        dateCreation: new Date(now.getTime() - 1 * 60 * 60 * 1000),
      },
      {
        titre: '✅ Remédiation Validée : Cisco Core Rabat',
        message: 'L\'administrateur Youssef ALAMI a validé le correctif sur le pare-feu Cisco du siège Rabat (CVE-2023-20198). Faille clôturée et auditée.',
        type: 'Vulnérabilité corrigée',
        destinataireRole: 'Technicien',
        entiteLieeId: vulns[2]._id,
        lue: true,
        dateCreation: new Date(now.getTime() - 24 * 60 * 60 * 1000),
      },
      {
        titre: '👤 Nouvelle Affectation : SQL Injection Agadir',
        message: 'L\'analyste Khadija TAHIRI (Audit & Conformité) a été mandatée sur la faille MOVEit Transfer bancaire.',
        type: 'Affectation',
        destinataireRole: 'Analyste Sécurité',
        destinataireUser: khadija._id,
        entiteLieeId: vulns[3]._id,
        lue: false,
      },
    ]);

    await Setting.create({
      nomPlateforme: 'SOC DATA PROTECT DEFENSE - Plateforme de Gestion des Vulnérabilités',
      slaCriticalJours: 2,
      slaHighJours: 7,
      slaMediumJours: 30,
      slaLowJours: 90,
      themeDefaut: 'dark',
    });

    console.log('✅ Base de données MARocaine (SOC DATA PROTECT DEFENSE) initialisée avec succès ! Prête !');
  } catch (error) {
    console.error('❌ Erreur lors du seeding de la base de données :', error);
  }
};

// Si invoqué en ligne de commande directe : node src/seed/seeder.js
if (require.main === module) {
  const { connectDB, closeDB } = require('../config/db');
  (async () => {
    await connectDB();
    await seedDatabase();
    await closeDB();
    process.exit(0);
  })();
}

module.exports = { seedDatabase };
