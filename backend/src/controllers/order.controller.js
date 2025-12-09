const orderService = require('../services/order.service');
const { success } = require('../utils/response');

const list = async (req, res, next) => {
  try {
    const { data, total } = await orderService.list(req.query);
    res.setHeader('X-Total-Count', total);
    return success(res, data);
  } catch (err) {
    return next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const order = await orderService.getById(req.params.id);
    return success(res, order);
  } catch (err) {
    return next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const order = await orderService.create(req.user, req.validated.body);
    return success(res, order, 'Order created', 201);
  } catch (err) {
    return next(err);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const order = await orderService.updateStatus(req.params.id, req.validated.body.status);
    return success(res, order, 'Status updated');
  } catch (err) {
    return next(err);
  }
};

module.exports = { list, getById, create, updateStatus };
