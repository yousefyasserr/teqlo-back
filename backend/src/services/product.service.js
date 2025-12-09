const slugify = require('slugify');
const streamifier = require('streamifier');
const prisma = require('../config/database');
const cloudinary = require('../config/cloudinary');

const uploadImages = async (files) => {
  const uploads = files.map((file) => new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder: 'products' }, (err, result) => {
      if (err) return reject(err);
      return resolve({ url: result.secure_url, alt: file.originalname });
    });
    streamifier.createReadStream(file.buffer).pipe(stream);
  }));
  return Promise.all(uploads);
};

const list = async (query) => {
  const page = Number(query._page || query.page || 1);
  const perPage = Number(query._limit || query.limit || 10);
  const skip = (page - 1) * perPage;
  const where = {};
  if (query.categoryId) where.categoryId = query.categoryId;
  const [data, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip,
      take: perPage,
      include: { images: true, category: true, inventory: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.product.count({ where }),
  ]);
  return { data, total };
};

const getById = async (id) => {
  const product = await prisma.product.findUnique({
    where: { id },
    include: { images: true, category: true, inventory: true },
  });
  if (!product) {
    const err = new Error('Product not found');
    err.status = 404;
    throw err;
  }
  return product;
};

const create = async (body, files) => {
  const { name, description, price, currency = 'EGP', categoryId, quantity = 0, lowStockThreshold = 5 } = body;
  const slug = slugify(name, { lower: true, strict: true });
  const images = files?.length ? await uploadImages(files) : [];

  const product = await prisma.product.create({
    data: {
      name,
      slug,
      description,
      price: parseFloat(price),
      currency,
      categoryId: categoryId || null,
      images: { create: images },
      inventory: { create: { quantity: Number(quantity), lowStockThreshold: Number(lowStockThreshold) } },
    },
    include: { images: true, inventory: true },
  });
  return product;
};

const update = async (id, body, files) => {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    const err = new Error('Product not found');
    err.status = 404;
    throw err;
  }
  const data = { ...body };
  if (body.name) data.slug = slugify(body.name, { lower: true, strict: true });
  if (body.price) data.price = parseFloat(body.price);
  if (files?.length) {
    const uploads = await uploadImages(files);
    data.images = { create: uploads };
  }

  const updated = await prisma.product.update({
    where: { id },
    data,
    include: { images: true, inventory: true },
  });
  return updated;
};

const remove = async (id) => {
  await prisma.product.delete({ where: { id } });
};

module.exports = { list, getById, create, update, remove };
