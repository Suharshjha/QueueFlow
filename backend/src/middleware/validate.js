import { validationResult } from 'express-validator';

export const validate = (validations) => {
  return async (req, res, next) => {
    // Run all validation schemas sequentially
    for (const validation of validations) {
      const result = await validation.run(req);
      if (result.errors.length) break;
    }

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    const errorDetails = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));

    // Send formatted validation error
    res.status(400).json({
      status: 'fail',
      message: 'Validation failed',
      errors: errorDetails,
    });
  };
};
