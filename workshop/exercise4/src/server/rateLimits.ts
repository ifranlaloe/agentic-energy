import type { Request, RequestHandler } from 'express'
import { ipKeyGenerator, rateLimit } from 'express-rate-limit'

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000
const MAX_FAILED_LOGINS_PER_ACCOUNT = 5
const MAX_FAILED_LOGINS_PER_CLIENT = 20
const MAX_CONTACT_MESSAGES_PER_CLIENT = 5

interface LimitOptions {
  limit: number
  skipSuccessfulRequests: boolean
  key: (req: Request) => string
}

const clientKey = (req: Request) => ipKeyGenerator(req.ip ?? '')

const emailOf = (body: unknown): string =>
  body instanceof Object && 'email' in body && typeof body.email === 'string'
    ? body.email.trim().toLowerCase()
    : ''

const limitRequests = ({ limit, skipSuccessfulRequests, key }: LimitOptions): RequestHandler =>
  rateLimit({
    windowMs: FIFTEEN_MINUTES_MS,
    limit,
    skipSuccessfulRequests,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: key,
    handler: (_req, res) => {
      res.status(429).json({ error: 'too_many_attempts' })
    },
  })

export const loginLimiters = (): RequestHandler[] => [
  limitRequests({
    limit: MAX_FAILED_LOGINS_PER_CLIENT,
    skipSuccessfulRequests: true,
    key: clientKey,
  }),
  limitRequests({
    limit: MAX_FAILED_LOGINS_PER_ACCOUNT,
    skipSuccessfulRequests: true,
    key: (req) => `${clientKey(req)}|${emailOf(req.body)}`,
  }),
]

export const contactLimiter = (): RequestHandler =>
  limitRequests({
    limit: MAX_CONTACT_MESSAGES_PER_CLIENT,
    skipSuccessfulRequests: false,
    key: clientKey,
  })
