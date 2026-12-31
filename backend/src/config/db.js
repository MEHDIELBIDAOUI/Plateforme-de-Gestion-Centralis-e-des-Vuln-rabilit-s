const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoMemoryServer = null;

const connectDB = async () => {
  if (process.env.NODE_ENV === 'production' && !process.env.MONGODB_URI) {
    console.error('MONGODB_URI manquant en production');
    process.exit(1);
  }
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/vulnerability_platform';

  try {
    console.log('Tentative de connexion à MongoDB...');
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log('Connecté à MongoDB !');
  } catch (error) {
    console.warn(`Impossible de joindre MongoDB (${error.name}).`);
    if (process.env.NODE_ENV !== 'production' && process.env.USE_IN_MEMORY_DB_FALLBACK === 'true') {
      console.log('Activation du serveur MongoDB In-Memory (Fallback 100% autonome)...');
      try {
        mongoMemoryServer = await MongoMemoryServer.create();
        const memoryUri = mongoMemoryServer.getUri();
        await mongoose.connect(memoryUri);
        console.log('Connecté avec succès à la base MongoDB In-Memory (Mode Démo Autonome) !');
      } catch (memErr) {
        console.error('Erreur fatale lors de la création de la DB In-Memory :', memErr.name);
        process.exit(1);
      }
    } else {
      console.error("Arrêt de l'application : Aucune base de données disponible.");
      process.exit(1);
    }
  }

  try {
    const User = require('../models/User');
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      if (process.env.SEED_ADMIN_EMAIL && process.env.SEED_ADMIN_PASSWORD) {
        await User.create({
          nom: 'Admin',
          prenom: 'Mehdi',
          email: process.env.SEED_ADMIN_EMAIL,
          motDePasse: process.env.SEED_ADMIN_PASSWORD,
          role: 'Administrateur',
          departement: 'Direction Cybersécurité',
        });
        console.log('Compte administrateur initial créé.');
      } else {
        console.log('Aucun compte administrateur initial créé (SEED_ADMIN_EMAIL/SEED_ADMIN_PASSWORD absents).');
      }
    }
  } catch (seedCheckErr) {
    console.log('Information : création du compte administrateur initial non effectuée (' + seedCheckErr.name + ')');
  }
};

const closeDB = async () => {
  await mongoose.disconnect();
  if (mongoMemoryServer) {
    await mongoMemoryServer.stop();
  }
};

module.exports = { connectDB, closeDB };
