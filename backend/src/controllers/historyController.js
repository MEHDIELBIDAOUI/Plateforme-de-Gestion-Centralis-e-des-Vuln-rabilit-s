const History = require('../models/History');

// @desc    Obtenir l'historique complet d'audit (Module 5)
// @route   GET /api/histories
// @access  Private
const getHistories = async (req, res) => {
  try {
    const { typeEntite, auteurRole, search } = req.query;
    let filter = {};

    if (typeEntite && typeEntite !== 'Tous') filter.typeEntite = typeEntite;
    if (auteurRole && auteurRole !== 'Tous') filter.auteurRole = auteurRole;

    let histories = await History.find(filter)
      .populate('auteur', 'nom prenom role email')
      .sort({ dateModification: -1, createdAt: -1 })
      .limit(200); // Limiter aux 200 dernières modifications par défaut pour la vitesse

    if (search) {
      const s = search.toLowerCase();
      histories = histories.filter((h) => {
        return (
          (h.entiteNom && h.entiteNom.toLowerCase().includes(s)) ||
          (h.auteurNom && h.auteurNom.toLowerCase().includes(s)) ||
          (h.champModifie && h.champModifie.toLowerCase().includes(s)) ||
          (h.action && h.action.toLowerCase().includes(s))
        );
      });
    }

    res.status(200).json({ success: true, count: histories.length, histories });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la récupération du journal d\'audit', error: error.message });
  }
};

// @desc    Obtenir l'historique par ID d'entité (actif ou faille)
// @route   GET /api/histories/entity/:id
// @access  Private
const getHistoryByEntity = async (req, res) => {
  try {
    const histories = await History.find({ entiteId: req.params.id })
      .populate('auteur', 'nom prenom role')
      .sort({ dateModification: -1 });
    res.status(200).json({ success: true, count: histories.length, histories });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

module.exports = { getHistories, getHistoryByEntity };
