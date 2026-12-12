const express = require('express');
const router = express.Router();
const { getSettings, updateSettings } = require('../controllers/settingController');
const { protect, requireRoles } = require('../middlewares/auth');

router.route('/')
  .get(protect, getSettings)
  .put(protect, requireRoles('Administrateur'), updateSettings);

module.exports = router;
