const prisma = require('../config/database');

const list = async () => prisma.inventory.findMany({ include: { product: true, logs: true } });

const update = async (id, { body }) => {
  const { quantity, lowStockThreshold } = body;
  const updated = await prisma.inventory.update({
    where: { id },
    data: {
      quantity: quantity !== undefined ? Number(quantity) : undefined,
      lowStockThreshold: lowStockThreshold !== undefined ? Number(lowStockThreshold) : undefined,
      logs: quantity !== undefined ? { create: { change: Number(quantity), type: 'ADJUST', note: 'Admin update' } } : undefined,
    },
    include: { product: true, logs: true },
  });
  return updated;
};

const decrement = async (productId, qty) => {
  return prisma.inventory.update({
    where: { productId },
    data: {
      quantity: { decrement: qty },
      logs: { create: { change: -qty, type: 'DECREMENT', note: 'Order placed' } },
    },
  });
};

const restock = async (productId, qty) => {
  return prisma.inventory.update({
    where: { productId },
    data: {
      quantity: { increment: qty },
      logs: { create: { change: qty, type: 'RESTOCK', note: 'Order cancelled' } },
    },
  });
};

module.exports = { list, update, decrement, restock };
