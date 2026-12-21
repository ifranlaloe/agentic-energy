import { once } from 'node:events'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { createApp } from '../app'
import { createStore, type Store } from '../store'
import { DEMO_EMAIL, DEMO_PASSPHRASE } from '../../test/demoCustomer'

export const DEMO_ACCOUNT = 'NW-2025-04891'
export const OTHER_ACCOUNT = 'NW-2025-07312'

interface RequestOptions {
  method?: 'GET' | 'POST' | 'DELETE'
  body?: unknown
  rawBody?: string
  contentType?: string
  cookie?: string
  headers?: Record<string, string>
}

export type TestApi = Awaited<ReturnType<typeof startApi>>

export async function startApi(store: Store = createStore()) {
  const server = createServer(createApp(store)).listen(0, '127.0.0.1')
  await once(server, 'listening')
  const { port } = server.address() as AddressInfo

  const request = (path: string, options: RequestOptions = {}) => {
    const { method = 'GET', body, rawBody, contentType = 'application/json', cookie } = options
    const payload = rawBody ?? (body === undefined ? undefined : JSON.stringify(body))
    const headers = {
      ...(payload === undefined ? {} : { 'Content-Type': contentType }),
      ...(cookie ? { Cookie: cookie } : {}),
      ...options.headers,
    }
    return fetch(`http://127.0.0.1:${port}${path}`, { method, headers, body: payload })
  }

  const close = () => {
    server.closeAllConnections()
    return new Promise<void>((resolve) => server.close(() => resolve()))
  }

  return { request, close, store }
}

export const sessionCookieOf = (response: Response) =>
  response.headers.get('set-cookie')?.split(';')[0] ?? ''

export const attemptLogIn = (api: TestApi, email: string, password: string) =>
  api.request('/api/session', { method: 'POST', body: { email, password } })

export async function logInAsDemo(api: TestApi): Promise<string> {
  const response = await attemptLogIn(api, DEMO_EMAIL, DEMO_PASSPHRASE)
  return sessionCookieOf(response)
}
