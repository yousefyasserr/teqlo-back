const userService = require('../services/user.service');
const { success } = require('../utils/response');

const list = async (req, res, next) => {
  try {
    const { data, total } = await userService.list(req.query);
    res.setHeader('X-Total-Count', total);
    return success(res, data);
  } catch (err) {
    return next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const user = await userService.getById(req.params.id);
    return success(res, user);
  } catch (err) {
    return next(err);
  }
};

module.exports = { list, getById };
