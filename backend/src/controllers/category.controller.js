const categoryService = require('../services/category.service');
const { success } = require('../utils/response');

const list = async (req, res, next) => {
  try {
    const data = await categoryService.list();
    return success(res, data);
  } catch (err) {
    return next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const category = await categoryService.create(req.validated.body);
    return success(res, category, 'Created', 201);
  } catch (err) {
    return next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const category = await categoryService.update(req.params.id, req.validated.body);
    return success(res, category, 'Updated');
  } catch (err) {
    return next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await categoryService.remove(req.params.id);
    return success(res, {}, 'Deleted');
  } catch (err) {
    return next(err);
  }
};

module.exports = { list, create, update, remove };
