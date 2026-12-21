import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as api from '../lib/api'
import { renderWithSession } from '../test/renderWithSession'
import { DEMO_EMAIL, DEMO_LOGIN, DEMO_PASSPHRASE } from '../test/demoCustomer'
import { Login } from './Login'

vi.mock('../lib/api', async (importOriginal) => ({
  ...(await importOriginal<typeof api>()),
  getSession: vi.fn(),
  logIn: vi.fn(),
}))

beforeEach(() => {
  vi.mocked(api.getSession).mockResolvedValue({ authenticated: false })
  vi.mocked(api.logIn).mockReset()
})

async function submitLogin(email: string, password: string) {
  const user = userEvent.setup()
  renderWithSession(<Login />, '/login')
  if (email) await user.type(screen.getByLabelText('Email address'), email)
  if (password) await user.type(screen.getByLabelText('Password'), password)
  await user.click(screen.getByRole('button', { name: 'Log in' }))
}

it('[AC-2] sends the credentials and lands on My contract', async () => {
  vi.mocked(api.logIn).mockResolvedValue()

  await submitLogin(DEMO_EMAIL, DEMO_PASSPHRASE)

  expect(api.logIn).toHaveBeenCalledWith(DEMO_LOGIN)
  expect(await screen.findByRole('heading', { name: 'My contract' })).toBeVisible()
})

it('[AC-2] logs in with the keyboard alone', async () => {
  const user = userEvent.setup()
  vi.mocked(api.logIn).mockResolvedValue()
  renderWithSession(<Login />, '/login')

  await user.tab()
  await user.keyboard(DEMO_EMAIL)
  await user.tab()
  await user.keyboard(DEMO_PASSPHRASE)
  await user.keyboard('{Enter}')

  expect(api.logIn).toHaveBeenCalledWith(DEMO_LOGIN)
  expect(await screen.findByRole('heading', { name: 'My contract' })).toBeVisible()
})

it('[AC-3] shows one generic message and moves focus to it', async () => {
  vi.mocked(api.logIn).mockRejectedValue(new api.ApiError(401))

  await submitLogin(DEMO_EMAIL, 'wrong-password')

  const alert = await screen.findByRole('alert')
  expect(alert).toHaveTextContent('Email or password is incorrect')
  expect(alert).toHaveFocus()
})

describe('[AC-5] validates login input before sending', () => {
  it.each([
    [
      'an email without an @',
      'demo.northwind.example',
      'secret-pass',
      'Email address',
      /name@example.com/,
    ],
    ['an empty password', DEMO_EMAIL, '', 'Password', /Enter your password/],
  ])('%s', async (_case, email, password, label, message) => {
    await submitLogin(email, password)

    expect(api.logIn).not.toHaveBeenCalled()
    expect(screen.getByText(message)).toBeVisible()
    expect(screen.getByLabelText(label)).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText(label)).toHaveFocus()
  })
})

it('[AC-7] tells the customer to wait after too many attempts', async () => {
  vi.mocked(api.logIn).mockRejectedValue(new api.ApiError(429))

  await submitLogin(DEMO_EMAIL, DEMO_PASSPHRASE)

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Too many attempts. Try again in 15 minutes.'
  )
})

it('[AC-21] shows a retry message when the login request fails', async () => {
  vi.mocked(api.logIn).mockRejectedValue(new api.ApiError(500))

  await submitLogin(DEMO_EMAIL, DEMO_PASSPHRASE)

  expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong')
  expect(screen.getByLabelText('Email address')).toHaveValue(DEMO_EMAIL)
})
