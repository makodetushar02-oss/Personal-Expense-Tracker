/**
 * Handles requests to undefined API routes.
 */
export function notFound(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
}

/**
 * Centralized Express error-handling middleware.
 * Avoids leaking internal server/database error messages on 5xx responses.
 */
export function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || 500
  const message =
    statusCode >= 500
      ? 'Internal server error.'
      : err.message || 'Request failed.'

  res.status(statusCode).json({ message })
}
