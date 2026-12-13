export function errorHandler(err, _req, res, _next) {
  if (err.code === 11000) {
    return res.status(409).json({ message: 'Duplicate record already exists.' });
  }
  const status = err.statusCode || 500;
  return res.status(status).json({
    message: err.message || 'Internal server error.',
  });
}
