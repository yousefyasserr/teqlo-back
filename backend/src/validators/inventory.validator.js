const { z } = require('zod');

const inventoryUpdateSchema = z.object({
  body: z.object({
    quantity: z.number().int().optional(),
    lowStockThreshold: z.number().int().optional(),
  }),
});

module.exports = { inventoryUpdateSchema };
