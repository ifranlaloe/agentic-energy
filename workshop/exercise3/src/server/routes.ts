import { Router } from 'express'
import { contactSchema, planSelectionSchema } from '../lib/validation'
import { contactLimiter } from './rateLimits'
import { withCustomer } from './session'
import type { Store } from './store'

const INVALID_REQUEST = { error: 'invalid_request' }

export function customerRouter(store: Store): Router {
  return Router()
    .get(
      '/api/contract',
      withCustomer((customerId, _req, res) => res.json(store.contractOf(customerId)))
    )
    .get(
      '/api/usage',
      withCustomer((customerId, _req, res) => res.json(store.usageOf(customerId)))
    )
    .post(
      '/api/contract/plan',
      withCustomer((customerId, req, res) => {
        const selection = planSelectionSchema.safeParse(req.body)
        if (!selection.success) return res.status(400).json(INVALID_REQUEST)
        res.json(store.switchPlan(customerId, selection.data.plan))
      })
    )
}

export function publicRouter(store: Store): Router {
  return Router()
    .get('/api/offers', (_req, res) => {
      res.json(store.offers())
    })
    .post('/api/contact', contactLimiter(), (req, res) => {
      const message = contactSchema.safeParse(req.body)
      if (!message.success) return res.status(400).json(INVALID_REQUEST)
      store.saveContactMessage(message.data)
      res.status(204).end()
    })
}
