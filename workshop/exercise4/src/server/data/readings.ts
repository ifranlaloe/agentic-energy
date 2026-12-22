import type { UsageHistoryMonth, UsageReading } from '../../data/usage'

interface WeightedSlot {
  timestamp: string
  weight: number
}

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]
const READINGS_PER_HOUR = 4
const READINGS_PER_DAY = 24 * READINGS_PER_HOUR
const WATT_HOURS_PER_KWH = 1000
const COST_UNITS_PER_EURO = 10_000
const WEEKEND_DAYS = [0, 6]
const DAY_FACTOR_RANGE = { min: 0.85, spread: 0.3 }
const READING_NOISE = 0.2

const WEEKDAY_SHAPE = [
  0.35, 0.3, 0.3, 0.3, 0.32, 0.45, 0.8, 1.2, 1.0, 0.7, 0.6, 0.6, 0.7, 0.65, 0.6, 0.65, 0.9, 1.4,
  1.7, 1.6, 1.3, 1.0, 0.7, 0.45,
]
const WEEKEND_SHAPE = [
  0.35, 0.32, 0.3, 0.3, 0.3, 0.35, 0.45, 0.7, 1.0, 1.1, 1.0, 1.0, 1.1, 1.0, 0.9, 0.9, 1.0, 1.3, 1.6,
  1.5, 1.3, 1.0, 0.7, 0.45,
]

const sum = (values: readonly number[]): number => values.reduce((total, value) => total + value, 0)

const pad = (value: number): string => String(value).padStart(2, '0')

const seededRandom = (seed: number): (() => number) => {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state)
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
  }
}

const apportion = (total: number, weights: readonly number[]): number[] => {
  const weightSum = sum(weights)
  const quotas = weights.map((weight) => (total * weight) / weightSum)
  const floors = quotas.map(Math.floor)
  const leftover = total - sum(floors)
  const byRemainder = quotas
    .map((_, index) => index)
    .sort((a, b) => quotas[b] - floors[b] - (quotas[a] - floors[a]) || a - b)
  const winners = new Set(byRemainder.slice(0, leftover))
  return floors.map((floor, index) => (winners.has(index) ? floor + 1 : floor))
}

const profileAt = (shape: readonly number[], quarter: number): number => {
  const hour = Math.floor(quarter / READINGS_PER_HOUR)
  const progress = (quarter % READINGS_PER_HOUR) / READINGS_PER_HOUR
  return shape[hour] + (shape[(hour + 1) % shape.length] - shape[hour]) * progress
}

const timestampOf = (year: number, monthIndex: number, day: number, quarter: number): string =>
  `${year}-${pad(monthIndex + 1)}-${pad(day)}T${pad(Math.floor(quarter / READINGS_PER_HOUR))}:${pad((quarter % READINGS_PER_HOUR) * 15)}`

const daysInMonth = (year: number, monthIndex: number): number =>
  new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate()

const isWeekend = (year: number, monthIndex: number, day: number): boolean =>
  WEEKEND_DAYS.includes(new Date(Date.UTC(year, monthIndex, day)).getUTCDay())

const slotsOfDay = (
  year: number,
  monthIndex: number,
  day: number,
  random: () => number
): WeightedSlot[] => {
  const shape = isWeekend(year, monthIndex, day) ? WEEKEND_SHAPE : WEEKDAY_SHAPE
  const dayFactor = DAY_FACTOR_RANGE.min + random() * DAY_FACTOR_RANGE.spread
  return Array.from({ length: READINGS_PER_DAY }, (_, quarter) => ({
    timestamp: timestampOf(year, monthIndex, day, quarter),
    weight:
      profileAt(shape, quarter) * dayFactor * (1 - READING_NOISE + 2 * READING_NOISE * random()),
  }))
}

const readingsOfMonth = (
  { month, year, kwh, cost }: UsageHistoryMonth,
  random: () => number
): UsageReading[] => {
  const monthIndex = MONTH_NAMES.indexOf(month)
  const days = Array.from({ length: daysInMonth(year, monthIndex) }, (_, offset) => offset + 1)
  const slots = days.flatMap((day) => slotsOfDay(year, monthIndex, day, random))
  const wattHours = apportion(
    kwh * WATT_HOURS_PER_KWH,
    slots.map(({ weight }) => weight)
  )
  const costUnits = apportion(cost * COST_UNITS_PER_EURO, wattHours)
  return slots.map(({ timestamp }, index) => ({
    timestamp,
    kwh: wattHours[index] / WATT_HOURS_PER_KWH,
    cost: costUnits[index] / COST_UNITS_PER_EURO,
  }))
}

export const generateReadings = (
  months: readonly UsageHistoryMonth[],
  seed: number
): UsageReading[] => {
  const random = seededRandom(seed)
  return months.flatMap((month) => readingsOfMonth(month, random))
}
