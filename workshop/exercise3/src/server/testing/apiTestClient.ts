import { once } from 'node:events'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { createApp } from '../app'
import { createStore, type Store } from '../store'

export type TestApi = Awaited<ReturnType<typeof startApi>>

export async function startApi(store: Store = createStore()) {
  const server = createServer(createApp(store)).listen(0, '127.0.0.1')
  await once(server, 'listening')
  const { port } = server.address() as AddressInfo

  const request = (path: string, init?: RequestInit) =>
    fetch(`http://127.0.0.1:${port}${path}`, init)

  const close = () => {
    server.closeAllConnections()
    return new Promise<void>((resolve) => server.close(() => resolve()))
  }

  return { request, close, store }
}
