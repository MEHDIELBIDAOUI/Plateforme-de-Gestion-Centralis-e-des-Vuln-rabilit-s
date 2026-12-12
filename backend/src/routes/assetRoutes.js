const express = require('express');
const router = express.Router();
const { getAssets, getAssetById, createAsset, updateAsset, deleteAsset } = require('../controllers/assetController');
const { protect, requireRoles } = require('../middlewares/auth');

router.route('/')
  .get(protect, getAssets)
  .post(protect, requireRoles('Administrateur', 'Analyste Sécurité'), createAsset);

router.route('/:id')
  .get(protect, getAssetById)
  .put(protect, requireRoles('Administrateur', 'Analyste Sécurité'), updateAsset)
  .delete(protect, requireRoles('Administrateur', 'Analyste Sécurité'), deleteAsset);

module.exports = router;
