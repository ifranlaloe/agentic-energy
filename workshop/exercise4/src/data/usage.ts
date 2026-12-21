export interface UsageMonth {
  month: string
  kwh: number
  cost: number
}

export interface UsageHistoryMonth extends UsageMonth {
  year: number
}
