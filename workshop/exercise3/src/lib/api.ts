import type { Offer } from '../data/offers'
import type { Contract } from '../data/contract'
import type { UsageMonth } from '../data/usage'

const API_BASE = '/api'

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`)
  if (!response.ok) throw new Error(`Request failed with status ${response.status}`)
  return (await response.json()) as T
}

export const getOffers = () => getJson<Offer[]>('/offers')

export const getContract = () => getJson<Contract>('/contract')

export const getRecentUsage = () => getJson<UsageMonth[]>('/usage')
