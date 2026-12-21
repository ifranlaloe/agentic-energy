import type { Contract } from '../../data/contract'
import type { UsageMonth } from '../../data/usage'

export const contract: Contract = {
  customerName: 'A. van der Berg',
  accountNumber: 'NW-2025-04891',
  address: 'Hoofdstraat 42, 1234 AB Amsterdam',
  plan: 'Zeker',
  planKey: 'zeker',
  startDate: '1 January 2025',
  endDate: '31 December 2025',
  estimatedMonthly: 129,
  meterNumber: 'EAN 871234567890123456',
}

export const usage: UsageMonth[] = [
  { month: 'May', kwh: 186, cost: 106 },
  { month: 'Jun', kwh: 174, cost: 99 },
  { month: 'Jul', kwh: 198, cost: 112 },
  { month: 'Aug', kwh: 185, cost: 105 },
  { month: 'Sep', kwh: 210, cost: 119 },
  { month: 'Oct', kwh: 241, cost: 137 },
]
