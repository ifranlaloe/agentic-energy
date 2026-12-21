// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { logInAsDemo, startApi, type TestApi } from './testing/apiTestClient'

const validMessage = {
  firstName: 'Emma',
  lastName: 'van der Berg',
  email: 'emma@example.com',
  subject: 'Moving home',
  message: 'We move on 1 March.',
}

let api: TestApi

beforeEach(async () => {
  api = await startApi()
})

afterEach(() => api.close())

const postContact = (body: unknown) => api.request('/api/contact', { method: 'POST', body })

it('[AC-19] stores a valid contact message with trimmed values', async () => {
  const response = await postContact({ ...validMessage, firstName: '  Emma  ' })

  expect(response.status).toBe(204)
  expect(api.store.contactMessages()).toEqual([validMessage])
})

describe('[AC-20] rejects invalid contact input and stores nothing', () => {
  it.each([
    ['a missing first name', { ...validMessage, firstName: undefined }],
    ['an unknown subject', { ...validMessage, subject: 'Refund' }],
    ['an email without an @', { ...validMessage, email: 'emma.example.com' }],
    ['a first name of 51 characters', { ...validMessage, firstName: 'e'.repeat(51) }],
    ['a last name of 51 characters', { ...validMessage, lastName: 'b'.repeat(51) }],
    ['a message of 2001 characters', { ...validMessage, message: 'm'.repeat(2001) }],
  ])('%s', async (_case, body) => {
    const response = await postContact(body)

    expect(response.status).toBe(400)
    expect(api.store.contactMessages()).toEqual([])
  })
})

it('[AC-20] rejects a body over 10 kB', async () => {
  const response = await postContact({ ...validMessage, message: 'm'.repeat(11_000) })

  expect(response.status).toBe(413)
  expect(api.store.contactMessages()).toEqual([])
})

it('[AC-22] returns a fresh copy of the offers on every request', async () => {
  const first = await (await api.request('/api/offers')).json()
  first[0].name = 'Changed'

  const second = await (await api.request('/api/offers')).json()

  expect(second).toHaveLength(3)
  expect(second[0].name).toBe('Flex')
})

it('[AC-22] keeps store data unchanged when a returned contract is changed', () => {
  const contract = api.store.contractOf('cus_7f3a9c')
  contract.customerName = 'Changed'

  expect(api.store.contractOf('cus_7f3a9c').customerName).toBe('A. van der Berg')
})

describe('[AC-23] rejects form-encoded writes with 415', () => {
  it.each(['/api/session', '/api/contract/plan', '/api/contact'])('%s', async (path) => {
    const cookie = await logInAsDemo(api)

    const response = await api.request(path, {
      method: 'POST',
      rawBody: 'plan=groen&email=demo%40northwind.example',
      contentType: 'application/x-www-form-urlencoded',
      cookie,
    })

    expect(response.status).toBe(415)
    expect(api.store.contractOf('cus_7f3a9c').plan).toBe('Zeker')
  })
})

it('[AC-1] serves the three plans as JSON', async () => {
  const response = await api.request('/api/offers')

  expect(response.status).toBe(200)
  expect((await response.json()).map(({ name }: { name: string }) => name)).toEqual([
    'Flex',
    'Zeker',
    'Groen',
  ])
})

it('answers unknown API paths with 404 JSON', async () => {
  const response = await api.request('/api/unknown')

  expect(response.status).toBe(404)
  expect(await response.json()).toEqual({ error: 'not_found' })
})
