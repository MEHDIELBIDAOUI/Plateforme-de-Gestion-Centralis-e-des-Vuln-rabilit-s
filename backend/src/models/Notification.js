const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    titre: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: [
        'Nouvelle vulnérabilité',
        'Vulnérabilité critique',
        'Affectation',
        'Date limite dépassée',
        'Vulnérabilité corrigée',
        'Scan terminé',
        'Scan échoué',
        'Info',
      ],
      default: 'Info',
    },
    destinataireRole: {
      type: String,
      enum: ['Tous', 'Administrateur', 'Analyste Sécurité', 'Technicien'],
      default: 'Tous',
    },
    destinataireUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },
    entiteLieeId: {
      type: mongoose.Schema.Types.ObjectId,
      required: false,
    },
    lue: {
      type: Boolean,
      default: false,
    },
    dateCreation: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
