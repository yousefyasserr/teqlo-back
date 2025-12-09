const express = require('express');
const validate = require('../middlewares/validate');
const authController = require('../controllers/auth.controller');
const { signupSchema, loginSchema } = require('../validators/auth.validator');

const router = express.Router();

router.post('/signup', validate(signupSchema), authController.signup);
router.post('/login', validate(loginSchema), authController.login);

module.exports = router;
