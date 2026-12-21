// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DEMO_EMAIL } from '../test/demoCustomer'
import { logInAsDemo, startApi, type TestApi } from './testing/apiTestClient'

const DEMO_ID = 'cus_7f3a9c'
const OTHER_ID = 'cus_2b81e4'
const FLOOD_SIZE = 100

const validMessage = {
  firstName: 'Eve',
  lastName: 'Attacker',
  email: DEMO_EMAIL,
  subject: 'Other',
  message: 'Hello',
}

let api: TestApi

beforeEach(async () => {
  api = await startApi()
})

afterEach(() => api.close())

const postContact = (rawBody: string) => api.request('/api/contact', { method: 'POST', rawBody })

it('[SEC-7] attacker cannot pollute prototypes or smuggle keys through a contact message', async () => {
  const rawBody = JSON.stringify(validMessage).replace(
    '{',
    '{"__proto__":{"polluted":true},"constructor":{"prototype":{"polluted":true}},"isAdmin":true,'
  )

  const response = await postContact(rawBody)

  expect(response.status).toBe(204)
  expect(({} as Record<string, unknown>).polluted).toBeUndefined()
  expect(Object.keys(api.store.contactMessages()[0]).sort()).toEqual(
    Object.keys(validMessage).sort()
  )
})

describe('[SEC-8] attacker cannot switch to a plan outside the allow list', () => {
  it.each(['__proto__', 'constructor', 'toString', 'Groen', ['groen'], { toString: 'groen' }])(
    '%j',
    async (plan) => {
      const cookie = await logInAsDemo(api)

      const response = await api.request('/api/contract/plan', {
        method: 'POST',
        body: { plan },
        cookie,
      })

      expect(response.status).toBe(400)
      expect(api.store.contractOf(DEMO_ID).planKey).toBe('zeker')
    }
  )
})

it('[SEC-9] attacker cannot switch another customer plan by naming them in the body', async () => {
  const cookie = await logInAsDemo(api)

  await api.request('/api/contract/plan', {
    method: 'POST',
    body: { plan: 'groen', customerId: OTHER_ID, id: OTHER_ID, accountNumber: 'NW-2025-07312' },
    cookie,
  })

  expect(api.store.contractOf(OTHER_ID).planKey).toBe('flex')
  expect(api.store.contractOf(DEMO_ID).planKey).toBe('groen')
})

describe('[SEC-10] attacker cannot read internals from error responses', () => {
  it.each([
    ['malformed JSON', '{"email": '],
    ['oversized body', JSON.stringify({ ...validMessage, message: 'x'.repeat(20_000) })],
    ['JSON primitive', '"just a string"'],
  ])('%s', async (_case, rawBody) => {
    const response = await postContact(rawBody)
    const text = await response.text()

    expect(response.status).toBeGreaterThanOrEqual(400)
    expect(response.status).toBeLessThan(500)
    expect(text).toBe('{"error":"invalid_request"}')
    expect(response.headers.get('x-powered-by')).toBeNull()
  })
})

it('[SEC-11] attacker cannot get a stored script echoed back from the contact endpoint', async () => {
  const payload = '<img src=x onerror=alert(document.cookie)>'

  const response = await postContact(JSON.stringify({ ...validMessage, message: payload }))

  expect(response.status).toBe(204)
  expect(await response.text()).toBe('')
})

it('[SEC-12] attacker cannot flood the contact endpoint without being throttled', async () => {
  const statuses: number[] = []
  for (let index = 0; index < FLOOD_SIZE; index++)
    statuses.push((await postContact(JSON.stringify(validMessage))).status)

  expect(statuses).toContain(429)
})
