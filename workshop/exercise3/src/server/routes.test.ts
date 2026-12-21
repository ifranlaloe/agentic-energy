// @vitest-environment node
import { afterEach, beforeEach, expect, it } from 'vitest'
import { startApi, type TestApi } from './testing/apiTestClient'

let api: TestApi

beforeEach(async () => {
  api = await startApi()
})

afterEach(() => api.close())

it('serves the three plans', async () => {
  const response = await api.request('/api/offers')
  const offers: { name: string }[] = await response.json()

  expect(response.status).toBe(200)
  expect(offers.map(({ name }) => name)).toEqual(['Flex', 'Zeker', 'Groen'])
})

it('serves the contract of the demo customer', async () => {
  const response = await api.request('/api/contract')
  const contract: { accountNumber: string } = await response.json()

  expect(response.status).toBe(200)
  expect(contract.accountNumber).toBe('NW-2025-04891')
})

it('serves six months of usage', async () => {
  const response = await api.request('/api/usage')
  const usage: unknown[] = await response.json()

  expect(response.status).toBe(200)
  expect(usage).toHaveLength(6)
})
