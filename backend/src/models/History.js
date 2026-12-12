const mongoose = require('mongoose');

const historySchema = new mongoose.Schema(
  {
    auteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },
    auteurNom: {
      type: String,
      required: true,
      default: 'Système',
    },
    auteurRole: {
      type: String,
      default: 'System',
    },
    typeEntite: {
      type: String,
      enum: ['Vulnerability', 'Asset', 'User', 'System', 'Scan'],
      required: true,
    },
    entiteId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    entiteNom: {
      type: String,
      required: true,
    },
    action: {
      type: String,
      enum: ['Création', 'Modification', 'Suppression', 'Changement Statut', 'Affectation', 'Commentaire'],
      required: true,
    },
    champModifie: {
      type: String,
      default: 'Multiples',
    },
    ancienneValeur: {
      type: mongoose.Schema.Types.Mixed,
      default: 'N/A',
    },
    nouvelleValeur: {
      type: mongoose.Schema.Types.Mixed,
      default: 'N/A',
    },
    dateModification: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.models.History || mongoose.model('History', historySchema);
