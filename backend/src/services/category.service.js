const slugify = require('slugify');
const prisma = require('../config/database');

const list = async () => prisma.category.findMany({ orderBy: { name: 'asc' } });

const create = async ({ body }) => {
  const slug = slugify(body.name, { lower: true, strict: true });
  return prisma.category.create({ data: { name: body.name, slug } });
};

const update = async (id, { body }) => {
  const slug = slugify(body.name, { lower: true, strict: true });
  return prisma.category.update({ where: { id }, data: { name: body.name, slug } });
};

const remove = async (id) => prisma.category.delete({ where: { id } });

module.exports = { list, create, update, remove };
