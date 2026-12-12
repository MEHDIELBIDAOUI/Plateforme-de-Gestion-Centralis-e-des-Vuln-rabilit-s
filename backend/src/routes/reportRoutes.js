const express = require('express');
const router = express.Router();
const { getReportData, generateReport } = require('../controllers/reportController');
const { protect, requireRoles } = require('../middlewares/auth');

router.get('/', protect, requireRoles('Administrateur', 'Analyste Sécurité'), getReportData);
router.post('/generate', protect, requireRoles('Administrateur', 'Analyste Sécurité'), generateReport);

module.exports = router;
