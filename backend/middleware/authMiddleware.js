import jwt from 'jsonwebtoken'

/**
 * Verifies the Bearer JWT in the Authorization header and attaches `req.userId`.
 */
export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || ''
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required.' })
  }

  const token = authHeader.slice(7).trim()
  const secret = process.env.JWT_SECRET
  if (!secret) {
    return res
      .status(500)
      .json({ message: 'JWT_SECRET is not configured on the server.' })
  }

  try {
    const decoded = jwt.verify(token, secret)
    req.userId = decoded.userId
    next()
  } catch {
    res.status(401).json({ message: 'Invalid or expired token.' })
  }
}
