const express = require('express');
const validate = require('../middlewares/validate');
const { authenticate } = require('../middlewares/auth');
const orderController = require('../controllers/order.controller');
const { createOrderSchema, updateStatusSchema } = require('../validators/order.validator');

const router = express.Router();

router.get('/', authenticate(['ADMIN']), orderController.list);
router.get('/:id', authenticate(['ADMIN']), orderController.getById);
router.post('/', authenticate(['USER', 'ADMIN']), validate(createOrderSchema), orderController.create);
router.put('/:id/status', authenticate(['ADMIN']), validate(updateStatusSchema), orderController.updateStatus);

module.exports = router;
