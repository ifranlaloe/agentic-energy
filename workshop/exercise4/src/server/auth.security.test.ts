// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DEMO_EMAIL, DEMO_PASSPHRASE } from '../test/demoCustomer'
import { attemptLogIn, logInAsDemo, startApi, type TestApi } from './testing/apiTestClient'

const WRONG_GUESS = 'not-the-passphrase'
const MAX_FAILED_LOGINS = 5
const SPRAY_ACCOUNTS = 30

let api: TestApi

beforeEach(async () => {
  api = await startApi()
})

afterEach(() => api.close())

const isAuthenticated = async (cookie: string) =>
  (await (await api.request('/api/session', { cookie })).json()).authenticated

it('[SEC-1] attacker cannot reset the login limit with email casing or whitespace variants', async () => {
  const variants = [
    DEMO_EMAIL,
    DEMO_EMAIL.toUpperCase(),
    ` ${DEMO_EMAIL} `,
    'Demo@Northwind.Example',
  ]
  for (const email of [...variants, DEMO_EMAIL]) await attemptLogIn(api, email, WRONG_GUESS)

  const response = await attemptLogIn(api, `\t${DEMO_EMAIL.toUpperCase()}`, DEMO_PASSPHRASE)

  expect(response.status).toBe(429)
})

it('[SEC-2] attacker cannot reset the login limit by rotating X-Forwarded-For', async () => {
  const tryWithForwardedIp = (index: number, password: string) =>
    api.request('/api/session', {
      method: 'POST',
      body: { email: DEMO_EMAIL, password },
      headers: { 'X-Forwarded-For': `203.0.113.${index}` },
    })
  for (let index = 0; index < MAX_FAILED_LOGINS; index++)
    await tryWithForwardedIp(index, WRONG_GUESS)

  const response = await tryWithForwardedIp(99, DEMO_PASSPHRASE)

  expect(response.status).toBe(429)
})

it('[SEC-3] attacker cannot spray one password across many accounts from one client unthrottled', async () => {
  const statuses: number[] = []
  for (let index = 0; index < SPRAY_ACCOUNTS; index++)
    statuses.push(
      (await attemptLogIn(api, `user${index}@northwind.example`, WRONG_GUESS)).status
    )

  expect(statuses).toContain(429)
})

describe('[SEC-4] cross-site request cannot log the customer out', () => {
  it.each([
    ['text/plain body', { rawBody: '{}', contentType: 'text/plain' }],
    ['form body', { rawBody: 'a=b', contentType: 'application/x-www-form-urlencoded' }],
    ['no body', {}],
  ])('%s', async (_case, options) => {
    const cookie = await logInAsDemo(api)

    const response = await api.request('/api/session', { method: 'DELETE', cookie, ...options })

    expect(response.status).toBe(415)
    expect(await isAuthenticated(cookie)).toBe(true)
  })
})

describe('[SEC-5] attacker cannot use a forged or unsigned session cookie', () => {
  it.each(['nw_session=s%3Aattacker-chosen-id.forgedsignature', 'nw_session=attacker-chosen-id'])(
    '%s',
    async (cookie) => {
      const response = await api.request('/api/contract', { cookie })

      expect(response.status).toBe(401)
    }
  )
})

it('[SEC-5] attacker cannot fix a pre-chosen session id through login', async () => {
  const planted = 'nw_session=s%3Aplanted-id.forgedsignature'

  const response = await api.request('/api/session', {
    method: 'POST',
    body: { email: DEMO_EMAIL, password: DEMO_PASSPHRASE },
    cookie: planted,
  })

  expect(response.headers.get('set-cookie')).not.toContain('planted-id')
})

describe('[SEC-6] attacker cannot log in with type-confused credentials', () => {
  it.each([
    ['email array', { email: [DEMO_EMAIL], password: DEMO_PASSPHRASE }],
    ['email object', { email: { toString: DEMO_EMAIL }, password: DEMO_PASSPHRASE }],
    ['password array', { email: DEMO_EMAIL, password: [DEMO_PASSPHRASE] }],
    ['password object', { email: DEMO_EMAIL, password: { $ne: '' } }],
    ['top-level array', [DEMO_EMAIL, DEMO_PASSPHRASE]],
  ])('%s', async (_case, body) => {
    const response = await api.request('/api/session', { method: 'POST', body })

    expect(response.status).toBe(400)
    expect(response.headers.get('set-cookie')).toBeNull()
  })
})
