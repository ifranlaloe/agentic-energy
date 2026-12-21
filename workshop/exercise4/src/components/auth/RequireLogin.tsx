import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { Container } from '../ui/Container'
import { Skeleton } from '../ui/Skeleton'
import { useSession } from '../../lib/session'

export function RequireLogin({ children }: { children: ReactNode }) {
  const { status } = useSession()

  if (status === 'anonymous') return <Navigate to="/login" replace />
  if (status === 'loading')
    return (
      <Container className="py-8" aria-busy="true">
        <Skeleton className="h-40 w-full" />
      </Container>
    )
  return children
}
