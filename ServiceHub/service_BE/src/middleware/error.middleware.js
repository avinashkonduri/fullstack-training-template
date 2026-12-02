export const errorHandler = (error, req, res, next) => {

  if (res.headersSent) {
    return next(error);
  }

  console.error('API error:', error.code || error.name);

  // PostgreSQL unique constraint violation
  if (error.code === '23505') {
    return res.status(409).json({
      success: false,
      message: 'A record with these details already exists'
    });
  }

  // PostgreSQL foreign key violation
  if (error.code === '23503') {
    return res.status(400).json({
      success: false,
      message: 'Invalid reference data'
    });
  }

  // PostgreSQL check constraint violation
  if (error.code === '23514') {
    return res.status(400).json({
      success: false,
      message: 'Invalid field value'
    });
  }

  const status = error.status || 500;

  res.status(status).json({
    success: false,
    message: status >= 500
      ? 'Internal server error'
      : error.message
  });
};