import type { Offer, PlanKey } from '../data/offers'
import type { Contract } from '../data/contract'
import type { UsageMonth } from '../data/usage'
import type { ContactMessage, Credentials } from './validation'

const API_BASE = '/api'
const JSON_HEADERS = { 'Content-Type': 'application/json' }

export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`Request failed with status ${status}`)
  }
}

export const isApiErrorWithStatus = (error: unknown, status: number): boolean =>
  error instanceof ApiError && error.status === status

async function request(path: string, init?: RequestInit): Promise<Response> {
  const response = await fetch(`${API_BASE}${path}`, { credentials: 'same-origin', ...init })
  if (!response.ok) throw new ApiError(response.status)
  return response
}

async function getJson<T>(path: string): Promise<T> {
  const response = await request(path)
  return (await response.json()) as T
}

const send = (method: 'POST' | 'DELETE', path: string, body: object = {}) =>
  request(path, { method, headers: JSON_HEADERS, body: JSON.stringify(body) })

export const getOffers = () => getJson<Offer[]>('/offers')

export const getContract = () => getJson<Contract>('/contract')

export const getRecentUsage = () => getJson<UsageMonth[]>('/usage')

export const getSession = () => getJson<{ authenticated: boolean }>('/session')

export async function logIn(credentials: Credentials): Promise<void> {
  await send('POST', '/session', credentials)
}

export async function logOut(): Promise<void> {
  await send('DELETE', '/session')
}

export async function switchPlan(plan: PlanKey): Promise<Contract> {
  const response = await send('POST', '/contract/plan', { plan })
  return (await response.json()) as Contract
}

export async function sendContactMessage(message: ContactMessage): Promise<void> {
  await send('POST', '/contact', message)
}
