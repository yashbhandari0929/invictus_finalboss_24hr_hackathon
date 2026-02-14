const express = require('express');
const router = express.Router();
const componentController = require('../controllers/componentController');
const authenticateToken = require('../middleware/auth');

router.get('/', authenticateToken, componentController.getAllComponents);
router.get('/:id', authenticateToken, componentController.getComponentById);
router.post('/', authenticateToken, componentController.createComponent);
router.put('/:id', authenticateToken, componentController.updateComponent);
router.delete('/:id', authenticateToken, componentController.deleteComponent);

module.exports = router;