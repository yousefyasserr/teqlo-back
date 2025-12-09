const paymentService = require('../services/payment.service');
const { success } = require('../utils/response');

const createPaymobSession = async (req, res, next) => {
  try {
    const data = await paymentService.createPaymobSession(req.params.orderId);
    return success(res, data, 'Payment session created');
  } catch (err) {
    return next(err);
  }
};

const paymobWebhook = async (req, res, next) => {
  try {
    await paymentService.handlePaymobWebhook(req.body, req.headers['hmac']);
    return success(res, {}, 'Webhook processed');
  } catch (err) {
    return next(err);
  }
};

module.exports = { createPaymobSession, paymobWebhook };
