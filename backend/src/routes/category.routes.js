const express = require('express');
const validate = require('../middlewares/validate');
const { authenticate } = require('../middlewares/auth');
const categoryController = require('../controllers/category.controller');
const { categorySchema } = require('../validators/category.validator');

const router = express.Router();

router.get('/', categoryController.list);
router.post('/', authenticate(['ADMIN']), validate(categorySchema), categoryController.create);
router.put('/:id', authenticate(['ADMIN']), validate(categorySchema), categoryController.update);
router.delete('/:id', authenticate(['ADMIN']), categoryController.remove);

module.exports = router;
