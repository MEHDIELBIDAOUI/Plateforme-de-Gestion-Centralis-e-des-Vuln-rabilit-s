const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, "Le nom de l'actif est requis"],
      trim: true,
    },
    adresseIP: {
      type: String,
      required: [true, "L'adresse IP est requise"],
      trim: true,
    },
    hostname: {
      type: String,
      required: [true, 'Le hostname est requis'],
      trim: true,
    },
    type: {
      type: String,
      required: [true, "Le type d'actif est requis"],
      enum: ['Serveur', 'Routeur', 'Firewall', 'Poste de travail', 'Base de données', 'Cloud', 'Autre'],
      default: 'Serveur',
    },
    systemeExploitation: {
      type: String,
      required: [true, "Le système d'exploitation est requis"],
      trim: true,
    },
    version: {
      type: String,
      default: '1.0',
      trim: true,
    },
    departement: {
      type: String,
      required: [true, 'Le département responsable est requis'],
      trim: true,
    },
    responsable: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false, // Peut être une référence ou une chaîne de caractères simplifiée
    },
    responsableNom: {
      type: String,
      default: 'Non affecté',
    },
    dateAjout: {
      type: Date,
      default: Date.now,
    },
    statutCritique: {
      type: Boolean,
      default: false,
    },
    ports: [
      {
        port: Number,
        protocol: { type: String, default: 'tcp' },
        state: { type: String, default: 'open' },
        service: String,
        version: String,
        product: String,
        derniereDetection: { type: Date, default: Date.now },
      },
    ],
    dernierScan: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.models.Asset || mongoose.model('Asset', assetSchema);
