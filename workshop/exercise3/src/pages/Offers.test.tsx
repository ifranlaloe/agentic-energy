import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, expect, it, vi } from 'vitest'
import * as api from '../lib/api'
import { offers } from '../data/offers'
import { demoContract } from '../test/renderWithSession'
import { Offers } from './Offers'

vi.mock('../lib/api', async (importOriginal) => ({
  ...(await importOriginal<typeof api>()),
  getOffers: vi.fn(),
  switchPlan: vi.fn(),
}))

beforeEach(() => {
  vi.mocked(api.getOffers).mockResolvedValue(offers)
  vi.mocked(api.switchPlan).mockReset()
  Element.prototype.scrollIntoView = vi.fn()
})

async function confirmGroen() {
  const user = userEvent.setup()
  render(
    <MemoryRouter>
      <Offers />
    </MemoryRouter>
  )
  const [, , groen] = await screen.findAllByRole('button', { name: 'Choose this plan' })
  await user.click(groen)
  await user.click(screen.getByRole('button', { name: 'Confirm selection' }))
}

it('[AC-14] asks a logged-out visitor to log in to switch', async () => {
  vi.mocked(api.switchPlan).mockRejectedValue(new api.ApiError(401))

  await confirmGroen()

  expect(await screen.findByRole('alert')).toHaveTextContent('Log in to switch your plan')
  expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/login')
})

it('[AC-15] confirms the switch after the backend accepts it', async () => {
  vi.mocked(api.switchPlan).mockResolvedValue({ ...demoContract, plan: 'Groen', planKey: 'groen' })

  await confirmGroen()

  expect(api.switchPlan).toHaveBeenCalledWith('groen')
  expect(await screen.findByRole('heading', { name: "You've chosen Groen" })).toBeVisible()
})

it('[AC-21] shows a retry message when the switch fails and keeps the selection', async () => {
  vi.mocked(api.switchPlan).mockRejectedValue(new api.ApiError(500))

  await confirmGroen()

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Something went wrong. Please try again.'
  )
  expect(screen.getByText("You've selected")).toHaveTextContent('Groen')
})
