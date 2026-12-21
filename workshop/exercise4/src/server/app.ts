import express, { type ErrorRequestHandler, type Express, type RequestHandler } from 'express'
import { authRouter } from './auth'
import { customerRouter, publicRouter } from './routes'
import { sessionMiddleware } from './session'
import { createStore, type Store } from './store'

export const API_PREFIX = '/api'
const BODY_LIMIT = '10kb'
const WRITE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

const requireJsonForWrites: RequestHandler = (req, res, next) => {
  if (!WRITE_METHODS.has(req.method) || req.is('application/json')) return next()
  res.status(415).json({ error: 'unsupported_media_type' })
}

const notFound: RequestHandler = (_req, res) => {
  res.status(404).json({ error: 'not_found' })
}

const clientErrorStatus = (error: unknown): number | undefined =>
  error instanceof Object &&
  'status' in error &&
  typeof error.status === 'number' &&
  error.status >= 400 &&
  error.status < 500
    ? error.status
    : undefined

const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
  const status = clientErrorStatus(error)
  if (status) return res.status(status).json({ error: 'invalid_request' })
  res.status(500).json({ error: 'server_error' })
}

export function createApp(store: Store = createStore()): Express {
  const app = express()
  app.disable('x-powered-by')
  app.use(
    API_PREFIX,
    requireJsonForWrites,
    express.json({ limit: BODY_LIMIT }),
    sessionMiddleware()
  )
  app.use(authRouter(store), customerRouter(store), publicRouter(store))
  app.use(API_PREFIX, notFound)
  app.use(handleError)
  return app
}
