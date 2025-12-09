const express = require('express');
const paymentController = require('../controllers/payment.controller');

const router = express.Router();

router.post('/paymob/session/:orderId', paymentController.createPaymobSession);
router.post('/paymob/hook', paymentController.paymobWebhook);

module.exports = router;
