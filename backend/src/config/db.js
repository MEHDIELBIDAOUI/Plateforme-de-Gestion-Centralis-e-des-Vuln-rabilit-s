const mongoose = require('mongoose');

let cachedPromise = global.__mongooseConnectionPromise || null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (cachedPromise) return cachedPromise;

  cachedPromise = (async () => {
    if (process.env.NODE_ENV === 'production' && !process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI manquant en production');
    }
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/vulnerability_platform';
    try {
      console.log('Tentative de connexion à MongoDB...');
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
      console.log('Connecté à MongoDB !');
    } catch (error) {
      console.warn('Impossible de joindre MongoDB (' + error.name + ').');
      if (process.env.NODE_ENV !== 'production' && process.env.USE_IN_MEMORY_DB_FALLBACK === 'true') {
        const { MongoMemoryServer } = require('mongodb-memory-server');
        const mongoMemoryServer = await MongoMemoryServer.create();
        await mongoose.connect(mongoMemoryServer.getUri());
        console.log('Connecté à MongoDB In-Memory (développement uniquement).');
      } else {
        throw error;
      }
    }
    try {
      const User = require('../models/User');
      const userCount = await User.countDocuments();
      if (userCount === 0 && process.env.SEED_ADMIN_EMAIL && process.env.SEED_ADMIN_PASSWORD) {
        await User.create({
          nom: 'Admin',
          prenom: 'Mehdi',
          email: process.env.SEED_ADMIN_EMAIL,
          motDePasse: process.env.SEED_ADMIN_PASSWORD,
          role: 'Administrateur',
          departement: 'Direction Cybersécurité',
        });
        console.log('Compte administrateur initial créé.');
      }
    } catch (seedErr) {
      console.log('Initialisation admin non exécutée (' + seedErr.name + ')');
    }
    return mongoose.connection;
  })();

  global.__mongooseConnectionPromise = cachedPromise;
  try {
    return await cachedPromise;
  } catch (error) {
    cachedPromise = null;
    global.__mongooseConnectionPromise = null;
    throw error;
  }
};

const closeDB = async () => {
  await mongoose.disconnect();
  cachedPromise = null;
  global.__mongooseConnectionPromise = null;
};

module.exports = { connectDB, closeDB };
