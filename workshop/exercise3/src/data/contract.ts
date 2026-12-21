export interface Contract {
  customerName: string
  accountNumber: string
  address: string
  plan: string
  planKey: string
  startDate: string
  endDate: string | null
  estimatedMonthly: number
  meterNumber: string
}
