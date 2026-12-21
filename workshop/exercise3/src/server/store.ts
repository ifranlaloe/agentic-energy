import { offers as seedOffers, type Offer, type PlanKey } from '../data/offers'
import type { Contract } from '../data/contract'
import type { UsageMonth } from '../data/usage'
import type { ContactMessage } from '../lib/validation'
import { customers as seedCustomers, type CustomerRecord } from './data/customers'

export const MAX_STORED_MESSAGES = 1000

export interface Store {
  offers(): Offer[]
  findByEmail(email: string): CustomerRecord | undefined
  contractOf(customerId: string): Contract
  usageOf(customerId: string): UsageMonth[]
  switchPlan(customerId: string, plan: PlanKey): Contract
  saveContactMessage(message: ContactMessage): void
  contactMessages(): ContactMessage[]
}

export function createStore(seed: readonly CustomerRecord[] = seedCustomers): Store {
  const customers = structuredClone(seed) as CustomerRecord[]
  const offers = structuredClone(seedOffers)
  const messages: ContactMessage[] = []

  const customerById = (customerId: string): CustomerRecord => {
    const customer = customers.find(({ id }) => id === customerId)
    if (!customer) throw new Error('Unknown customer')
    return customer
  }

  const offerById = (plan: PlanKey): Offer => {
    const offer = offers.find(({ id }) => id === plan)
    if (!offer) throw new Error('Unknown plan')
    return offer
  }

  return {
    offers: () => structuredClone(offers),
    findByEmail: (email) => customers.find((customer) => customer.email === email.toLowerCase()),
    contractOf: (customerId) => structuredClone(customerById(customerId).contract),
    usageOf: (customerId) => structuredClone(customerById(customerId).usage),
    switchPlan(customerId, plan) {
      const customer = customerById(customerId)
      const offer = offerById(plan)
      customer.contract = {
        ...customer.contract,
        plan: offer.name,
        planKey: offer.id,
        estimatedMonthly: offer.estimatedMonthly,
      }
      return structuredClone(customer.contract)
    },
    saveContactMessage: (message) => {
      messages.push(structuredClone(message))
      if (messages.length > MAX_STORED_MESSAGES) messages.shift()
    },
    contactMessages: () => structuredClone(messages),
  }
}
