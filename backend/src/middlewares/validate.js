const { ZodError } = require('zod');
const { error } = require('../utils/response');

const validate = (schema) => (req, res, next) => {
  try {
    const parsed = schema.parse({
      body: req.body,
      params: req.params,
      query: req.query,
    });
    req.validated = parsed;
    return next();
  } catch (err) {
    if (err instanceof ZodError) {
      return error(res, 'Validation error', 422, err.flatten());
    }
    return next(err);
  }
};

module.exports = validate;
