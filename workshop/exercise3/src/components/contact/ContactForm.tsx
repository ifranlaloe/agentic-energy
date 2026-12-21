import { useState } from 'react'
import { CheckCircle } from 'lucide-react'
import { Button } from '../ui/Button'
import { Field, inputClass, selectClass, textareaClass } from '../ui/Field'
import { CONTACT_LIMITS, CONTACT_SUBJECTS } from '../../data/contact'
import { MESSAGES } from '../../data/messages'
import { sendContactMessage } from '../../lib/api'
import { useValidatedForm } from '../../lib/useValidatedForm'
import { contactSchema, type ContactMessage } from '../../lib/validation'

const EMPTY_MESSAGE = { firstName: '', lastName: '', email: '', subject: '', message: '' }

export function ContactForm() {
  const [sent, setSent] = useState(false)
  const [requestFailed, setRequestFailed] = useState(false)

  const submitMessage = async (message: ContactMessage) => {
    setRequestFailed(false)
    try {
      await sendContactMessage(message)
      form.reset()
      setSent(true)
    } catch {
      setRequestFailed(true)
    }
  }

  const form = useValidatedForm(contactSchema, EMPTY_MESSAGE, submitMessage)

  if (sent)
    return (
      <div role="status" className="py-10 text-center">
        <CheckCircle className="h-12 w-12 text-emerald-500 mx-auto mb-3" />
        <p className="font-semibold text-slate-900 text-lg">Message sent</p>
        <p className="text-slate-500 mt-1 text-sm">
          We'll get back to you within one business day.
        </p>
        <button
          type="button"
          className="mt-5 text-sm text-brand-600 hover:underline"
          onClick={() => setSent(false)}
        >
          Send another message
        </button>
      </div>
    )

  return (
    <form ref={form.formRef} onSubmit={form.handleSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="First name" htmlFor="firstName" error={form.errors.firstName}>
          <input
            type="text"
            autoComplete="given-name"
            maxLength={CONTACT_LIMITS.name}
            placeholder="Emma"
            className={inputClass}
            {...form.register('firstName')}
          />
        </Field>
        <Field label="Last name" htmlFor="lastName" error={form.errors.lastName}>
          <input
            type="text"
            autoComplete="family-name"
            maxLength={CONTACT_LIMITS.name}
            placeholder="van der Berg"
            className={inputClass}
            {...form.register('lastName')}
          />
        </Field>
      </div>

      <Field label="Email address" htmlFor="email" error={form.errors.email}>
        <input
          type="email"
          autoComplete="email"
          maxLength={CONTACT_LIMITS.email}
          placeholder="emma@example.com"
          className={inputClass}
          {...form.register('email')}
        />
      </Field>

      <Field label="Subject" htmlFor="subject" error={form.errors.subject}>
        <select className={selectClass} {...form.register('subject')}>
          <option value="" disabled>
            Choose a subject…
          </option>
          {CONTACT_SUBJECTS.map((subject) => (
            <option key={subject}>{subject}</option>
          ))}
        </select>
      </Field>

      <Field label="Message" htmlFor="message" error={form.errors.message}>
        <textarea
          rows={4}
          maxLength={CONTACT_LIMITS.message}
          placeholder="How can we help you?"
          className={textareaClass}
          {...form.register('message')}
        />
      </Field>

      {requestFailed && (
        <p role="alert" className="text-sm text-red-700">
          {MESSAGES.requestFailed}
        </p>
      )}

      <Button type="submit" disabled={form.submitting}>
        {form.submitting ? 'Sending…' : 'Send message'}
      </Button>
    </form>
  )
}
