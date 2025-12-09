const { z } = require('zod');

const base = {
  name: z.string().min(2),
  description: z.string().optional(),
  price: z.string().or(z.number()),
  currency: z.string().optional(),
  categoryId: z.string().optional(),
  quantity: z.string().or(z.number()).optional(),
  lowStockThreshold: z.string().or(z.number()).optional(),
};

const createProductSchema = z.object({ body: z.object(base) });
const updateProductSchema = z.object({ body: z.object({ ...base }).partial() });

const querySchema = z.object({
  query: z.object({
    _page: z.string().optional(),
    _limit: z.string().optional(),
    page: z.string().optional(),
    limit: z.string().optional(),
    categoryId: z.string().optional(),
  }),
});

module.exports = { createProductSchema, updateProductSchema, querySchema };
