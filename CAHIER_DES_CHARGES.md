# 📋 CAHIER DES CHARGES FONCTIONNEL ET TECHNIQUE (CdCFT)
# Projet : Plateforme de Gestion Centralisée des Vulnérabilités SOC (Cyberdéfense)

---

## 📑 Sommaire
1. [Présentation Générale & Contexte du Projet](#1-présentation-générale--contexte-du-projet)
2. [Périmètre et Acteurs du Système (Matrice RBAC)](#2-périmètre-et-acteurs-du-système-matrice-rbac)
3. [Architecture Technique Globale & Stack Technologique](#3-architecture-technique-globale--stack-technologique)
4. [Modèle de Données & Schémas Relationnels / Documentaires](#4-modèle-de-données--schémas-relationnels--documentaires)
5. [Spécifications Fonctionnelles Détaillées par Module](#5-spécifications-fonctionnelles-détaillées-par-module)
   - [5.1 Module Authentification & Gestion des Identités (IAM)](#51-module-authentification--gestion-des-identités-iam)
   - [5.2 Module Gestion et Cartographie du Parc d'Actifs (Assets)](#52-module-gestion-et-cartographie-du-parc-dactifs-assets)
   - [5.3 Module Moteur de Scan, Reconnaissance & Ingestion](#53-module-moteur-de-scan-reconnaissance--ingestion)
   - [5.4 Module Cycle de Vie des Vulnérabilités & Moteur de SLA](#54-module-cycle-de-vie-des-vulnérabilités--moteur-de-sla)
   - [5.5 Module Tableau de Bord Décisionnel & Télémétrie SOC](#55-module-tableau-de-bord-décisionnel--télémétrie-soc)
   - [5.6 Module Moteur de Reporting, Exportation & Direction](#56-module-moteur-de-reporting-exportation--direction)
   - [5.7 Module Recherche Avancée, Filtrage Multi-critères & Audit Trail](#57-module-recherche-avancée-filtrage-multi-critères--audit-trail)
   - [5.8 Module Notifications & Alerting Cyber](#58-module-notifications--alerting-cyber)
   - [5.9 Module Administration & Paramétrage Global](#59-module-administration--paramétrage-global)
6. [Spécifications Non-Fonctionnelles & Sécurité](#6-spécifications-non-fonctionnelles--sécurité)
7. [Plan de Recette, Tests & Livrables](#7-plan-de-recette-tests--livrables)

---

## 1. Présentation Générale & Contexte du Projet

### 1.1 Contexte & Justification
Dans un environnement de cybermenaces en évolution constante (ransomwares, attaques par chaîne d'approvisionnement, failles 0-day), les équipes de sécurité opérationnelle (**SOC** - *Security Operations Center*) et les équipes d'infrastructure ont la responsabilité critique de maintenir une posture de sécurité optimale. 

L'absence d'outils centralisés entraîne souvent :
* Une méconnaissance de la surface d'attaque et des actifs exposés.
* Des failles de sécurité non traitées ou traitées hors des délais acceptables.
* Un cloisonnement de l'information entre analystes de sécurité et techniciens d'infrastructure.
* Une difficulté majeure à produire des métriques de risque tangibles pour les auditeurs et comités de direction.

### 1.2 Objectifs Stratégiques
* **Visibilité à 360°** : Centraliser l'inventaire des actifs (serveurs, équipements réseaux, bases de données, postes) et cartographier les ports et services exposés.
* **Détection & Ingestion Automatisée** : Intégrer des moteurs de scan (Nmap, OpenVAS, imports d'audits) et automatiser la normalisation et la déduplication des vulnérabilités.
* **Priorisation Basée sur les Risques** : Appliquer le standard international **CVSS v3.1** et imposer des **SLA (Service Level Agreements)** stricts de remédiation en fonction de la criticité.
* **Orchestration des Remédiations** : Gérer le cycle de vie complet de la découverte à la clôture post-validation avec suivi collaboratif.
* **Aide à la Décision & Conformité** : Fournir des dashboards interactifs temps réel et générer des rapports exécutifs/techniques certifiés (PDF et Excel).
* **Traçabilité & Immuabilité** : Enregistrer l'intégralité des actions dans un journal d'audit infalsifiable.

---

## 2. Périmètre et Acteurs du Système (Matrice RBAC)

Le système implémente un contrôle d'accès basé sur les rôles (**RBAC - Role-Based Access Control**).

### 2.1 Description des Rôles

| Rôle | Description du Profil | Principales Responsabilités |
| :--- | :--- | :--- |
| **Administrateur** | Responsable de la gouvernance et de la configuration de la plateforme | • Gestion complète des comptes utilisateurs<br>• Définition des politiques globales et des SLA par sévérité<br>• Accès complet en lecture, écriture et suppression<br>• Surveillance et consultation des journaux d'audit |
| **Analyste Sécurité** | Ingénieur / Analyste SOC en charge de l'évaluation et du pilotage des risques | • Lancement et analyse des scans de vulnérabilités<br>• Création, qualification et assignation des failles de sécurité<br>• Validation technique des correctifs et clôture des tickets<br>• Génération des rapports d'audit périodiques et exécutifs |
| **Technicien** | Ingénieur système / réseau / développeur appliquant les patchs | • Consultation des actifs et vulnérabilités assignés<br>• Prise en charge des tickets (*En cours*) et déclaration de correction (*Corrigé*)<br>• Ajout de commentaires techniques et soumission de justifications |

### 2.2 Matrice des Privilèges

| Fonctionnalité / Ressource | Administrateur | Analyste Sécurité | Technicien |
| :--- | :---: | :---: | :---: |
| **Tableau de Bord & KPIs Globaux** | Lecture | Lecture | Lecture restreinte |
| **Gestion des Actifs (Assets)** | Créer / Modifier / Supprimer | Créer / Modifier | Lecture |
| **Lancement & Configuration de Scans** | Oui | Oui | Non |
| **Déclaration de Vulnérabilités** | Oui | Oui | Non |
| **Prise en charge & Changement de Statut** | Oui | Oui | Oui (*En cours*, *Corrigé*) |
| **Clôture / Validation / Rejet de Faille** | Oui | Oui | Non |
| **Génération & Export de Rapports** | Oui | Oui | Non |
| **Journal d'Audit (History)** | Lecture complète | Lecture complète | Lecture liée |
| **Gestion des Utilisateurs & Paramètres** | Oui | Non | Non |

---

## 3. Architecture Technique Globale & Stack Technologique

### 3.1 Architecture Découplée 3-Tiers

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            FRONTEND (SPA React)                             │
│   React 18 + Vite + Tailwind CSS + Lucide Icons + Recharts + Framer Motion  │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ Requêtes HTTP / JSON (Axios + Bearer JWT)
┌──────────────────────────────────────▼──────────────────────────────────────┐
│                            BACKEND (API RESTful)                            │
│           Node.js + Express + Mongoose + JWT + Morgan + CORS                │
│                                                                             │
│  ┌───────────────────────┐ ┌───────────────────────┐ ┌───────────────────┐  │
│  │   Contrôleurs REST    │ │   Services Moteurs    │ │    Middlewares    │  │
│  │ (Auth, Assets, Vulns, │ │ (Nmap, OpenVAS Parser,│ │ (Auth JWT, RBAC,  │  │
│  │   Scans, Reports)     │ │  Normalizer, Audit)   │ │  Audit Logger)    │  │
│  └───────────────────────┘ └───────────────────────┘ └───────────────────┘  │
└──────────────────────┬──────────────────────────────────────┬───────────────┘
                       │                                      │
┌──────────────────────▼──────────┐         ┌─────────────────▼───────────────┐
│     BASE DE DONNÉES NoSQL       │         │       OUTILS & SCANNERS SOC     │
│   MongoDB (ou In-Memory DB)     │         │   Nmap / Scripts NSE / OpenVAS  │
└─────────────────────────────────┘         └─────────────────────────────────┘
```

### 3.2 Choix Technologiques Détaillés

* **Frontend** :
  * **Framework / Bundler** : React 18, Vite.
  * **Design & Styling** : Tailwind CSS avec charte visuelle *Cyber SOC Dark Glassmorphism* (couleurs cyan néon, rouge alerte, gris acier).
  * **Dataviz** : Recharts (graphiques en anneau CVSS, histogrammes par département, aires d'évolution temporelle).
  * **Icônes & Micro-interactions** : Lucide React, Framer Motion.
  * **Moteur Documentaire** : `jsPDF` + `jspdf-autotable` (PDFs vectoriels stylisés), `xlsx` (feuilles de calcul Excel).
* **Backend** :
  * **Serveur & API** : Node.js (v18+), Express.js (architecture RESTful contrôleurs/services).
  * **Sécurité & Hash** : JSON Web Token (`jsonwebtoken`), Hachage avec sel `bcryptjs`.
  * **Traçabilité & Middlewares** : Morgan HTTP Logger, middleware d'audit automatique `logAudit`.
* **Base de Données** :
  * **SGBD** : MongoDB avec ODM Mongoose.
  * **Résilience locale** : Prise en charge automatique de `mongodb-memory-server` pour les déploiements de démonstration ou de test instantanés.
* **Moteurs de Détection** :
  * CLI Nmap local / remote + normaliseur de bannières et de ports.
  * Parser XML/JSON d'outils d'audit de sécurité.

---

## 4. Modèle de Données & Schémas Relationnels / Documentaires

### 4.1 Schéma `User` (Gestion des Comptes & RBAC)
* `nom` (String, obligatoire)
* `prenom` (String, obligatoire)
* `email` (String, unique, validé par regex, indexé)
* `motDePasse` (String, haché bcrypt, exclu des sélections par défaut)
* `departement` (String, ex: *IT, Sécurité, Infrastructure, Finance*)
* `role` (Enum: `['Administrateur', 'Analyste Sécurité', 'Technicien']`)
* `telephone`, `avatar`
* `timestamps` (`createdAt`, `updatedAt`)

### 4.2 Schéma `Asset` (Inventaire d'Infrastructure)
* `nom` (String, ex: *"Serveur Web Production"* ou IP automatique)
* `hostname` (String, obligatoire)
* `adresseIP` (String, obligatoire, indexé)
* `type` (Enum: `['Serveur', 'Routeur', 'Firewall', 'Poste de travail', 'Base de données', 'Cloud', 'Autre']`)
* `systemeExploitation`, `version`, `departement`
* `responsable` (Ref `User`), `responsableNom`
* `statutCritique` (Boolean, drapeau d'actif sensible)
* `ports` (Array d'objets : `[{ port, protocol, state, service, version, product, derniereDetection }]`)
* `dernierScan` (Date)
* `timestamps`

### 4.3 Schéma `Vulnerability` (Gestion des Failles & SLA)
* `titre` (String, obligatoire)
* `description` (String, obligatoire)
* `cve` (String, format *CVE-YYYY-NNNNN* ou *N/A*)
* `cwe` (String, format *CWE-NNN* ou *N/A*)
* `cvssScore` (Number, de 0.0 à 10.0)
* `severite` (Enum: `['Critical', 'High', 'Medium', 'Low', 'Info']` - *calcul automatique pré-validation*)
* `impact`, `solutionProposee`
* `dateDecouverte` (Date, default: Now)
* `dateLimite` (Date, date SLA de remédiation obligatoire)
* `statut` (Enum: `['Nouveau', 'Assigné', 'En cours', 'Corrigé', 'Fermé', 'Ignoré']`)
* `responsable` (Ref `User`), `responsableNom`
* `actifConcerne` (Ref `Asset`, obligatoire, indexé)
* `scanOrigine` (Ref `Scan`, optionnel, indexé)
* `service`, `port`
* `commentaires` (Array : `[{ auteur, auteurNom, auteurRole, texte, date, nouveauStatut }]`)
* `timestamps`

### 4.4 Schéma `Scan` (Campagnes d'Audit Réseau)
* `nom` (String, obligatoire)
* `cible` (String, IP, CIDR ou Hostname)
* `type` (Enum: `['Adresse IP', 'Réseau', 'Hostname', 'Actifs']`)
* `modeScan` (Enum: `['Discovery', 'Ports', 'Vulnerability Scan']`)
* `moteur` (Enum: `['nmap', 'openvas', 'import', 'simulation']`)
* `progression` (Number 0-100), `statut` (Enum: `['Planifié', 'En attente', 'En cours', 'Terminé', 'Résultats analysés', 'Vulnérabilités déclarées', 'Échec', 'Annulé']`)
* `dateDebut`, `dateFin`, `duree`
* `nbActifsAnalyses`, `nbVulnerabilitesTrouvees`, `nbVulnerabilitesCreees`
* `resultats` (`{ hotes: [...], vulnerabilitesBrutes: [...] }`)
* `vulnerabilitesCreees` (Array of Ref `Vulnerability`)
* `lancePar` (Ref `User`), `lanceParNom`
* `timestamps`

### 4.5 Schéma `History` (Journal d'Audit & Conformité)
* `auteur` (Ref `User`), `auteurNom`, `auteurRole`
* `typeEntite` (Enum: `['Vulnerability', 'Asset', 'User', 'System', 'Scan']`)
* `entiteId` (ObjectId), `entiteNom` (String)
* `action` (Enum: `['Création', 'Modification', 'Suppression', 'Changement Statut', 'Affectation', 'Commentaire']`)
* `champModifie`, `ancienneValeur`, `nouvelleValeur`
* `dateModification` (Date, default: Now)

### 4.6 Schéma `Setting` & `Notification`
* **`Setting`** : `slaCriticalJours` (default: 2), `slaHighJours` (7), `slaMediumJours` (30), `slaLowJours` (90), notifications actives, politique de rétention.
* **`Notification`** : `titre`, `message`, `type`, `destinataireRole`, `lu`, `date`, `entiteLieeId`.

---

## 5. Spécifications Fonctionnelles Détaillées par Module

### 5.1 Module Authentification & Gestion des Identités (IAM)
* **SF-101** : Authentification via identifiants uniques (email + mot de passe sécurisé).
* **SF-102** : Émission de jetons JWT sécurisés transmis dans l'en-tête `Authorization: Bearer <token>`.
* **SF-103** : Gestion des utilisateurs par l'Administrateur (création de compte, assignation de rôle, réinitialisation de mot de passe, suppression).
* **SF-104** : Modification du profil personnel et mise à jour du mot de passe avec validation de l'ancien mot de passe.

### 5.2 Module Gestion et Cartographie du Parc d'Actifs (Assets)
* **SF-201** : Création, consultation, modification et suppression d'actifs avec attributs complets (IP, Hostname, OS, type, département, criticité).
* **SF-202** : Synchronisation et mise à jour automatique des actifs suite aux scans réseaux (mise à jour des ports ouverts, services et bannières détectées).
* **SF-203** : Vue détaillée par actif affichant l'historique complet des vulnérabilités associées et leur état de résolution.

### 5.3 Module Moteur de Scan, Reconnaissance & Ingestion
* **SF-301** : Configuration de campagnes de scan sur cibles unitaires, plages CIDR ou sélection d'actifs inventoriés.
* **SF-302** : Sélection du mode d'évaluation (*Discovery*, *Scan de ports*, *Évaluation de vulnérabilités CVE*).
* **SF-303** : Suivi de la progression en direct (barre de pourcentage et journal d'exécution).
* **SF-304** : Ingestion automatique des résultats avec moteur de normalisation :
  * Détection d'exposition de services sensibles (Telnet, RDP, bases non protégées, versions vulnérables).
  * Déduplication intelligente évitant la recréation de tickets identiques déjà ouverts.
  * Déclaration automatisée ou sélective des failles trouvées dans le registre central.

### 5.4 Module Cycle de Vie des Vulnérabilités & Moteur de SLA
* **SF-401** : Calcul automatique de la sévérité selon le score CVSS v3.1 :
  * Score $\ge 9.0$ : **Critique (Critical)**
  * $7.0 \le \text{Score} < 9.0$ : **Élevée (High)**
  * $4.0 \le \text{Score} < 7.0$ : **Moyenne (Medium)**
  * $0.1 \le \text{Score} < 4.0$ : **Faible (Low)**
  * Score $= 0.0$ : **Informationnelle (Info)**
* **SF-402** : Calcul automatique de la date limite SLA à la création du ticket (Date du jour + SLA défini dans les paramètres).
* **SF-403** : Gestion du workflow d'états :
  $$\text{Nouveau} \xrightarrow{\text{Assignation}} \text{Assigné} \xrightarrow{\text{Prise en compte}} \text{En cours} \xrightarrow{\text{Remédiation}} \text{Corrigé} \xrightarrow{\text{Validation SOC}} \text{Fermé}$$
* **SF-404** : Indicateur visuel dynamique en cas de dépassement de SLA (badge rouge clignotant et calcul du retard en jours).
* **SF-405** : Espace collaboratif de discussion sous chaque faille avec horodatage, nom de l'intervenant et statut associé.

### 5.5 Module Tableau de Bord Décisionnel & Télémétrie SOC
* **SF-501** : 4 indicateurs clés (KPIs) en temps réel :
  1. Total des vulnérabilités (avec ratio ouvertes/actives).
  2. Failles critiques nécessitant une intervention d'urgence.
  3. Total d'actifs sous surveillance continue.
  4. Volume de vulnérabilités résolues et fermées.
* **SF-502** : Camembert interactif de distribution par sévérité avec filtres cliquables.
* **SF-503** : Histogramme de répartition des vulnérabilités par département.
* **SF-504** : Graphique d'aire illustrant l'évolution temporelle de la posture de sécurité.
* **SF-505** : Flux des dernières activités et alertes critiques immédiates.

### 5.6 Module Moteur de Reporting, Exportation & Direction
* **SF-601** : Génération de rapports périodiques (Hebdomadaire, Mensuel, Trimestriel, Annuel ou sur-mesure).
* **SF-602** : Filtrage multi-dimensionnel des données du rapport (par département, sévérité, statut, plage de dates).
* **SF-603** : **Export PDF Haute Définition** :
  * Page de garde officielle SOC.
  * Synthèse des indicateurs et répartition des risques.
  * Tableau détaillé des vulnérabilités avec codes couleurs de sévérité et statuts.
* **SF-604** : **Export Excel (XLSX)** : Tableau prêt pour l'analyse décisionnelle et l'intégration SIEM/ITSM.

### 5.7 Module Recherche Avancée, Filtrage Multi-critères & Audit Trail
* **SF-701** : Moteur de recherche globale instantané (par ID CVE, mot-clé, adresse IP, nom d'hôte, responsable).
* **SF-702** : Filtres combinés (Statut SLA dépassé, sévérité, département, responsable).
* **SF-703** : Piste d'audit (*Audit Trail*) immuable traçant chaque action (qui, quand, quelle entité, ancienne et nouvelle valeur).

### 5.8 Module Notifications & Alerting Cyber
* **SF-801** : Notification immédiate lors de la détection d'une faille critique (CVSS $\ge 9.0$).
* **SF-802** : Notification lors de l'assignation d'un ticket à un technicien.
* **SF-803** : Panneau déroulant des notifications avec compteur de non-lues et marquage en un clic.

### 5.9 Module Administration & Paramétrage Global
* **SF-901** : Configuration des délais SLA légaux en nombre de jours pour chaque sévérité.
* **SF-902** : Définition des politiques d'alerte et de sécurité de la plateforme.

---

## 6. Spécifications Non-Fonctionnelles & Sécurité

### 6.1 Sécurité Applicative (OWASP Top 10)
* **Protection contre les injections** : Utilisation stricte de l'ODM Mongoose avec schémas typés et assainissement des entrées.
* **Hachage cryptographique** : Mots de passe chiffrés avec `bcryptjs` (facteur de coût $\ge 10$).
* **Gestion des sessions** : Tokens JWT signés, stockés localement de manière sécurisée et invalidés à la déconnexion.
* **Contrôle d'accès strict** : Vérification des rôles à la fois côté Frontend (UI contextuelle) et côté Backend (middlewares bloquants).

### 6.2 Performance & Disponibilité
* **Temps de réponse API** : Temps moyen inférieur à 150 ms sur les endpoints courants.
* **Indexation efficace** : Index composés sur MongoDB pour les recherches fréquentes (`scanOrigine`, `cve`, `actifConcerne`, `statut`).
* **Optimisation de rendu** : React 18 avec virtualisation et chargement modulaire des composants.

### 6.3 Charte Graphique & Ergonomie SOC
* **Thème** : *Cyber Dark / Neon Cyan & Red* inspiré des consoles de cybersécurité modernes.
* **Lisibilité** : Typographie monospace pour les identifiants techniques (CVE, IP, MAC, Ports) et typographie sans-serif pour les textes descriptifs.
* **Micro-interactions** : Animations fluides sur les changements d'état, badges de sévérité distinctifs et alertes pulsantes.

---

## 7. Plan de Recette, Tests & Livrables

### 7.1 Matrice de Validation de Recette (UAT)

| N° | Scénario de Test | Résultat Attendu | Statut |
| :---: | :--- | :--- | :---: |
| **T-01** | Connexion d'un utilisateur avec mot de passe erroné | Refus avec message d'erreur 401 | ✅ Conforme |
| **T-02** | Connexion en tant que *Technicien* | Masquage des boutons d'administration et de scan | ✅ Conforme |
| **T-03** | Lancement d'un scan réseau sur une plage IP | Progression à l'écran, découverte d'hôtes et génération de vulnérabilités | ✅ Conforme |
| **T-04** | Déduplication de vulnérabilités | Si la faille est déjà ouverte sur l'actif, aucun doublon n'est créé | ✅ Conforme |
| **T-05** | Calcul automatique du SLA | Une faille critique reçoit automatiquement une date limite à J+2 | ✅ Conforme |
| **T-06** | Workflow de résolution de ticket | Passage par les statuts Nouveau ➔ Assigné ➔ En cours ➔ Corrigé ➔ Fermé | ✅ Conforme |
| **T-07** | Export PDF et Excel d'un rapport | Téléchargement réussi de fichiers valides et correctement mis en page | ✅ Conforme |
| **T-08** | Inscription au journal d'audit | Toute modification de vulnérabilité est visible dans l'historique | ✅ Conforme |

### 7.2 Procédure de Lancement Local du Projet

```bash
# 1. Démarrage de l'API Backend (Port 5000)
cd backend
npm install
npm run seed   # Initialise les comptes de test et le jeu d'essai SOC
npm run dev

# 2. Démarrage du Frontend React (Port 5173)
cd ../frontend
npm install
npm run dev
```

### 7.3 Comptes de Démonstration Intégrés

* **Administrateur** : `admin@soc.corp` / `Admin123!`
* **Analyste Sécurité** : `analyst@soc.corp` / `Analyst123!`
* **Technicien** : `tech@soc.corp` / `Tech123!`

---
*Document rédigé et validé pour la Plateforme de Gestion Centralisée des Vulnérabilités SOC.*
