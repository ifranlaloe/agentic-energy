// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createStore, MAX_STORED_MESSAGES } from './store'
import { logInAsDemo, startApi, type TestApi } from './testing/apiTestClient'

const TWENTY_FIVE_MINUTES = 25 * 60 * 1000
const THIRTEEN_HOURS = 13 * 60 * 60 * 1000

let api: TestApi

beforeEach(async () => {
  api = await startApi()
})

afterEach(async () => {
  vi.useRealTimers()
  await api.close()
})

it('[AC-10] rejects a session older than 12 hours even when it is used every 25 minutes', async () => {
  const cookie = await logInAsDemo(api)
  vi.useFakeTimers({ toFake: ['Date'] })
  const loggedInAt = Date.now()
  const statuses: number[] = []

  while (Date.now() - loggedInAt < THIRTEEN_HOURS) {
    vi.setSystemTime(Date.now() + TWENTY_FIVE_MINUTES)
    statuses.push((await api.request('/api/contract', { cookie })).status)
  }

  expect(statuses[0]).toBe(200)
  expect(statuses.at(-1)).toBe(401)
})

it('keeps at most the newest contact messages in memory', () => {
  const store = createStore()
  const message = (index: number) => ({
    firstName: 'Emma',
    lastName: 'van der Berg',
    email: 'emma@example.com',
    subject: 'Other' as const,
    message: `Message ${index}`,
  })

  for (let index = 0; index <= MAX_STORED_MESSAGES; index++)
    store.saveContactMessage(message(index))

  const stored = store.contactMessages()
  expect(stored).toHaveLength(MAX_STORED_MESSAGES)
  expect(stored[0].message).toBe('Message 1')
})
