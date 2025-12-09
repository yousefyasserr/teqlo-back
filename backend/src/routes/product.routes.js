const express = require('express');
const multer = require('multer');
const validate = require('../middlewares/validate');
const { authenticate } = require('../middlewares/auth');
const productController = require('../controllers/product.controller');
const { createProductSchema, updateProductSchema, querySchema } = require('../validators/product.validator');

const upload = multer({ storage: multer.memoryStorage() });
const router = express.Router();

router.get('/', validate(querySchema), productController.list);
router.get('/:id', productController.getById);

router.post(
  '/',
  authenticate(['ADMIN']),
  upload.array('images'),
  validate(createProductSchema),
  productController.create
);

router.put(
  '/:id',
  authenticate(['ADMIN']),
  upload.array('images'),
  validate(updateProductSchema),
  productController.update
);

router.delete('/:id', authenticate(['ADMIN']), productController.remove);

module.exports = router;
