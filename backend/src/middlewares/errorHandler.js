const { error } = require('../utils/response');

function errorHandler(err, req, res, next) {
  console.error(err);
  if (res.headersSent) return next(err);
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';
  const errors = err.errors || undefined;
  return error(res, message, status, errors);
}

module.exports = errorHandler;
