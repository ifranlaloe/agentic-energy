import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it, vi } from 'vitest'
import * as api from './lib/api'
import { demoContract } from './test/renderWithSession'
import { DEMO_EMAIL, DEMO_PASSPHRASE } from './test/demoCustomer'
import { App } from './App'

vi.mock('./lib/api', async (importOriginal) => ({
  ...(await importOriginal<typeof api>()),
  getSession: vi.fn(),
  getOffers: vi.fn(),
  getContract: vi.fn(),
  getRecentUsage: vi.fn(),
  logIn: vi.fn(),
  logOut: vi.fn(),
}))

beforeEach(() => {
  vi.mocked(api.getOffers).mockResolvedValue([])
  vi.mocked(api.getContract).mockResolvedValue(demoContract)
  vi.mocked(api.getRecentUsage).mockResolvedValue([])
})

const renderAt = (path: string) => {
  window.history.pushState({}, '', path)
  render(<App />)
}

it('[AC-9] redirects a logged-out visitor from My contract to the login page', async () => {
  vi.mocked(api.getSession).mockResolvedValue({ authenticated: false })

  renderAt('/contract')

  expect(await screen.findByRole('heading', { name: 'Log in' })).toBeVisible()
  expect(window.location.pathname).toBe('/login')
  expect(api.getContract).not.toHaveBeenCalled()
})

it('[AC-2] shows the account holder on My contract after logging in', async () => {
  const user = userEvent.setup()
  vi.mocked(api.getSession).mockResolvedValue({ authenticated: false })
  vi.mocked(api.logIn).mockResolvedValue()
  renderAt('/login')

  await user.type(await screen.findByLabelText('Email address'), DEMO_EMAIL)
  await user.type(screen.getByLabelText('Password'), DEMO_PASSPHRASE)
  await user.click(screen.getByRole('button', { name: 'Log in' }))

  expect(await screen.findByText('A. van der Berg')).toBeVisible()
  expect(window.location.pathname).toBe('/contract')
})

it('[AC-13] logs out from the header and lands on the home page', async () => {
  const user = userEvent.setup()
  vi.mocked(api.getSession).mockResolvedValue({ authenticated: true })
  vi.mocked(api.logOut).mockResolvedValue()
  renderAt('/contract')

  await user.click(await screen.findByRole('button', { name: 'Log out' }))

  expect(api.logOut).toHaveBeenCalled()
  expect(await screen.findByRole('link', { name: 'Log in' })).toBeVisible()
  expect(window.location.pathname).toBe('/')
})

it('[AC-10] shows a message when the contract cannot be loaded', async () => {
  vi.mocked(api.getSession).mockResolvedValue({ authenticated: true })
  vi.mocked(api.getContract).mockRejectedValue(new api.ApiError(401))

  renderAt('/contract')

  expect(await screen.findByRole('alert')).toHaveTextContent('Your contract could not be loaded.')
  expect(screen.queryByText('A. van der Berg')).not.toBeInTheDocument()
})
