const inventoryService = require('../services/inventory.service');
const { success } = require('../utils/response');

const list = async (req, res, next) => {
  try {
    const data = await inventoryService.list();
    return success(res, data);
  } catch (err) {
    return next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const item = await inventoryService.update(req.params.id, req.validated.body);
    return success(res, item, 'Updated');
  } catch (err) {
    return next(err);
  }
};

module.exports = { list, update };
