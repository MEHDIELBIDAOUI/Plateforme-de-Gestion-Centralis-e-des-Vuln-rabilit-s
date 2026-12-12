const Asset = require('../models/Asset');
const Vulnerability = require('../models/Vulnerability');
const { logAudit, createNotification } = require('../middlewares/logger');

// @desc    Obtenir la liste de tous les actifs informatiques
// @route   GET /api/assets
// @access  Private
const getAssets = async (req, res) => {
  try {
    const { type, departement, search } = req.query;
    let filter = {};

    if (type && type !== 'Tous') filter.type = type;
    if (departement && departement !== 'Tous') filter.departement = departement;
    if (search) {
      filter.$or = [
        { nom: { $regex: search, $options: 'i' } },
        { adresseIP: { $regex: search, $options: 'i' } },
        { hostname: { $regex: search, $options: 'i' } },
        { systemeExploitation: { $regex: search, $options: 'i' } },
        { responsableNom: { $regex: search, $options: 'i' } },
      ];
    }

    const assets = await Asset.find(filter).sort({ createdAt: -1 });

    // Annoter chaque actif avec son nombre de vulnérabilités actuelles
    const assetsWithVulnCount = await Promise.all(
      assets.map(async (asset) => {
        const vulns = await Vulnerability.find({ actifConcerne: asset._id, statut: { $nin: ['Corrigé', 'Fermé', 'Ignoré'] } });
        const hasCritical = vulns.some((v) => v.severite === 'Critical' || v.severite === 'High');
        return {
          ...asset.toObject(),
          vulnerabilitiesCount: vulns.length,
          hasCritical,
        };
      })
    );

    res.status(200).json({ success: true, count: assetsWithVulnCount.length, assets: assetsWithVulnCount });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la récupération des actifs', error: error.message });
  }
};

// @desc    Obtenir un actif par son ID
// @route   GET /api/assets/:id
// @access  Private
const getAssetById = async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id);
    if (!asset) return res.status(404).json({ message: 'Actif introuvable' });

    const vulnList = await Vulnerability.find({ actifConcerne: asset._id }).sort({ dateDecouverte: -1 });
    res.status(200).json({ success: true, asset: { ...asset.toObject(), vulnerabilities: vulnList } });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

// @desc    Créer un nouvel actif (Admin / Analyste)
// @route   POST /api/assets
// @access  Private (Admin / Analyste)
const createAsset = async (req, res) => {
  try {
    const { nom, adresseIP, hostname, type, systemeExploitation, version, departement, responsable, responsableNom } = req.body;

    const asset = await Asset.create({
      nom,
      adresseIP,
      hostname,
      type: type || 'Serveur',
      systemeExploitation,
      version: version || '1.0',
      departement,
      responsable: responsable || null,
      responsableNom: responsableNom || 'Non affecté',
    });

    await logAudit({
      user: req.user,
      typeEntite: 'Asset',
      entiteId: asset._id,
      entiteNom: `${asset.nom} (${asset.adresseIP})`,
      action: 'Création',
      champModifie: 'Nouvel Actif SOC',
      ancienneValeur: 'N/A',
      nouvelleValeur: `IP: ${asset.adresseIP}, Type: ${asset.type}, Dept: ${asset.departement}`,
    });

    await createNotification({
      titre: '🛡️ Nouvel Actif Surveillé',
      message: `L'actif ${asset.nom} (${asset.adresseIP} - ${asset.departement}) a été intégré dans la plateforme de cybersécurité.`,
      type: 'Info',
      destinataireRole: 'Tous',
      entiteLieeId: asset._id,
    });

    res.status(201).json({ success: true, asset });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la création de l\'actif', error: error.message });
  }
};

// @desc    Mettre à jour un actif
// @route   PUT /api/assets/:id
// @access  Private (Admin / Analyste)
const updateAsset = async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id);
    if (!asset) return res.status(404).json({ message: 'Actif introuvable' });

    const oldState = `IP: ${asset.adresseIP}, Type: ${asset.type}, OS: ${asset.systemeExploitation}, Dept: ${asset.departement}`;

    const fields = ['nom', 'adresseIP', 'hostname', 'type', 'systemeExploitation', 'version', 'departement', 'responsable', 'responsableNom'];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        asset[field] = req.body[field];
      }
    });

    await asset.save();

    await logAudit({
      user: req.user,
      typeEntite: 'Asset',
      entiteId: asset._id,
      entiteNom: `${asset.nom} (${asset.adresseIP})`,
      action: 'Modification',
      champModifie: 'Propriétés techniques actif',
      ancienneValeur: oldState,
      nouvelleValeur: `IP: ${asset.adresseIP}, Type: ${asset.type}, OS: ${asset.systemeExploitation}, Dept: ${asset.departement}`,
    });

    res.status(200).json({ success: true, asset });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la modification de l\'actif', error: error.message });
  }
};

// @desc    Supprimer un actif
// @route   DELETE /api/assets/:id
// @access  Private (Admin / Analyste)
const deleteAsset = async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id);
    if (!asset) return res.status(404).json({ message: 'Actif introuvable' });

    await Asset.findByIdAndDelete(req.params.id);
    // Supprimer ou marquer les failles associées si nécessaire (ici on garde ou détruit)

    await logAudit({
      user: req.user,
      typeEntite: 'Asset',
      entiteId: asset._id,
      entiteNom: `${asset.nom} (${asset.adresseIP})`,
      action: 'Suppression',
      champModifie: 'Retrait de l\'inventaire',
      ancienneValeur: `IP: ${asset.adresseIP} - ${asset.type}`,
      nouvelleValeur: 'N/A',
    });

    res.status(200).json({ success: true, message: "Actif supprimé de l'inventaire avec succès." });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la suppression', error: error.message });
  }
};

module.exports = { getAssets, getAssetById, createAsset, updateAsset, deleteAsset };
