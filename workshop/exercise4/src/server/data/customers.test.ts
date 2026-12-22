import { describe, expect, it } from 'vitest'
import type { UsageReading } from '../../data/usage'
import { customers } from './customers'

const RECENT_MONTH_NAMES = ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct']
const READINGS_PER_DAY = 96
const DAYS_OF_READINGS = [365, 245]
const FIRST_RECENT_MONTH = '2025-05'
const FIRST_READINGS = ['2024-11-01T00:00', '2025-03-01T00:00']

const total = (items: { kwh: number; cost: number }[], field: 'kwh' | 'cost') =>
  items.reduce((sum, item) => sum + item[field], 0)

const readingsFrom = (readings: UsageReading[], month: string) =>
  readings.filter(({ timestamp }) => timestamp >= month)

describe.each(
  customers.map((customer, index) => [customer.email, customer, FIRST_READINGS[index]] as const)
)('seed usage of %s', (_email, customer, firstReading) => {
  it('serves May to October as recent usage', () => {
    expect(customer.usage.map(({ month }) => month)).toEqual(RECENT_MONTH_NAMES)
  })

  it('has readings from its first day to the end of October 2025', () => {
    expect(customer.readings[0].timestamp).toBe(firstReading)
    expect(customer.readings.at(-1)?.timestamp).toBe('2025-10-31T23:45')
  })

  it('adds the readings of May to October up to the recent usage', () => {
    const recentReadings = readingsFrom(customer.readings, FIRST_RECENT_MONTH)

    expect(total(recentReadings, 'kwh')).toBeCloseTo(total(customer.usage, 'kwh'), 6)
    expect(total(recentReadings, 'cost')).toBeCloseTo(total(customer.usage, 'cost'), 6)
  })
})

it('gives the demo customer a year of readings and the second customer eight months', () => {
  expect(customers.map(({ readings }) => readings.length)).toEqual(
    DAYS_OF_READINGS.map((days) => days * READINGS_PER_DAY)
  )
})
