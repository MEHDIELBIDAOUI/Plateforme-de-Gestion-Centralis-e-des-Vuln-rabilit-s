const History = require('../models/History');
const Notification = require('../models/Notification');

// Fonction utilitaire pour enregistrer les actions dans l'historique (Module 5)
const logAudit = async ({ user, typeEntite, entiteId, entiteNom, action, champModifie = 'Multiples', ancienneValeur = 'N/A', nouvelleValeur = 'N/A' }) => {
  try {
    await History.create({
      auteur: user ? user._id : null,
      auteurNom: user ? `${user.prenom} ${user.nom}` : 'Système',
      auteurRole: user ? user.role : 'System',
      typeEntite,
      entiteId,
      entiteNom,
      action,
      champModifie,
      ancienneValeur,
      nouvelleValeur,
    });
  } catch (error) {
    console.error('Erreur lors de la création du log d\'audit :', error.message);
  }
};

// Fonction utilitaire pour générer des notifications SOC (Module 9)
const createNotification = async ({ titre, message, type = 'Info', destinataireRole = 'Tous', destinataireUser = null, entiteLieeId = null }) => {
  try {
    await Notification.create({
      titre,
      message,
      type,
      destinataireRole,
      destinataireUser,
      entiteLieeId,
    });
  } catch (error) {
    console.error('Erreur lors de la création de la notification :', error.message);
  }
};

module.exports = { logAudit, createNotification };
