const { z } = require('zod');

const itemSchema = z.object({ productId: z.string(), quantity: z.number().int().positive() });

const createOrderSchema = z.object({
  body: z.object({
    items: z.array(itemSchema).min(1),
    addressId: z.string().optional(),
    currency: z.string().optional(),
  }),
});

const updateStatusSchema = z.object({
  body: z.object({
    status: z.enum(['PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'RETURNED']),
  }),
});

module.exports = { createOrderSchema, updateStatusSchema };
