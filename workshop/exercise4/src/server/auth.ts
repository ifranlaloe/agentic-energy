import { Router, type Request, type Response } from 'express'
import { loginSchema, type Credentials } from '../lib/validation'
import { unknownCustomerHash, verifyPassword } from './password'
import { loginLimiters } from './rateLimits'
import { activeCustomerId, SESSION_COOKIE, sessionCookieOptions, withCustomer } from './session'
import type { Store } from './store'

async function authenticate(store: Store, { email, password }: Credentials) {
  const customer = store.findByEmail(email)
  const passwordHash = customer?.passwordHash ?? (await unknownCustomerHash)
  const passwordMatches = await verifyPassword(password, passwordHash)
  return customer && passwordMatches ? customer : undefined
}

function startSession(req: Request, customerId: string): Promise<void> {
  return new Promise((resolve, reject) =>
    req.session.regenerate((error) => {
      if (error) return reject(error)
      req.session.customerId = customerId
      req.session.loggedInAt = Date.now()
      resolve()
    })
  )
}

const logIn = (store: Store) => async (req: Request, res: Response) => {
  const credentials = loginSchema.safeParse(req.body)
  if (!credentials.success) return res.status(400).json({ error: 'invalid_request' })
  const customer = await authenticate(store, credentials.data)
  if (!customer) return res.status(401).json({ error: 'invalid_credentials' })
  await startSession(req, customer.id)
  res.status(204).end()
}

const logOut = withCustomer((_customerId, req, res) =>
  req.session.destroy(() => res.clearCookie(SESSION_COOKIE, sessionCookieOptions).status(204).end())
)

export function authRouter(store: Store): Router {
  return Router()
    .get('/api/session', (req, res) => {
      res.json({ authenticated: Boolean(activeCustomerId(req)) })
    })
    .post('/api/session', ...loginLimiters(), logIn(store))
    .delete('/api/session', logOut)
}
