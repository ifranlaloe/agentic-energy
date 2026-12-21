import express, { type Express } from 'express'
import { apiRouter } from './routes'
import { createStore, type Store } from './store'

export const API_PREFIX = '/api'

export function createApp(store: Store = createStore()): Express {
  const app = express()
  app.use(apiRouter(store))
  return app
}
