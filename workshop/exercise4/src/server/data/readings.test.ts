import { describe, expect, it } from 'vitest'
import type { UsageHistoryMonth, UsageReading } from '../../data/usage'
import { generateReadings } from './readings'

const LEAP_FEBRUARY: UsageHistoryMonth = { month: 'Feb', year: 2024, kwh: 250, cost: 160 }
const MARCH: UsageHistoryMonth = { month: 'Mar', year: 2024, kwh: 230, cost: 148 }
const READINGS_PER_DAY = 96
const QUARTER_HOUR_MS = 15 * 60 * 1000

const total = (readings: UsageReading[], field: 'kwh' | 'cost') =>
  readings.reduce((sum, reading) => sum + reading[field], 0)

const inMonth = (readings: UsageReading[], prefix: string) =>
  readings.filter(({ timestamp }) => timestamp.startsWith(prefix))

const averageAt = (readings: UsageReading[], hours: string[]) => {
  const matching = readings.filter(({ timestamp }) => hours.includes(timestamp.slice(11, 13)))
  return total(matching, 'kwh') / matching.length
}

describe('generateReadings', () => {
  it('gives every day of every month 96 readings', () => {
    const readings = generateReadings([LEAP_FEBRUARY, MARCH], 1)

    expect(readings).toHaveLength((29 + 31) * READINGS_PER_DAY)
  })

  it('steps a quarter hour at a time from the first to the last day', () => {
    const readings = generateReadings([LEAP_FEBRUARY, MARCH], 1)
    const times = readings.map(({ timestamp }) => Date.parse(`${timestamp}:00Z`))

    expect(readings[0].timestamp).toBe('2024-02-01T00:00')
    expect(readings.at(-1)?.timestamp).toBe('2024-03-31T23:45')
    expect(times.slice(1).map((time, index) => time - times[index])).toEqual(
      Array(times.length - 1).fill(QUARTER_HOUR_MS)
    )
  })

  it.each([
    ['2024-02', LEAP_FEBRUARY],
    ['2024-03', MARCH],
  ])('adds the readings of %s up to the monthly kWh and cost', (prefix, month) => {
    const readings = inMonth(generateReadings([LEAP_FEBRUARY, MARCH], 1), prefix)

    expect(total(readings, 'kwh')).toBeCloseTo(month.kwh, 6)
    expect(total(readings, 'cost')).toBeCloseTo(month.cost, 6)
  })

  it('uses more in the evening than at night', () => {
    const readings = generateReadings([MARCH], 1)

    expect(averageAt(readings, ['18', '19'])).toBeGreaterThan(averageAt(readings, ['02', '03']) * 3)
  })

  it('repeats exactly for the same seed and differs for another', () => {
    const first = generateReadings([MARCH], 1)

    expect(generateReadings([MARCH], 1)).toEqual(first)
    expect(generateReadings([MARCH], 2)).not.toEqual(first)
  })
})
