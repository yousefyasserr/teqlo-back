const jwt = require('jsonwebtoken');
const { error } = require('../utils/response');

const authenticate = (roles = []) => {
  const allowed = Array.isArray(roles) ? roles : [roles];
  return (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return error(res, 'Unauthorized', 401);
    }
    const token = authHeader.split(' ')[1];
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      req.user = payload;
      if (allowed.length && !allowed.includes(payload.role)) {
        return error(res, 'Forbidden', 403);
      }
      return next();
    } catch (e) {
      return error(res, 'Unauthorized', 401);
    }
  };
};

module.exports = { authenticate };
