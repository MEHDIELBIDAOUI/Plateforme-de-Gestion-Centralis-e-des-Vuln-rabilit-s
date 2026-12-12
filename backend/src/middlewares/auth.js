const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Vérifier la présence et la validité du token JWT dans l'en-tête Authorization
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_soc_jwt_key_2026_antigravity_platform');

      req.user = await User.findById(decoded.id).select('-motDePasse');
      if (!req.user) {
        return res.status(401).json({ message: 'Utilisateur non trouvé ou compte supprimé.' });
      }

      return next();
    } catch (error) {
      console.error('Erreur de vérification JWT:', error.message);
      return res.status(401).json({ message: 'Non autorisé, jeton JWT invalide ou expiré.' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Non autorisé, aucun jeton fourni.' });
  }
};

// Contrôle d'accès basé sur les rôles (RBAC)
const requireRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Accès refusé : Le rôle "${req.user ? req.user.role : 'Inconnu'}" ne possède pas les permissions requises.`,
      });
    }
    next();
  };
};

module.exports = { protect, requireRoles };
