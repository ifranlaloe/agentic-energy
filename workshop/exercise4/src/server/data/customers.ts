import type { Contract } from '../../data/contract'
import type { UsageMonth } from '../../data/usage'

export interface CustomerRecord {
  id: string
  email: string
  passwordHash: string
  contract: Contract
  usage: UsageMonth[]
}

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
    usage: [
      { month: 'May', kwh: 186, cost: 106 },
      { month: 'Jun', kwh: 174, cost: 99 },
      { month: 'Jul', kwh: 198, cost: 112 },
      { month: 'Aug', kwh: 185, cost: 105 },
      { month: 'Sep', kwh: 210, cost: 119 },
      { month: 'Oct', kwh: 241, cost: 137 },
    ],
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
    usage: [
      { month: 'May', kwh: 142, cost: 84 },
      { month: 'Jun', kwh: 131, cost: 78 },
      { month: 'Jul', kwh: 150, cost: 89 },
      { month: 'Aug', kwh: 139, cost: 82 },
      { month: 'Sep', kwh: 167, cost: 98 },
      { month: 'Oct', kwh: 188, cost: 111 },
    ],
  },
]
