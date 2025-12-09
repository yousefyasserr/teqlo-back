const productService = require('../services/product.service');
const { success } = require('../utils/response');

const list = async (req, res, next) => {
  try {
    const { data, total } = await productService.list(req.validated.query);
    res.setHeader('X-Total-Count', total);
    return success(res, data);
  } catch (err) {
    return next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const product = await productService.getById(req.params.id);
    return success(res, product);
  } catch (err) {
    return next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const product = await productService.create(req.validated.body, req.files || []);
    return success(res, product, 'Created', 201);
  } catch (err) {
    return next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const product = await productService.update(req.params.id, req.validated.body, req.files || []);
    return success(res, product, 'Updated');
  } catch (err) {
    return next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await productService.remove(req.params.id);
    return success(res, {}, 'Deleted');
  } catch (err) {
    return next(err);
  }
};

module.exports = { list, getById, create, update, remove };
