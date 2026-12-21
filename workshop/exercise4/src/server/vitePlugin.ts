import type { Plugin } from 'vite'
import { API_PREFIX, createApp } from './app'

const isApiRequest = (url = '') => url === API_PREFIX || url.startsWith(`${API_PREFIX}/`)

export function apiPlugin(): Plugin {
  return {
    name: 'northwind-api',
    configureServer(server) {
      const app = createApp()
      server.middlewares.use((req, res, next) => (isApiRequest(req.url) ? app(req, res) : next()))
    },
  }
}
