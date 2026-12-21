import type { Contract } from '../../data/contract'
import type { UsageHistoryMonth, UsageMonth } from '../../data/usage'

export interface CustomerRecord {
  id: string
  email: string
  passwordHash: string
  contract: Contract
  usage: UsageMonth[]
  history: UsageHistoryMonth[]
}

const RECENT_MONTHS = 6

const recentUsage = (history: UsageHistoryMonth[]): UsageMonth[] =>
  history.slice(-RECENT_MONTHS).map(({ month, kwh, cost }) => ({ month, kwh, cost }))

const demoHistory: UsageHistoryMonth[] = [
  { month: 'Nov', year: 2023, kwh: 228, cost: 150 },
  { month: 'Dec', year: 2023, kwh: 262, cost: 178 },
  { month: 'Jan', year: 2024, kwh: 275, cost: 184 },
  { month: 'Feb', year: 2024, kwh: 251, cost: 163 },
  { month: 'Mar', year: 2024, kwh: 232, cost: 148 },
  { month: 'Apr', year: 2024, kwh: 205, cost: 127 },
  { month: 'May', year: 2024, kwh: 178, cost: 109 },
  { month: 'Jun', year: 2024, kwh: 165, cost: 99 },
  { month: 'Jul', year: 2024, kwh: 181, cost: 112 },
  { month: 'Aug', year: 2024, kwh: 176, cost: 111 },
  { month: 'Sep', year: 2024, kwh: 192, cost: 123 },
  { month: 'Oct', year: 2024, kwh: 208, cost: 135 },
  { month: 'Nov', year: 2024, kwh: 236, cost: 156 },
  { month: 'Dec', year: 2024, kwh: 270, cost: 181 },
  { month: 'Jan', year: 2025, kwh: 281, cost: 160 },
  { month: 'Feb', year: 2025, kwh: 255, cost: 145 },
  { month: 'Mar', year: 2025, kwh: 229, cost: 130 },
  { month: 'Apr', year: 2025, kwh: 204, cost: 116 },
  { month: 'May', year: 2025, kwh: 186, cost: 106 },
  { month: 'Jun', year: 2025, kwh: 174, cost: 99 },
  { month: 'Jul', year: 2025, kwh: 198, cost: 112 },
  { month: 'Aug', year: 2025, kwh: 185, cost: 105 },
  { month: 'Sep', year: 2025, kwh: 210, cost: 119 },
  { month: 'Oct', year: 2025, kwh: 241, cost: 137 },
]

const secondHistory: UsageHistoryMonth[] = [
  { month: 'Mar', year: 2025, kwh: 160, cost: 95 },
  { month: 'Apr', year: 2025, kwh: 148, cost: 88 },
  { month: 'May', year: 2025, kwh: 142, cost: 84 },
  { month: 'Jun', year: 2025, kwh: 131, cost: 78 },
  { month: 'Jul', year: 2025, kwh: 150, cost: 89 },
  { month: 'Aug', year: 2025, kwh: 139, cost: 82 },
  { month: 'Sep', year: 2025, kwh: 167, cost: 98 },
  { month: 'Oct', year: 2025, kwh: 188, cost: 111 },
]

export const customers: readonly CustomerRecord[] = [
  {
    id: 'cus_7f3a9c',
    email: 'demo@northwind.example',
    passwordHash:
      'fdc690c4c97d0c154da3c20528a57f38:b9ea75a0842cdc2f2a2ff70ea5db9d6981d6915eaa5a221888000870948885cd401b2395ef7f993d4ab5e441bf28144256fa68e3af9a9fe2d51647a1abfd136c',
    contract: {
      customerName: 'A. van der Berg',
      accountNumber: 'NW-2025-04891',
      address: 'Hoofdstraat 42, 1234 AB Amsterdam',
      plan: 'Zeker',
      planKey: 'zeker',
      startDate: '1 January 2025',
      endDate: '31 December 2025',
      estimatedMonthly: 129,
      meterNumber: 'EAN 871234567890123456',
    },
    usage: recentUsage(demoHistory),
    history: demoHistory,
  },
  {
    id: 'cus_2b81e4',
    email: 'j.de.vries@northwind.example',
    passwordHash:
      'd7832293aada8e3a665415a8573e1c62:532c2ffc4e2b7e7ba8e3b9950d86a47cebd37d4309ddaedaa78417cf8e50298fb33dfb3da5cb11f5916af817f7be1b4a816a2ef4345399501079cec1dbeec6a4',
    contract: {
      customerName: 'J. de Vries',
      accountNumber: 'NW-2025-07312',
      address: 'Kerkweg 7, 3511 AA Utrecht',
      plan: 'Flex',
      planKey: 'flex',
      startDate: '1 March 2025',
      endDate: null,
      estimatedMonthly: 138,
      meterNumber: 'EAN 871234567890654321',
    },
    usage: recentUsage(secondHistory),
    history: secondHistory,
  },
]
