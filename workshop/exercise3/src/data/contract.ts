import type { PlanKey } from './offers'

export interface Contract {
  customerName: string
  accountNumber: string
  address: string
  plan: string
  planKey: PlanKey
  startDate: string
  endDate: string | null
  estimatedMonthly: number
  meterNumber: string
}
