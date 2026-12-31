const User = require('../models/User');
const { logAudit } = require('../middlewares/logger');

// @desc    Obtenir la liste de tous les utilisateurs
// @route   GET /api/users
// @access  Private (Admin / Analyste)
const getUsers = async (req, res) => {
  try {
    const { role, departement, search } = req.query;
    let filter = {};

    if (role && role !== 'Tous') filter.role = role;
    if (departement && departement !== 'Tous') filter.departement = departement;
    if (search) {
      filter.$or = [
        { nom: { $regex: search, $options: 'i' } },
        { prenom: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { departement: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, users });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la récupération des utilisateurs', error: error.message });
  }
};

// @desc    Obtenir un utilisateur par son ID
// @route   GET /api/users/:id
// @access  Private
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });
    res.status(200).json({ success: true, user });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

// @desc    Créer un nouvel utilisateur (Admin Only)
// @route   POST /api/users
// @access  Private/Admin
const createUser = async (req, res) => {
  try {
    const { nom, prenom, email, motDePasse, telephone, departement, role } = req.body;

    const exist = await User.findOne({ email: email ? email.toLowerCase() : '' });
    if (exist) {
      return res.status(400).json({ message: 'Cet email est déjà utilisé par un autre compte.' });
    }

    const user = await User.create({
      nom,
      prenom,
      email,
      motDePasse,
      telephone: telephone || '',
      departement,
      role: role || 'Technicien',
    });

    await logAudit({
      user: req.user,
      typeEntite: 'User',
      entiteId: user._id,
      entiteNom: `${user.prenom} ${user.nom}`,
      action: 'Création',
      champModifie: 'Nouveau compte',
      ancienneValeur: 'N/A',
      nouvelleValeur: `Email: ${user.email} - Rôle: ${user.role}`,
    });

    const userCreated = await User.findById(user._id);
    res.status(201).json({ success: true, user: userCreated });
  } catch (error) {
    res.status(500).json({ message: 'Erreur création utilisateur', error: error.message });
  }
};

// @desc    Mettre à jour un utilisateur (Admin Only)
// @route   PUT /api/users/:id
// @access  Private/Admin
const updateUser = async (req, res) => {
  try {
    const { nom, prenom, email, motDePasse, telephone, departement, role } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) return res.status(404).json({ message: 'Utilisateur non trouvé' });

    const oldValues = `${user.prenom} ${user.nom} (${user.role} - ${user.departement})`;

    user.nom = nom || user.nom;
    user.prenom = prenom || user.prenom;
    user.email = email || user.email;
    if (telephone !== undefined) user.telephone = telephone;
    user.departement = departement || user.departement;
    if (role) user.role = role;    if (motDePasse) {      if (motDePasse.length < 8) return res.status(400).json({ message: 'Le mot de passe doit comporter au moins 8 caractères.' });      user.motDePasse = motDePasse;    }

    await user.save();

    await logAudit({
      user: req.user,
      typeEntite: 'User',
      entiteId: user._id,
      entiteNom: `${user.prenom} ${user.nom}`,
      action: 'Modification',
      champModifie: 'Données administratives de compte',
      ancienneValeur: oldValues,
      nouvelleValeur: `${user.prenom} ${user.nom} (${user.role} - ${user.departement})`,
    });

    res.status(200).json({ success: true, user });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la mise à jour de l\'utilisateur', error: error.message });
  }
};

// @desc    Supprimer un utilisateur
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });

    // Protéger son propre compte d'une suppression par accident
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Vous ne pouvez pas supprimer votre propre compte.' });
    }

    await User.findByIdAndDelete(req.params.id);

    await logAudit({
      user: req.user,
      typeEntite: 'User',
      entiteId: user._id,
      entiteNom: `${user.prenom} ${user.nom}`,
      action: 'Suppression',
      champModifie: 'Compte supprimé',
      ancienneValeur: `Email: ${user.email}, Rôle: ${user.role}`,
      nouvelleValeur: 'N/A',
    });

    res.status(200).json({ success: true, message: 'Utilisateur supprimé avec succès.' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur suppression', error: error.message });
  }
};

// @desc    Obtenir la liste simplifiée pour affectation (Analystes & Techniciens)
// @route   GET /api/users/assignees/list
// @access  Private
const getAssignees = async (req, res) => {
  try {
    const assignees = await User.find({ role: { $in: ['Analyste Sécurité', 'Technicien', 'Administrateur'] } })
      .select('_id nom prenom email role departement')
      .sort({ nom: 1 });
    res.status(200).json({ success: true, assignees });
  } catch (error) {
    res.status(500).json({ message: 'Erreur récupération des affectations possibles', error: error.message });
  }
};

module.exports = { getUsers, getUserById, createUser, updateUser, deleteUser, getAssignees };
