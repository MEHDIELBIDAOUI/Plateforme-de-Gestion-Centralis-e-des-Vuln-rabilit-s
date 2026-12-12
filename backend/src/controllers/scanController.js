const Scan = require('../models/Scan');
const Vulnerability = require('../models/Vulnerability');
const { executeScan } = require('../services/scanEngine');
const scannerParser = require('../services/scannerParser');
const { logAudit, createNotification } = require('../middlewares/logger');

const IP_REGEX = /^(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)$/;
const CIDR_REGEX = /^(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\/(?:[0-9]|[1-2][0-9]|3[0-2])$/;
const HOSTNAME_REGEX = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

const validateTarget = (type, cible) => {
  if (type === 'Actifs') return true;
  if (type === 'Adresse IP' && !IP_REGEX.test(cible)) {
    throw new Error('Adresse IP invalide.');
  }
  if (type === 'Réseau' && !CIDR_REGEX.test(cible)) {
    throw new Error('Plage réseau CIDR invalide (ex: 192.168.1.0/24).');
  }
  if (type === 'Hostname' && !HOSTNAME_REGEX.test(cible)) {
    throw new Error('Hostname invalide.');
  }
  return true;
};

// @desc    Lancer / Planifier un nouveau scan
// @route   POST /api/scans
// @access  Privé (Admin / Analyste)
exports.creerScan = async (req, res, next) => {
  try {
    const { nom, type, cible, modeScan, planifierPour, autorisationConfirmee } = req.body;

    if (!autorisationConfirmee) {
      return res.status(400).json({
        success: false,
        message: 'Vous devez confirmer disposer de l\'autorisation de scanner cette cible.',
      });
    }

    validateTarget(type, cible || '');

    const nouveauScan = await Scan.create({
      nom,
      type,
      cible: cible || 'Tous les actifs',
      modeScan: modeScan || 'Vulnerability Scan',
      statut: planifierPour ? 'Planifié' : 'En attente',
      autorisationConfirmee: true,
      lancePar: req.user._id,
      lanceParNom: `${req.user.prenom} ${req.user.nom}`,
    });

    await logAudit({
      user: req.user,
      typeEntite: 'Scan',
      entiteId: nouveauScan._id,
      entiteNom: nouveauScan.nom,
      action: 'Création',
      nouvelleValeur: `${modeScan || 'Vulnerability Scan'} — ${cible}`,
    });

    res.status(201).json({
      success: true,
      message: 'Scan initialisé avec succès.',
      data: nouveauScan,
    });

    if (!planifierPour) {
      executeScan(nouveauScan._id);
    }
  } catch (error) {
    if (error.message.includes('invalide') || error.message.includes('autorisation')) {
      return res.status(400).json({ success: false, message: error.message });
    }
    next(error);
  }
};

// @desc    Lister tous les scans (historique)
// @route   GET /api/scans
// @access  Privé
exports.listerScans = async (req, res, next) => {
  try {
    const scans = await Scan.find().sort({ createdAt: -1 }).lean();
    const scanIds = scans.map((s) => s._id);

    const counts = await Vulnerability.aggregate([
      { $match: { scanOrigine: { $in: scanIds } } },
      { $group: { _id: '$scanOrigine', count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(counts.map((c) => [c._id.toString(), c.count]));

    const data = scans.map((scan) => ({
      ...scan,
      nbVulnerabilitesLiees: countMap[scan._id.toString()] || 0,
    }));

    res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Obtenir les détails d'un scan
// @route   GET /api/scans/:id
// @access  Privé
exports.obtenirScan = async (req, res, next) => {
  try {
    const scan = await Scan.findById(req.params.id)
      .populate({
        path: 'vulnerabilitesCreees',
        populate: { path: 'actifConcerne', select: 'nom adresseIP hostname' },
      });

    if (!scan) {
      return res.status(404).json({ success: false, message: 'Scan non trouvé' });
    }

    const vulnerabilities = await Vulnerability.find({ scanOrigine: scan._id })
      .populate('actifConcerne', 'nom adresseIP hostname type')
      .sort({ cvssScore: -1 });

    res.status(200).json({
      success: true,
      data: {
        ...scan.toObject(),
        vulnerabilities,
        nbVulnerabilitesLiees: vulnerabilities.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Obtenir les vulnérabilités créées par un scan
// @route   GET /api/scans/:id/vulnerabilities
// @access  Privé
exports.obtenirVulnerabilitesScan = async (req, res, next) => {
  try {
    const scan = await Scan.findById(req.params.id).select('nom cible modeScan statut');
    if (!scan) {
      return res.status(404).json({ success: false, message: 'Scan non trouvé' });
    }

    const vulns = await Vulnerability.find({ scanOrigine: req.params.id })
      .populate('actifConcerne', 'nom adresseIP hostname type departement')
      .sort({ cvssScore: -1 });

    res.status(200).json({
      success: true,
      scan: {
        _id: scan._id,
        nom: scan.nom,
        cible: scan.cible,
        modeScan: scan.modeScan,
        statut: scan.statut,
      },
      count: vulns.length,
      data: vulns,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Annuler un scan en cours ou en attente
// @route   PUT /api/scans/:id/cancel
// @access  Privé
exports.annulerScan = async (req, res, next) => {
  try {
    const scan = await Scan.findById(req.params.id);

    if (!scan) {
      return res.status(404).json({ success: false, message: 'Scan non trouvé' });
    }

    if (['Terminé', 'Résultats analysés', 'Vulnérabilités déclarées', 'Échec', 'Annulé'].includes(scan.statut)) {
      return res.status(400).json({
        success: false,
        message: `Impossible d'annuler un scan au statut ${scan.statut}`,
      });
    }

    scan.statut = 'Annulé';
    scan.dateFin = new Date();
    await scan.save();

    res.status(200).json({
      success: true,
      message: 'Scan annulé avec succès.',
      data: scan,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Supprimer un scan (historique)
// @route   DELETE /api/scans/:id
// @access  Privé
exports.supprimerScan = async (req, res, next) => {
  try {
    const scan = await Scan.findById(req.params.id);

    if (!scan) {
      return res.status(404).json({ success: false, message: 'Scan non trouvé' });
    }

    await scan.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Scan supprimé avec succès.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Importer un rapport de scan
// @route   POST /api/scans/import
// @access  Privé
exports.importerScan = async (req, res, next) => {
  try {
    const { fileName, fileContent, type, modeScan } = req.body;

    if (!fileName || !fileContent) {
      return res.status(400).json({
        success: false,
        message: 'Veuillez fournir un nom de fichier et son contenu.',
      });
    }

    const nouveauScan = await Scan.create({
      nom: `Import: ${fileName}`,
      type: type || 'Actifs',
      cible: 'Rapport importé',
      modeScan: modeScan || 'Vulnerability Scan',
      moteur: 'import',
      statut: 'En cours',
      progression: 10,
      autorisationConfirmee: true,
      lancePar: req.user._id,
      lanceParNom: `${req.user.prenom} ${req.user.nom}`,
      dateDebut: new Date(),
    });

    let resultats;
    try {
      resultats = await scannerParser.parseScannerData(
        fileContent,
        fileName,
        nouveauScan._id,
        req.user
      );
    } catch (parseError) {
      await Scan.findByIdAndUpdate(nouveauScan._id, {
        statut: 'Échec',
        messageErreur: parseError.message,
        dateFin: new Date(),
        duree: '0:00',
      });
      return res.status(400).json({ success: false, message: parseError.message });
    }

    const dateFin = new Date();
    const dureeMs = dateFin - nouveauScan.dateDebut;

    nouveauScan.statut = 'Vulnérabilités déclarées';
    nouveauScan.progression = 100;
    nouveauScan.dateFin = dateFin;
    nouveauScan.duree = `${Math.floor(dureeMs / 60000)}:${String(Math.floor((dureeMs % 60000) / 1000)).padStart(2, '0')}`;
    nouveauScan.nbActifsAnalyses = resultats.nbActifsAnalyses;
    nouveauScan.nbVulnerabilitesTrouvees = resultats.nbVulnerabilitesTrouvees;
    nouveauScan.nbVulnerabilitesCreees = resultats.nbVulnerabilitesCreees;
    nouveauScan.resultats = resultats.resultats;
    nouveauScan.vulnerabilitesCreees = resultats.vulnerabilitesCreees;

    await nouveauScan.save();

    await createNotification({
      titre: 'Import de scan terminé',
      message: `Rapport "${fileName}" importé : ${resultats.nbVulnerabilitesCreees} vulnérabilité(s) déclarée(s).`,
      type: 'Scan terminé',
      destinataireRole: 'Analyste Sécurité',
      entiteLieeId: nouveauScan._id,
    });

    res.status(201).json({
      success: true,
      message: 'Rapport importé et analysé avec succès.',
      data: nouveauScan,
    });
  } catch (error) {
    next(error);
  }
};
