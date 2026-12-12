const express = require('express');
const router = express.Router();
const {
  creerScan,
  listerScans,
  obtenirScan,
  annulerScan,
  supprimerScan,
  importerScan,
  obtenirVulnerabilitesScan,
} = require('../controllers/scanController');
const { protect, requireRoles } = require('../middlewares/auth');

router.use(protect);

router.route('/')
  .get(listerScans)
  .post(requireRoles('Administrateur', 'Analyste Sécurité'), creerScan);

router.post('/import', requireRoles('Administrateur', 'Analyste Sécurité'), importerScan);

router.get('/:id/vulnerabilities', obtenirVulnerabilitesScan);

router.route('/:id')
  .get(obtenirScan)
  .delete(requireRoles('Administrateur', 'Analyste Sécurité'), supprimerScan);

router.put('/:id/cancel', requireRoles('Administrateur', 'Analyste Sécurité'), annulerScan);

module.exports = router;
