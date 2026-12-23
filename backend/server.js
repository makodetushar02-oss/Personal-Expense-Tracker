import cookieParser from 'cookie-parser'
import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import helmet from 'helmet'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { connectDB } from './config/db.js'
import { getAllowedOrigins } from './config/security.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'
import authRoutes from './routes/authRoutes.js'
import budgetRoutes from './routes/budgetRoutes.js'
import recurringRoutes from './routes/recurringRoutes.js'
import transactionRoutes from './routes/transactionRoutes.js'

dotenv.config()

export function createApp() {
  const app = express()
  const allowedOrigins = getAllowedOrigins()
  const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS || 0)
  if (!Number.isInteger(trustProxyHops) || trustProxyHops < 0) {
    throw new Error('TRUST_PROXY_HOPS must be a non-negative integer.')
  }
  app.set('trust proxy', trustProxyHops)

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:'],
          connectSrc: ["'self'", ...allowedOrigins],
        },
      },
    })
  )

  app.use(
    cors({
      origin(origin, callback) {
        // Allow requests without an Origin header (e.g. curl/server-to-server);
        // cookie-authenticated state-changing endpoints enforce Origin/CSRF separately.
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true)
        }
        const err = new Error('CORS origin not allowed.')
        err.statusCode = 403
        return callback(err)
      },
      credentials: true,
      allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    })
  )

  app.use(express.json({ limit: '100kb' }))
  app.use(cookieParser())

  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      message: 'Personal Expense Tracker API is running',
    })
  })

  app.use('/api/auth', authRoutes)
  app.use('/api/budgets', budgetRoutes)
  app.use('/api/recurring', recurringRoutes)
  app.use('/api/transactions', transactionRoutes)

  app.use(notFound)
  app.use(errorHandler)

  return app
}

const isDirectEntry =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isDirectEntry) {
  const PORT = process.env.PORT || 5000
  const app = createApp()
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`)
      })
    })
    .catch((err) => {
      console.error('Failed to start server:', err.message)
      process.exit(1)
    })
}
