const express = require('express');
const { authenticate } = require('../middlewares/auth');
const userController = require('../controllers/user.controller');

const router = express.Router();

router.get('/', authenticate(['ADMIN']), userController.list);
router.get('/:id', authenticate(['ADMIN']), userController.getById);

module.exports = router;
