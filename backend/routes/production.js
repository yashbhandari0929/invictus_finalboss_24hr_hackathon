const express = require('express');
const router = express.Router();
const productionController = require('../controllers/productionController');
const authenticateToken = require('../middleware/auth');

router.post('/record', authenticateToken, productionController.recordProduction);
router.get('/history', authenticateToken, productionController.getConsumptionHistory);

module.exports = router;