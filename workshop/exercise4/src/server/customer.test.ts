// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  DEMO_ACCOUNT,
  logInAsDemo,
  OTHER_ACCOUNT,
  startApi,
  type TestApi,
} from './testing/apiTestClient'

const TWENTY_NINE_MINUTES = 29 * 60 * 1000
const THIRTY_ONE_MINUTES = 31 * 60 * 1000

let api: TestApi

beforeEach(async () => {
  api = await startApi()
})

afterEach(async () => {
  vi.useRealTimers()
  await api.close()
})

describe('[AC-10] customer routes reject requests without a valid session', () => {
  it.each([
    ['no cookie', '/api/contract', undefined],
    ['no cookie', '/api/usage', undefined],
    ['a forged cookie', '/api/contract', 'nw_session=s%3Aforged.signature'],
    ['a forged cookie', '/api/usage', 'nw_session=s%3Aforged.signature'],
  ])('%s on %s', async (_case, path, cookie) => {
    const response = await api.request(path, { cookie })

    expect(response.status).toBe(401)
    expect(await response.text()).not.toMatch(/NW-2025|van der Berg/)
  })
})

it('[AC-10] rejects a session that has been idle for more than 30 minutes', async () => {
  const cookie = await logInAsDemo(api)
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(Date.now() + THIRTY_ONE_MINUTES)

  const response = await api.request('/api/contract', { cookie })

  expect(response.status).toBe(401)
})

it('[AC-10] keeps a session that has been idle for less than 30 minutes', async () => {
  const cookie = await logInAsDemo(api)
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(Date.now() + TWENTY_NINE_MINUTES)

  const response = await api.request('/api/contract', { cookie })

  expect(response.status).toBe(200)
})

it('[AC-11] returns only the logged-in customer contract', async () => {
  const cookie = await logInAsDemo(api)

  const body = await (await api.request('/api/contract', { cookie })).text()

  expect(body).toContain(DEMO_ACCOUNT)
  expect(body).not.toContain(OTHER_ACCOUNT)
})

it('[AC-11] returns only the logged-in customer usage', async () => {
  const cookie = await logInAsDemo(api)

  const usage = await (await api.request('/api/usage', { cookie })).json()

  expect(usage).toEqual(api.store.usageOf('cus_7f3a9c'))
  expect(usage).not.toEqual(api.store.usageOf('cus_2b81e4'))
})

describe('[AC-12] ignores customer identifiers sent by the client', () => {
  it.each([
    ['a query parameter', `/api/contract?accountNumber=${OTHER_ACCOUNT}`, {}],
    ['a header', '/api/contract', { 'X-Customer-Id': 'cus_2b81e4' }],
  ])('%s', async (_case, path, headers) => {
    const cookie = await logInAsDemo(api)

    const contract = await (await api.request(path, { cookie, headers })).json()

    expect(contract.accountNumber).toBe(DEMO_ACCOUNT)
  })
})

it('[AC-14] rejects a plan switch without a session', async () => {
  const response = await api.request('/api/contract/plan', {
    method: 'POST',
    body: { plan: 'groen' },
  })

  expect(response.status).toBe(401)
})

it('[AC-15] switches the plan of the logged-in customer only', async () => {
  const cookie = await logInAsDemo(api)

  await api.request('/api/contract/plan', { method: 'POST', body: { plan: 'groen' }, cookie })
  const contract = await (await api.request('/api/contract', { cookie })).json()

  expect(contract.plan).toBe('Groen')
  expect(api.store.contractOf('cus_2b81e4').plan).toBe('Flex')
})

describe('[AC-16] rejects an invalid plan and leaves the contract unchanged', () => {
  it.each([
    ['an unknown plan', { plan: 'platinum' }],
    ['no plan', {}],
  ])('%s', async (_case, body) => {
    const cookie = await logInAsDemo(api)

    const response = await api.request('/api/contract/plan', { method: 'POST', body, cookie })

    expect(response.status).toBe(400)
    expect(api.store.contractOf('cus_7f3a9c').plan).toBe('Zeker')
  })
})
