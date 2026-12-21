// @vitest-environment node
import { once } from 'node:events'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { createServer as createViteServer } from 'vite'
import { expect, it } from 'vitest'

const STARTUP_TIMEOUT_MS = 20_000

it(
  '[AC-1] the Vite dev server answers /api/offers with the three plans',
  async () => {
    const vite = await createViteServer({
      configFile: 'vite.config.ts',
      server: { middlewareMode: true },
      appType: 'custom',
      logLevel: 'silent',
    })
    const server = createServer(vite.middlewares).listen(0, '127.0.0.1')
    await once(server, 'listening')
    const { port } = server.address() as AddressInfo

    const response = await fetch(`http://127.0.0.1:${port}/api/offers`)
    const offers: { name: string }[] = await response.json()
    server.closeAllConnections()
    server.close()
    await vite.close()

    expect(response.status).toBe(200)
    expect(offers.map(({ name }) => name)).toEqual(['Flex', 'Zeker', 'Groen'])
  },
  STARTUP_TIMEOUT_MS
)
