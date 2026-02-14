const express = require('express');
const router = express.Router();
const pcbController = require('../controllers/pcbController');
const authenticateToken = require('../middleware/auth');

router.get('/', authenticateToken, pcbController.getAllPCBs);
router.get('/:id', authenticateToken, pcbController.getPCBById);
router.post('/', authenticateToken, pcbController.createPCB);
router.put('/:id', authenticateToken, pcbController.updatePCB);
router.delete('/:id', authenticateToken, pcbController.deletePCB);

module.exports = router;