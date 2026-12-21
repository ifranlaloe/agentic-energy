import { randomBytes } from 'node:crypto'
import session from 'express-session'
import type { Request, RequestHandler, Response } from 'express'

declare module 'express-session' {
  interface SessionData {
    customerId: string
    loggedInAt: number
  }
}

export const SESSION_COOKIE = 'nw_session'
const SESSION_IDLE_MS = 30 * 60 * 1000
const SESSION_MAX_AGE_MS = 12 * 60 * 60 * 1000
const SECRET_BYTES = 32

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: 'strict',
  path: '/',
  secure: false,
} as const

export function sessionMiddleware(): RequestHandler {
  return session({
    name: SESSION_COOKIE,
    secret: randomBytes(SECRET_BYTES).toString('hex'),
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: { ...sessionCookieOptions, maxAge: SESSION_IDLE_MS },
  })
}

type CustomerHandler = (customerId: string, req: Request, res: Response) => unknown

export function activeCustomerId(req: Request): string | undefined {
  const { customerId, loggedInAt = 0 } = req.session
  return Date.now() - loggedInAt < SESSION_MAX_AGE_MS ? customerId : undefined
}

export const withCustomer =
  (handler: CustomerHandler): RequestHandler =>
  (req, res) => {
    const customerId = activeCustomerId(req)
    if (!customerId) {
      res.status(401).json({ error: 'unauthenticated' })
      return
    }
    return handler(customerId, req, res)
  }
