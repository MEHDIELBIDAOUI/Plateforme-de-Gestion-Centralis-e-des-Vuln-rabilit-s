const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { logAudit } = require('../middlewares/logger');

// Génération de jeton JWT
const generateToken = (id) => {  const secret = process.env.JWT_SECRET;  if (!secret) throw new Error('JWT_SECRET manquant');
  return jwt.sign({ id }, secret, {
    expiresIn: '7d',
  });
};

// @desc    Connexion utilisateur
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const { email, motDePasse } = req.body;

    if (!email || !motDePasse) {
      return res.status(400).json({ message: 'Veuillez fournir un email et un mot de passe.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+motDePasse');

    if (user && (await user.comparerMotDePasse(motDePasse))) {
      // Nettoyer le mot de passe dans l'objet retourné
      const userWithoutPwd = await User.findById(user._id);

      await logAudit({
        user: userWithoutPwd,
        typeEntite: 'User',
        entiteId: user._id,
        entiteNom: `${user.prenom} ${user.nom}`,
        action: 'Modification',
        champModifie: 'Connexion (Session Active)',
        ancienneValeur: 'Hors-ligne',
        nouvelleValeur: 'Connecté',
      });

      res.status(200).json({
        success: true,
        token: generateToken(user._id),
        user: userWithoutPwd,
      });
    } else {
      res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la connexion', error: error.message });
  }
};

// @desc    Déconnexion
// @route   POST /api/auth/logout
// @access  Protected
const logout = async (req, res) => {
  // Le retrait du jeton JWT se fait par le client (suppression du localStorage)
  res.status(200).json({ success: true, message: 'Déconnexion effectuée avec succès.' });
};

// @desc    Obtenir le profil connecté
// @route   GET /api/auth/profile
// @access  Protected
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.status(200).json({ success: true, user });
  } catch (error) {
    res.status(500).json({ message: 'Erreur récupération profil', error: error.message });
  }
};

// @desc    Mettre à jour le profil (nom, prénom, telephone)
// @route   PUT /api/auth/profile
// @access  Protected
const updateProfile = async (req, res) => {
  try {
    const { nom, prenom, telephone, departement } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) return res.status(404).json({ message: 'Utilisateur non trouvé.' });

    const oldValues = `Nom: ${user.nom}, Prénom: ${user.prenom}, Tél: ${user.telephone || 'Vide'}`;

    user.nom = nom || user.nom;
    user.prenom = prenom || user.prenom;
    user.telephone = telephone !== undefined ? telephone : user.telephone;
    user.departement = departement || user.departement;

    await user.save();

    await logAudit({
      user,
      typeEntite: 'User',
      entiteId: user._id,
      entiteNom: `${user.prenom} ${user.nom}`,
      action: 'Modification',
      champModifie: 'Profil personnel',
      ancienneValeur: oldValues,
      nouvelleValeur: `Nom: ${user.nom}, Prénom: ${user.prenom}, Tél: ${user.telephone || 'Vide'}`,
    });

    res.status(200).json({ success: true, user });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la mise à jour du profil', error: error.message });
  }
};

// @desc    Changement du mot de passe
// @route   PUT /api/auth/change-password
// @access  Protected
const changePassword = async (req, res) => {
  try {
    const { ancienMotDePasse, nouveauMotDePasse } = req.body;

    if (!ancienMotDePasse || !nouveauMotDePasse) {
      return res.status(400).json({ message: 'Veuillez renseigner les champs ancien et nouveau mot de passe.' });
    }

    if (nouveauMotDePasse.length < 6) {
      return res.status(400).json({ message: 'Le nouveau mot de passe doit contenir au moins 6 caractères.' });
    }

    const user = await User.findById(req.user._id).select('+motDePasse');

    if (!(await user.comparerMotDePasse(ancienMotDePasse))) {
      return res.status(400).json({ message: "L'ancien mot de passe est incorrect." });
    }

    user.motDePasse = nouveauMotDePasse;
    await user.save();

    await logAudit({
      user: req.user,
      typeEntite: 'User',
      entiteId: user._id,
      entiteNom: `${user.prenom} ${user.nom}`,
      action: 'Modification',
      champModifie: 'Mot de passe',
      ancienneValeur: '***Ancien Hash***',
      nouvelleValeur: '***Nouveau Hash***',
    });

    res.status(200).json({ success: true, message: 'Mot de passe modifié avec succès !' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors du changement de mot de passe', error: error.message });
  }
};

module.exports = { login, logout, getProfile, updateProfile, changePassword };
