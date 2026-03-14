import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()

  if (!user || user.role !== 'admin') {
    return <Navigate to="/vault" replace />
  }

  return <>{children}</>
}
