import { offers, type Offer } from '../data/offers'
import type { Contract } from '../data/contract'
import type { UsageMonth } from '../data/usage'
import { contract, usage } from './data/customer'

export interface Store {
  offers(): Offer[]
  contract(): Contract
  usage(): UsageMonth[]
}

export const createStore = (): Store => ({
  offers: () => offers,
  contract: () => contract,
  usage: () => usage,
})
