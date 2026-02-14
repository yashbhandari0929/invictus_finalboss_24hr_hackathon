const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const authenticateToken = require('../middleware/auth');

router.get('/dashboard', authenticateToken, analyticsController.getDashboardStats);
router.get('/top-consumed', authenticateToken, analyticsController.getTopConsumedComponents);
router.get('/low-stock', authenticateToken, analyticsController.getLowStockComponents);
router.get('/component-consumption', authenticateToken, analyticsController.getComponentConsumption);
router.get('/procurement-triggers', authenticateToken, analyticsController.getProcurementTriggers);

module.exports = router;