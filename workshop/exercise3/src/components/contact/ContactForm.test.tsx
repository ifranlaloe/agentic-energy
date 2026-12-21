import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it, vi } from 'vitest'
import * as api from '../../lib/api'
import { ContactForm } from './ContactForm'

vi.mock('../../lib/api', async (importOriginal) => ({
  ...(await importOriginal<typeof api>()),
  sendContactMessage: vi.fn(),
}))

beforeEach(() => {
  vi.mocked(api.sendContactMessage).mockReset()
})

async function fillValidForm(message = 'We move on 1 March.') {
  const user = userEvent.setup()
  render(<ContactForm />)
  await user.type(screen.getByLabelText('First name'), '  Emma  ')
  await user.type(screen.getByLabelText('Last name'), 'van der Berg')
  await user.type(screen.getByLabelText('Email address'), 'emma@example.com')
  await user.selectOptions(screen.getByLabelText('Subject'), 'Moving home')
  await user.click(screen.getByLabelText('Message'))
  await user.paste(message)
  return user
}

const sendButton = () => screen.getByRole('button', { name: 'Send message' })

it('[AC-17] shows every field error for an empty form and focuses the first field', async () => {
  const user = userEvent.setup()
  render(<ContactForm />)

  await user.click(sendButton())

  expect(api.sendContactMessage).not.toHaveBeenCalled()
  for (const error of [
    'Enter your first name',
    'Enter your last name',
    'Enter an email address like name@example.com',
    'Choose a subject',
    'Enter a message',
  ]) {
    expect(screen.getByText(error)).toBeVisible()
  }
  expect(screen.getByLabelText('First name')).toHaveFocus()
  expect(screen.getByLabelText('First name')).toHaveAccessibleDescription('Enter your first name')
})

it('[AC-18] rejects a message of 2001 characters', async () => {
  const user = await fillValidForm()

  fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'm'.repeat(2001) } })
  await user.click(sendButton())

  expect(screen.getByText('Keep your message under 2000 characters')).toBeVisible()
  expect(api.sendContactMessage).not.toHaveBeenCalled()
})

it('[AC-18] accepts a message of exactly 2000 characters', async () => {
  vi.mocked(api.sendContactMessage).mockResolvedValue()
  const user = await fillValidForm('m'.repeat(2000))

  await user.click(sendButton())

  expect(api.sendContactMessage).toHaveBeenCalledWith(
    expect.objectContaining({ message: 'm'.repeat(2000) })
  )
})

it('[AC-19] sends the trimmed values and confirms', async () => {
  vi.mocked(api.sendContactMessage).mockResolvedValue()
  const user = await fillValidForm()

  await user.click(sendButton())

  expect(api.sendContactMessage).toHaveBeenCalledWith({
    firstName: 'Emma',
    lastName: 'van der Berg',
    email: 'emma@example.com',
    subject: 'Moving home',
    message: 'We move on 1 March.',
  })
  expect(await screen.findByRole('status')).toHaveTextContent('Message sent')
})

it('[AC-21] shows a retry message and keeps the input when sending fails', async () => {
  vi.mocked(api.sendContactMessage).mockRejectedValue(new api.ApiError(500))
  const user = await fillValidForm()

  await user.click(sendButton())

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Something went wrong. Please try again.'
  )
  expect(screen.getByLabelText('Last name')).toHaveValue('van der Berg')
})
