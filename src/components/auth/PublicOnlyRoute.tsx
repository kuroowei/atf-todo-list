import { Navigate, Outlet } from 'react-router-dom'
import LoadingScreen from '../common/LoadingScreen'
import { useAuth } from '../../hooks/useAuth'

export default function PublicOnlyRoute() {
  const { user, loading } = useAuth()

  if (loading) return <LoadingScreen label="Checking your session..." />

  if (user) return <Navigate to="/dashboard" replace />

  return <Outlet />
}
