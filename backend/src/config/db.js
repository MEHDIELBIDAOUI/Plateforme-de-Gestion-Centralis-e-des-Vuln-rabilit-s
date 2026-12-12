const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoMemoryServer = null;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/vulnerability_platform';
  
  try {
    console.log(`📡 Tentative de connexion à MongoDB local (${uri})...`);
    // On essaie de se connecter à MongoDB local avec un timeout court (2.5 secondes)
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500,
    });
    console.log('✅ Connecté avec succès à MongoDB local !');
  } catch (error) {
    console.warn(`⚠️ Impossible de joindre MongoDB local (${error.message}).`);
    if (process.env.USE_IN_MEMORY_DB_FALLBACK === 'true' || true) {
      console.log('🔄 Activation du serveur MongoDB In-Memory (Fallback 100% autonome)...');
      try {
        mongoMemoryServer = await MongoMemoryServer.create();
        const memoryUri = mongoMemoryServer.getUri();
        await mongoose.connect(memoryUri);
        console.log('✅ Connecté avec succès à la base MongoDB In-Memory (Mode Démo Autonome) !');
        console.log('💡 Note : Un seed automatique ou manuel via "npm run seed" remplira cette base.');
      } catch (memErr) {
        console.error('❌ Erreur fatale lors de la création de la DB In-Memory :', memErr.message);
        process.exit(1);
      }
    } else {
      console.error('❌ Arrêt de l\'application : Aucune base de données disponible.');
      process.exit(1);
    }
  }

  // Vérifier si la base de données est vide après connexion, et déclencher un auto-seed le cas échéant
  try {
    const User = require('../models/User');
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('🌱 Base de données vierge détectée. Lancement de l\'auto-seeder initial...');
      const seeder = require('../seed/seeder');
      await seeder.seedDatabase();
    }
  } catch (seedCheckErr) {
    // Si le seeder n'est pas encore prêt ou importe des fichiers inexistants temporairement
    console.log('💡 Information : Seeder non exécuté immédiatement (' + seedCheckErr.message + ')');
  }
};

const closeDB = async () => {
  await mongoose.disconnect();
  if (mongoMemoryServer) {
    await mongoMemoryServer.stop();
  }
};

module.exports = { connectDB, closeDB };
