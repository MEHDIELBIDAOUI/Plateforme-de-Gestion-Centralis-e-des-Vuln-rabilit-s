const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, 'Le nom est requis'],
      trim: true,
    },
    prenom: {
      type: String,
      required: [true, 'Le prénom est requis'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "L'email est requis"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/\S+@\S+\.\S+/, "L'adresse email est invalide"],
    },
    motDePasse: {
      type: String,
      required: [true, 'Le mot de passe est requis'],
      minlength: [6, 'Le mot de passe doit comporter au moins 6 caractères'],
      select: false, // Ne pas renvoyer le mot de passe par défaut dans les requêtes
    },
    telephone: {
      type: String,
      default: '',
      trim: true,
    },
    departement: {
      type: String,
      required: [true, 'Le département est requis (ex: IT, Sécurité, Finance)'],
      trim: true,
    },
    role: {
      type: String,
      enum: {
        values: ['Administrateur', 'Analyste Sécurité', 'Technicien'],
        message: 'Rôle invalide. Doit être Administrateur, Analyste Sécurité ou Technicien.',
      },
      default: 'Technicien',
      required: true,
    },
    avatar: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Hachage du mot de passe avant enregistrement
userSchema.pre('save', async function (next) {
  if (!this.isModified('motDePasse')) {
    return next();
  }
  try {
    const salt = await bcrypt.genSalt(10);
    this.motDePasse = await bcrypt.hash(this.motDePasse, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Méthode de comparaison de mot de passe pour le login
userSchema.methods.comparerMotDePasse = async function (motDePasseSaisi) {
  return await bcrypt.compare(motDePasseSaisi, this.motDePasse);
};

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
