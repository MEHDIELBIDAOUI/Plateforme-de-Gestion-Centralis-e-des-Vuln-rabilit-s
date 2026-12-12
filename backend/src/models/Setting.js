const mongoose = require('mongoose');

const settingSchema = new mongoose.Schema(
  {
    nomPlateforme: {
      type: String,
      default: 'SOC Defense - Centralized Vulnerability Manager',
    },
    slaCriticalJours: {
      type: Number,
      default: 2, // 48 heures par défaut pour les failles critiques
    },
    slaHighJours: {
      type: Number,
      default: 7, // 7 jours pour High
    },
    slaMediumJours: {
      type: Number,
      default: 30, // 30 jours pour Medium
    },
    slaLowJours: {
      type: Number,
      default: 90,
    },
    notificationsEmailActives: {
      type: Boolean,
      default: true,
    },
    themeDefaut: {
      type: String,
      default: 'dark',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.models.Setting || mongoose.model('Setting', settingSchema);
