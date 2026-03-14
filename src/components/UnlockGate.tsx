import { useAuth } from '../context/AuthContext'
import { useAutoLock } from '../hooks/useAutoLock'
import UnlockPage from '../pages/UnlockPage'

export function UnlockGate({ children }: { children: React.ReactNode }) {
  const { isUnlocked, hasPIN } = useAuth()
  useAutoLock()

  if (hasPIN && !isUnlocked) {
    return <UnlockPage />
  }

  return <>{children}</>
}
