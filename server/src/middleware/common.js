// Prints every request, for example: GET /api/places
export function logger(req, res, next) {
  console.log(req.method, req.path);
  next();
}

export function notFound(req, res) {
  res.status(404).json({ error: 'Not found' });
}

// Express knows this is the error handler because it has four parameters.
export function errorHandler(err, req, res, next) {
  const status = err.status ?? 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Something went wrong' : err.message });
}
