const express = require('express');
const router = express.Router();
const { getHistories, getHistoryByEntity } = require('../controllers/historyController');
const { protect } = require('../middlewares/auth');

router.get('/', protect, getHistories);
router.get('/entity/:id', protect, getHistoryByEntity);

module.exports = router;
