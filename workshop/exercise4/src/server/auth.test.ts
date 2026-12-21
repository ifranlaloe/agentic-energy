// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DEMO_EMAIL, DEMO_PASSPHRASE } from '../test/demoCustomer'
import {
  attemptLogIn,
  logInAsDemo,
  sessionCookieOf,
  startApi,
  type TestApi,
} from './testing/apiTestClient'

let api: TestApi

beforeEach(async () => {
  api = await startApi()
})

afterEach(() => api.close())

describe('login', () => {
  it('[AC-2] logs the demo customer in and returns their contract', async () => {
    const cookie = await logInAsDemo(api)

    const contract = await (await api.request('/api/contract', { cookie })).json()

    expect(contract.customerName).toBe('A. van der Berg')
  })

  it('[AC-3] rejects a wrong password with 401 and sets no session cookie', async () => {
    const response = await attemptLogIn(api, DEMO_EMAIL, 'wrong-password')

    expect(response.status).toBe(401)
    expect(response.headers.get('set-cookie')).toBeNull()
  })

  it('[AC-4] answers an unknown email exactly like a wrong password', async () => {
    const wrongPassword = await attemptLogIn(api, DEMO_EMAIL, 'wrong-password')
    const unknownEmail = await attemptLogIn(api, 'nobody@northwind.example', 'wrong-password')

    expect(unknownEmail.status).toBe(401)
    expect(await unknownEmail.json()).toEqual(await wrongPassword.json())
  })

  it('[AC-2] accepts the email in any letter case', async () => {
    const response = await attemptLogIn(api, 'Demo@Northwind.Example', DEMO_PASSPHRASE)

    expect(response.status).toBe(204)
  })

  describe('[AC-6] rejects oversized login input with 400', () => {
    it.each([
      ['an email of 255 characters', `${'a'.repeat(243)}@example.com`, DEMO_PASSPHRASE],
      ['a password of 129 characters', DEMO_EMAIL, 'p'.repeat(129)],
      ['an empty password', DEMO_EMAIL, ''],
    ])('%s', async (_case, email, password) => {
      const response = await attemptLogIn(api, email, password)

      expect(response.status).toBe(400)
    })
  })

  describe('[AC-6] checks the credentials when input is at the limit', () => {
    it.each([
      ['an email of 254 characters', `${'a'.repeat(242)}@example.com`, DEMO_PASSPHRASE],
      ['a password of 128 characters', DEMO_EMAIL, 'p'.repeat(128)],
    ])('%s', async (_case, email, password) => {
      const response = await attemptLogIn(api, email, password)

      expect(response.status).toBe(401)
    })
  })

  it('[AC-7] blocks the 6th attempt after 5 failures, even with the right password', async () => {
    for (let attempt = 0; attempt < 5; attempt++) {
      await attemptLogIn(api, DEMO_EMAIL, 'wrong-password')
    }

    const response = await attemptLogIn(api, DEMO_EMAIL, DEMO_PASSPHRASE)

    expect(response.status).toBe(429)
  })

  it('[AC-7] still accepts the right password after 4 failures', async () => {
    for (let attempt = 0; attempt < 4; attempt++) {
      await attemptLogIn(api, DEMO_EMAIL, 'wrong-password')
    }

    const response = await attemptLogIn(api, DEMO_EMAIL, DEMO_PASSPHRASE)

    expect(response.status).toBe(204)
  })

  it('[AC-7] counts failures per email', async () => {
    for (let attempt = 0; attempt < 5; attempt++) {
      await attemptLogIn(api, 'nobody@northwind.example', 'wrong-password')
    }

    const response = await attemptLogIn(api, DEMO_EMAIL, DEMO_PASSPHRASE)

    expect(response.status).toBe(204)
  })

  it('[AC-8] sets an HttpOnly, SameSite=Strict session cookie that hides the customer', async () => {
    const response = await attemptLogIn(api, DEMO_EMAIL, DEMO_PASSPHRASE)
    const setCookie = response.headers.get('set-cookie') ?? ''

    expect(setCookie).toMatch(/HttpOnly/)
    expect(setCookie).toMatch(/SameSite=Strict/)
    expect(setCookie).toMatch(/Path=\//)
    expect(setCookie).not.toMatch(/demo|cus_/i)
  })

  it('[AC-8] rotates the session id on login', async () => {
    const before = sessionCookieOf(await attemptLogIn(api, DEMO_EMAIL, DEMO_PASSPHRASE))

    const after = sessionCookieOf(
      await api.request('/api/session', {
        method: 'POST',
        cookie: before,
        body: { email: DEMO_EMAIL, password: DEMO_PASSPHRASE },
      })
    )

    expect(after).not.toBe(before)
  })
})

describe('logout', () => {
  it('[AC-13] ends the session so the old cookie no longer works', async () => {
    const cookie = await logInAsDemo(api)

    await api.request('/api/session', { method: 'DELETE', body: {}, cookie })
    const response = await api.request('/api/contract', { cookie })

    expect(response.status).toBe(401)
  })

  it('[AC-13] reports whether a session is active', async () => {
    const cookie = await logInAsDemo(api)

    const active = await (await api.request('/api/session', { cookie })).json()
    const anonymous = await (await api.request('/api/session')).json()

    expect(active).toEqual({ authenticated: true })
    expect(anonymous).toEqual({ authenticated: false })
  })
})
