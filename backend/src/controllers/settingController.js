const Setting = require('../models/Setting');
const { logAudit } = require('../middlewares/logger');

// @desc    Obtenir les paramètres de l'application (Module 10)
// @route   GET /api/settings
// @access  Private
const getSettings = async (req, res) => {
  try {
    let settings = await Setting.findOne();
    if (!settings) {
      settings = await Setting.create({});
    }
    res.status(200).json({ success: true, settings });
  } catch (error) {
    res.status(500).json({ message: 'Erreur de lecture des paramètres', error: error.message });
  }
};

// @desc    Mettre à jour les paramètres de la plateforme SOC
// @route   PUT /api/settings
// @access  Private (Admin Only)
const updateSettings = async (req, res) => {
  try {
    let settings = await Setting.findOne();
    if (!settings) {
      settings = new Setting();
    }

    const {
      nomPlateforme,
      slaCriticalJours,
      slaHighJours,
      slaMediumJours,
      slaLowJours,
      notificationsEmailActives,
      themeDefaut,
    } = req.body;

    settings.nomPlateforme = nomPlateforme !== undefined ? nomPlateforme : settings.nomPlateforme;
    settings.slaCriticalJours = slaCriticalJours !== undefined ? Number(slaCriticalJours) : settings.slaCriticalJours;
    settings.slaHighJours = slaHighJours !== undefined ? Number(slaHighJours) : settings.slaHighJours;
    settings.slaMediumJours = slaMediumJours !== undefined ? Number(slaMediumJours) : settings.slaMediumJours;
    settings.slaLowJours = slaLowJours !== undefined ? Number(slaLowJours) : settings.slaLowJours;
    settings.notificationsEmailActives = notificationsEmailActives !== undefined ? notificationsEmailActives : settings.notificationsEmailActives;
    settings.themeDefaut = themeDefaut || settings.themeDefaut;

    await settings.save();

    await logAudit({
      user: req.user,
      typeEntite: 'System',
      entiteId: settings._id,
      entiteNom: settings.nomPlateforme,
      action: 'Modification',
      champModifie: 'Paramètres SOC et SLA',
      ancienneValeur: 'Config précédente',
      nouvelleValeur: `SLA Critical: ${settings.slaCriticalJours}j, High: ${settings.slaHighJours}j`,
    });

    res.status(200).json({ success: true, settings });
  } catch (error) {
    res.status(500).json({ message: 'Erreur modification configuration', error: error.message });
  }
};

module.exports = { getSettings, updateSettings };
