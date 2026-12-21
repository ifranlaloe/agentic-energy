import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getSession, isApiErrorWithStatus, logIn, logOut } from './api'
import type { Credentials } from './validation'

type SessionStatus = 'loading' | 'anonymous' | 'authenticated'

interface Session {
  status: SessionStatus
  logIn: (credentials: Credentials) => Promise<void>
  logOut: () => Promise<void>
}

const SessionContext = createContext<Session | null>(null)

async function endSession(): Promise<void> {
  try {
    await logOut()
  } catch (error) {
    if (!isApiErrorWithStatus(error, 401)) throw error
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SessionStatus>('loading')

  useEffect(() => {
    getSession().then(
      ({ authenticated }) => setStatus(authenticated ? 'authenticated' : 'anonymous'),
      () => setStatus('anonymous')
    )
  }, [])

  const session = useMemo<Session>(
    () => ({
      status,
      logIn: async (credentials) => {
        await logIn(credentials)
        setStatus('authenticated')
      },
      logOut: async () => {
        await endSession()
        setStatus('anonymous')
      },
    }),
    [status]
  )

  return <SessionContext value={session}>{children}</SessionContext>
}

export function useSession(): Session {
  const session = useContext(SessionContext)
  if (!session) throw new Error('useSession must be used inside SessionProvider')
  return session
}
