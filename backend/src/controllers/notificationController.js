const Notification = require('../models/Notification');

// @desc    Obtenir toutes les notifications pour l'utilisateur actuel et son rôle
// @route   GET /api/notifications
// @access  Private
const getNotifications = async (req, res) => {
  try {
    const user = req.user;
    // Notifications destinées à 'Tous', au rôle spécifique du compte ou directement au compte
    const filter = {
      $or: [
        { destinataireRole: 'Tous' },
        { destinataireRole: user.role },
        { destinataireUser: user._id },
      ],
    };

    const notifications = await Notification.find(filter)
      .sort({ dateCreation: -1 })
      .limit(50);

    const unreadCount = notifications.filter((n) => !n.lue).length;

    res.status(200).json({
      success: true,
      unreadCount,
      count: notifications.length,
      notifications,
    });
  } catch (error) {
    res.status(500).json({ message: 'Erreur de récupération des notifications', error: error.message });
  }
};

// @desc    Marquer une notification comme lue
// @route   PUT /api/notifications/:id/read
// @access  Private
const markAsRead = async (req, res) => {
  try {
    const notif = await Notification.findById(req.params.id);
    if (!notif) return res.status(404).json({ message: 'Notification introuvable' });

    notif.lue = true;
    await notif.save();

    res.status(200).json({ success: true, notification: notif });
  } catch (error) {
    res.status(500).json({ message: 'Erreur mise à jour notification', error: error.message });
  }
};

// @desc    Marquer toutes les notifications comme lues
// @route   PUT /api/notifications/read-all
// @access  Private
const markAllAsRead = async (req, res) => {
  try {
    const user = req.user;
    const filter = {
      $or: [
        { destinataireRole: 'Tous' },
        { destinataireRole: user.role },
        { destinataireUser: user._id },
      ],
      lue: false,
    };

    await Notification.updateMany(filter, { lue: true });

    res.status(200).json({ success: true, message: 'Toutes les notifications sont marquées comme lues.' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la mise à jour des alertes', error: error.message });
  }
};

module.exports = { getNotifications, markAsRead, markAllAsRead };
