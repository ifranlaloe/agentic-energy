import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container } from '../components/ui/Container'
import { PageHeader } from '../components/ui/PageHeader'
import { Card, CardBody } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Field, inputClass } from '../components/ui/Field'
import { MESSAGES } from '../data/messages'
import { isApiErrorWithStatus } from '../lib/api'
import { useSession } from '../lib/session'
import { useValidatedForm } from '../lib/useValidatedForm'
import { CONTACT_LIMITS } from '../data/contact'
import { loginSchema, PASSWORD_MAX_LENGTH, type Credentials } from '../lib/validation'

const EMPTY_CREDENTIALS = { email: '', password: '' }

const loginErrorMessage = (error: unknown): string => {
  if (isApiErrorWithStatus(error, 401)) return MESSAGES.invalidCredentials
  if (isApiErrorWithStatus(error, 429)) return MESSAGES.tooManyAttempts
  return MESSAGES.requestFailed
}

export function Login() {
  const session = useSession()
  const navigate = useNavigate()
  const [loginError, setLoginError] = useState<string>()
  const alertRef = useRef<HTMLParagraphElement>(null)

  const submitCredentials = async (credentials: Credentials) => {
    setLoginError(undefined)
    try {
      await session.logIn(credentials)
      navigate('/contract')
    } catch (error) {
      setLoginError(loginErrorMessage(error))
    }
  }

  const form = useValidatedForm(loginSchema, EMPTY_CREDENTIALS, submitCredentials)

  useEffect(() => {
    if (loginError) alertRef.current?.focus()
  }, [loginError])

  return (
    <div className="bg-slate-50 min-h-screen">
      <Container className="py-8 max-w-md">
        <PageHeader title="Log in" description="Log in to see your contract and switch plans." />
        <Card>
          <CardBody>
            <form ref={form.formRef} onSubmit={form.handleSubmit} noValidate className="space-y-4">
              {loginError && (
                <p
                  ref={alertRef}
                  role="alert"
                  tabIndex={-1}
                  className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
                >
                  {loginError}
                </p>
              )}
              <Field label="Email address" htmlFor="email" error={form.errors.email}>
                <input
                  type="email"
                  autoComplete="email"
                  maxLength={CONTACT_LIMITS.email}
                  className={inputClass}
                  {...form.register('email')}
                />
              </Field>
              <Field label="Password" htmlFor="password" error={form.errors.password}>
                <input
                  type="password"
                  autoComplete="current-password"
                  maxLength={PASSWORD_MAX_LENGTH}
                  className={inputClass}
                  {...form.register('password')}
                />
              </Field>
              <Button type="submit" disabled={form.submitting} className="w-full">
                {form.submitting ? 'Logging in…' : 'Log in'}
              </Button>
            </form>
          </CardBody>
        </Card>
      </Container>
    </div>
  )
}
