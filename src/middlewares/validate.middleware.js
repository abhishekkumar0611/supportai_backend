
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({
    body: req.body,
    params: req.params,
    query: req.query,
  });

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  // Replace body with validated and transformed data
  if (result.data.body !== undefined) {
    req.body = result.data.body;
  }

  // Store validated params and query separately.
  // Express 5 does not allow assigning to req.query.
  res.locals.validated = {
    body: result.data.body ?? req.body,
    params: result.data.params ?? req.params,
    query: result.data.query ?? req.query,
  };

  next();
};

export default validate;
