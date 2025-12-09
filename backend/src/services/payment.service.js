const crypto = require('crypto');
const prisma = require('../config/database');
const paymobClient = require('../config/paymob');

const createPaymobSession = async (orderId) => {
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { payment: true } });
  if (!order) throw Object.assign(new Error('Order not found'), { status: 404 });

  // Authenticate with Paymob
  const auth = await paymobClient.post('/auth/tokens', { api_key: process.env.PAYMOB_API_KEY });
  const token = auth.data.token;

  // Create Paymob order
  const paymobOrder = await paymobClient.post('/ecommerce/orders', {
    auth_token: token,
    delivery_needed: false,
    amount_cents: Math.round(Number(order.total) * 100),
    currency: order.currency || 'EGP',
    merchant_order_id: orderId,
    items: [],
  });

  // Payment key
  const paymentKey = await paymobClient.post('/acceptance/payment_keys', {
    auth_token: token,
    amount_cents: Math.round(Number(order.total) * 100),
    currency: order.currency || 'EGP',
    order_id: paymobOrder.data.id,
    billing_data: {
      apartment: 'NA', email: 'customer@example.com', floor: 'NA', first_name: 'Customer',
      street: 'NA', building: 'NA', phone_number: '+201000000000', shipping_method: 'NA',
      city: 'NA', country: 'EG', last_name: 'Teqlo', state: 'NA'
    },
    integration_id: Number(process.env.PAYMOB_INTEGRATION_ID),
  });

  await prisma.payment.update({ where: { orderId }, data: { providerRef: String(paymobOrder.data.id), status: 'PENDING' } });

  return {
    iframeUrl: `https://accept.paymob.com/api/acceptance/iframes/${process.env.PAYMOB_IFRAME_ID || ''}?payment_token=${paymentKey.data.token}`,
    paymentToken: paymentKey.data.token,
    paymobOrderId: paymobOrder.data.id,
  };
};

const verifyHmac = (raw, hmac) => {
  const secret = process.env.PAYMOB_HMAC;
  const sorted = Object.keys(raw).sort().reduce((acc, key) => acc + raw[key], '');
  const hash = crypto.createHmac('sha512', secret).update(sorted).digest('hex');
  return hash === hmac;
};

const handlePaymobWebhook = async (payload, hmac) => {
  if (!verifyHmac(payload, hmac)) {
    const err = new Error('Invalid HMAC');
    err.status = 401;
    throw err;
  }
  const isSuccess = payload.obj?.success;
  const orderId = String(payload.obj?.order?.merchant_order_id || payload.obj?.order?.id);
  const payStatus = isSuccess ? 'PAID' : 'FAILED';
  const status = isSuccess ? 'PAID' : 'PENDING';

  const payment = await prisma.payment.update({
    where: { orderId: payload.obj.merchant_order_id || payload.obj.order?.merchant_order_id },
    data: { status: payStatus, rawPayload: payload, providerRef: orderId },
  });

  await prisma.order.update({ where: { id: payment.orderId }, data: { status } });
};

module.exports = { createPaymobSession, handlePaymobWebhook };
