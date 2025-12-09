const express = require('express');
const validate = require('../middlewares/validate');
const { authenticate } = require('../middlewares/auth');
const inventoryController = require('../controllers/inventory.controller');
const { inventoryUpdateSchema } = require('../validators/inventory.validator');

const router = express.Router();

router.get('/', authenticate(['ADMIN']), inventoryController.list);
router.put('/:id', authenticate(['ADMIN']), validate(inventoryUpdateSchema), inventoryController.update);

module.exports = router;
