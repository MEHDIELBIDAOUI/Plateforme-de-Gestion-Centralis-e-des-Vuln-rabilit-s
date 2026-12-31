const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const { connectDB } = require('./src/config/db');

dotenv.config();

const app = express();

// Middlewares
const allowedOrigins = (process.env.CORS_ORIGIN || '').split(',').map((origin) => origin.trim()).filter(Boolean); app.use(cors({ origin: (origin, callback) => { if (!origin || process.env.NODE_ENV !== 'production' || allowedOrigins.includes(origin)) return callback(null, true); return callback(new Error('CORS origin not allowed')); } }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Connexion à la Base de Données MongoDB (avec fallback In-Memory auto-actif)
app.use(async (req, res, next) => { try { await connectDB(); next(); } catch (error) { console.error('Erreur connexion MongoDB:', error.name); res.status(503).json({ success: false, message: 'Base de données indisponible.' }); } });

// Définition des routes de l'API RESTful (10 modules)
app.post('/api/admin/seed-demo', async (req, res) => { if (!process.env.SEED_TOKEN || req.headers['x-seed-token'] !== process.env.SEED_TOKEN) { return res.status(403).json({ success: false, message: 'Accès refusé.' }); } try { const { seedDemoData } = require('./src/seed/demoSeed'); const result = await seedDemoData(); return res.json({ success: true, ...result }); } catch (error) { console.error('Erreur seed démo:', error.name); return res.status(500).json({ success: false, message: 'Échec du seed.' }); } }); app.use('/api/auth', require('./src/routes/authRoutes'));
app.post('/api/admin/reset-demo-passwords', async (req, res) => { if (!process.env.SEED_TOKEN || req.headers['x-seed-token'] !== process.env.SEED_TOKEN) { return res.status(403).json({ success: false, message: 'Accès refusé.' }); } try { const User = require('./src/models/User'); const map = [['sara.benali@vuln-platform.local', process.env.DEMO_PASSWORD_SARA], ['youssef.elamrani@vuln-platform.local', process.env.DEMO_PASSWORD_YOUSSEF], ['karim.rami@vuln-platform.local', process.env.DEMO_PASSWORD_KARIM], ['lina.haddad@vuln-platform.local', process.env.DEMO_PASSWORD_LINA]]; const updated = []; for (const [email, password] of map) { if (!password) continue; const user = await User.findOne({ email }); if (!user) continue; user.motDePasse = password; await user.save(); updated.push(email); } return res.json({ success: true, updated }); } catch (error) { console.error('Erreur reset démo:', error.name); return res.status(500).json({ success: false, message: 'Échec du reset.' }); } }); app.use('/api/users', require('./src/routes/userRoutes'));
app.use('/api/assets', require('./src/routes/assetRoutes'));
app.use('/api/vulnerabilities', require('./src/routes/vulnerabilityRoutes'));
app.use('/api/histories', require('./src/routes/historyRoutes'));
app.use('/api/dashboard', require('./src/routes/dashboardRoutes'));
app.use('/api/reports', require('./src/routes/reportRoutes'));
app.use('/api/notifications', require('./src/routes/notificationRoutes'));
app.use('/api/settings', require('./src/routes/settingRoutes'));
app.use('/api/scans', require('./src/routes/scanRoutes'));

// Route de bienvenue / statut de l'API
app.get('/', (req, res) => {
  res.json({
    status: 'Operational',
    service: 'SOC Vulnerability Management Central Platform API',
    version: '1.0.0',
    timestamp: new Date(),
  });
});

// Gestion globale des erreurs (404 et 500)
app.use((req, res, next) => {
  res.status(404).json({ success: false, message: `Route introuvable - ${req.originalUrl}` });
});

app.use((err, req, res, next) => {
  console.error('Erreur Serveur :', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Erreur interne du serveur',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
});

const PORT = process.env.PORT || 5000;

if (!process.env.VERCEL) { app.listen(PORT, () => {
  console.log(`🚀 Serveur API SOC démarré et fonctionnel sur le port ${PORT} !`);
});

} module.exports = app;
