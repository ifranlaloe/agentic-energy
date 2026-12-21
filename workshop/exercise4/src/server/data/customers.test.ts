import { describe, expect, it } from 'vitest'
import { customers } from './customers'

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
const RECENT_MONTH_NAMES = ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct']

const monthIndex = ({ month, year }: { month: string; year: number }) =>
  year * MONTH_NAMES.length + MONTH_NAMES.indexOf(month)

describe.each(customers.map((customer) => [customer.email, customer] as const))(
  'seed usage of %s',
  (_email, customer) => {
    it('lists one month after the other up to October 2025', () => {
      const indexes = customer.history.map(monthIndex)

      expect(indexes).toEqual(indexes.map((_, offset) => indexes[0] + offset))
      expect(indexes.at(-1)).toBe(monthIndex({ month: 'Oct', year: 2025 }))
    })

    it('serves May to October as recent usage', () => {
      expect(customer.usage.map(({ month }) => month)).toEqual(RECENT_MONTH_NAMES)
    })
  }
)

it('gives the demo customer 24 months and the second customer 8', () => {
  expect(customers.map(({ history }) => history.length)).toEqual([24, 8])
})
