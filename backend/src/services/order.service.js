const prisma = require('../config/database');
const inventoryService = require('./inventory.service');

const list = async (query) => {
  const page = Number(query._page || query.page || 1);
  const perPage = Number(query._limit || query.limit || 10);
  const skip = (page - 1) * perPage;
  const [data, total] = await Promise.all([
    prisma.order.findMany({
      skip,
      take: perPage,
      include: { items: true, user: true, payment: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.order.count(),
  ]);
  return { data, total };
};

const getById = async (id) => {
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: { include: { product: true } }, payment: true, user: true },
  });
  if (!order) {
    const err = new Error('Order not found');
    err.status = 404;
    throw err;
  }
  return order;
};

const create = async (user, { body }) => {
  const { items, addressId, currency = 'EGP' } = body;
  if (!items || !Array.isArray(items) || !items.length) {
    const err = new Error('No order items');
    err.status = 400;
    throw err;
  }
  const productIds = items.map((i) => i.productId);
  const products = await prisma.product.findMany({ where: { id: { in: productIds } }, include: { inventory: true } });
  const productMap = new Map(products.map((p) => [p.id, p]));
  let total = 0;
  for (const item of items) {
    const p = productMap.get(item.productId);
    if (!p) throw Object.assign(new Error('Product not found'), { status: 404 });
    if (!p.inventory || p.inventory.quantity < item.quantity) {
      throw Object.assign(new Error('Insufficient stock'), { status: 400 });
    }
    total += Number(p.price) * item.quantity;
  }

  const order = await prisma.$transaction(async (tx) => {
    for (const item of items) {
      await tx.inventory.update({
        where: { productId: item.productId },
        data: {
          quantity: { decrement: item.quantity },
          logs: { create: { change: -item.quantity, type: 'DECREMENT', note: 'Order placed' } },
        },
      });
    }

    const created = await tx.order.create({
      data: {
        userId: user?.id || null,
        status: 'PENDING',
        total,
        currency,
        addressId: addressId || null,
        items: {
          create: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            price: Number(productMap.get(i.productId).price),
          })),
        },
        payment: { create: { amount: total, currency } },
      },
      include: { items: true, payment: true },
    });
    return created;
  });
  return order;
};

const updateStatus = async (id, status) => {
  const order = await prisma.order.update({ where: { id }, data: { status }, include: { items: true } });
  // Restock if returned
  if (status === 'RETURNED') {
    for (const item of order.items) {
      await inventoryService.restock(item.productId, item.quantity);
    }
  }
  return order;
};

module.exports = { list, getById, create, updateStatus };
