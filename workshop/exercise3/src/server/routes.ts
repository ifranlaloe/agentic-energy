import { Router } from 'express'
import type { Store } from './store'

export const apiRouter = (store: Store): Router =>
  Router()
    .get('/api/offers', (_req, res) => res.json(store.offers()))
    .get('/api/contract', (_req, res) => res.json(store.contract()))
    .get('/api/usage', (_req, res) => res.json(store.usage()))
