import { Link, useNavigate } from 'react-router-dom'
import { useSession } from '../../lib/session'

interface AuthControlProps {
  className: string
  onNavigate?: () => void
}

export function AuthControl({ className, onNavigate }: AuthControlProps) {
  const { status, logOut } = useSession()
  const navigate = useNavigate()

  const handleLogOut = async () => {
    onNavigate?.()
    navigate('/')
    await logOut()
  }

  if (status === 'loading') return null
  if (status === 'anonymous')
    return (
      <Link to="/login" className={className} onClick={onNavigate}>
        Log in
      </Link>
    )
  return (
    <button type="button" className={className} onClick={handleLogOut}>
      Log out
    </button>
  )
}
