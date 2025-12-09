const authService = require('../services/auth.service');
const { success } = require('../utils/response');

const signup = async (req, res, next) => {
  try {
    const { user, token } = await authService.signup(req.validated.body);
    return success(res, { user, token }, 'Signup successful', 201);
  } catch (err) {
    return next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { user, token } = await authService.login(req.validated.body);
    return success(res, { user, token }, 'Login successful');
  } catch (err) {
    return next(err);
  }
};

module.exports = { signup, login };
