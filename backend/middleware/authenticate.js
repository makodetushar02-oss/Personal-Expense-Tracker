import { isSessionActive } from '../services/session.service.js'
import { verifyAccessToken } from '../services/token.service.js'
import { isValidUuid } from '../validators/idValidator.js'

/**
 * Verifies the short-lived Bearer access JWT and ensures the backing session
 * in PostgreSQL is still active (not revoked or expired).
 */
export async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || ''
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required.' })
  }

  const token = authHeader.slice(7).trim()
  if (!token) {
    return res.status(401).json({ message: 'Authentication required.' })
  }

  try {
    const decoded = verifyAccessToken(token)
    if (!isValidUuid(decoded.userId) || !isValidUuid(decoded.sid)) {
      return res.status(401).json({ message: 'Invalid or expired token.' })
    }

    const active = await isSessionActive(decoded.sid, decoded.userId)
    if (!active) {
      return res.status(401).json({ message: 'Session has been revoked or expired.' })
    }

    req.userId = decoded.userId
    req.sessionId = decoded.sid
    next()
  } catch (err) {
    if (err.message?.includes('JWT_SECRET')) {
      return res.status(500).json({ message: 'Server authentication configuration error.' })
    }
    return res.status(401).json({ message: 'Invalid or expired token.' })
  }
}
