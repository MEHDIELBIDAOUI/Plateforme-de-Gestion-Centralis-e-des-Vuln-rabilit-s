const mongoose = require('mongoose');

const portResultSchema = new mongoose.Schema(
  {
    port: Number,
    protocol: { type: String, default: 'tcp' },
    state: { type: String, default: 'open' },
    service: String,
    version: String,
    product: String,
  },
  { _id: false }
);

const hostResultSchema = new mongoose.Schema(
  {
    ip: String,
    hostname: String,
    status: { type: String, default: 'up' },
    os: String,
    ports: [portResultSchema],
  },
  { _id: false }
);

const scanSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, 'Le nom du scan est requis'],
      trim: true,
    },
    type: {
      type: String,
      enum: ['Adresse IP', 'Réseau', 'Hostname', 'Actifs'],
      required: [true, 'Le type de cible est requis'],
    },
    modeScan: {
      type: String,
      enum: ['Discovery', 'Ports', 'Vulnerability Scan'],
      default: 'Vulnerability Scan',
      required: true,
    },
    cible: {
      type: String,
      required: [true, 'La cible du scan est requise'],
      trim: true,
    },
    moteur: {
      type: String,
      enum: ['nmap', 'openvas', 'import', 'simulation'],
      default: 'nmap',
    },
    progression: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    cibleDisponible: {
      type: Boolean,
      default: null,
    },
    dateDebut: {
      type: Date,
      default: null,
    },
    dateFin: {
      type: Date,
      default: null,
    },
    duree: {
      type: String,
      default: '-',
    },
    nbActifsAnalyses: {
      type: Number,
      default: 0,
    },
    nbVulnerabilitesTrouvees: {
      type: Number,
      default: 0,
    },
    nbVulnerabilitesCreees: {
      type: Number,
      default: 0,
    },
    statut: {
      type: String,
      enum: [
        'Planifié',
        'En attente',
        'En cours',
        'Terminé',
        'Résultats analysés',
        'Vulnérabilités déclarées',
        'Échec',
        'Annulé',
      ],
      default: 'En attente',
    },
    messageErreur: {
      type: String,
      default: null,
    },
    resultats: {
      hotes: [hostResultSchema],
      vulnerabilitesBrutes: [
        {
          cve: String,
          cwe: String,
          titre: String,
          description: String,
          cvssScore: Number,
          severite: String,
          ip: String,
          port: Number,
          service: String,
          source: String,
        },
      ],
    },
    vulnerabilitesCreees: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vulnerability',
      },
    ],
    autorisationConfirmee: {
      type: Boolean,
      default: false,
    },
    lancePar: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    lanceParNom: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

scanSchema.virtual('vulnerabilities', {
  ref: 'Vulnerability',
  localField: '_id',
  foreignField: 'scanOrigine',
});

module.exports = mongoose.models.Scan || mongoose.model('Scan', scanSchema);
