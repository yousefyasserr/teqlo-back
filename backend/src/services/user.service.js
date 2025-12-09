const prisma = require('../config/database');

const list = async (query) => {
  const page = Number(query._page || query.page || 1);
  const perPage = Number(query._limit || query.limit || 10);
  const skip = (page - 1) * perPage;
  const [data, total] = await Promise.all([
    prisma.user.findMany({ skip, take: perPage, orderBy: { createdAt: 'desc' } }),
    prisma.user.count(),
  ]);
  return { data: data.map(u => ({ id: u.id, email: u.email, name: u.name, role: u.role })), total };
};

const getById = async (id) => {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    const err = new Error('User not found');
    err.status = 404;
    throw err;
  }
  return { id: user.id, email: user.email, name: user.name, role: user.role };
};

module.exports = { list, getById };
