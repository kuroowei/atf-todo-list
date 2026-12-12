import { RouterProvider } from 'react-router-dom'
import ThemeToggle from '../components/common/ThemeToggle'
import { AuthProvider } from '../contexts/AuthContext'
import { router } from './router'

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
      <ThemeToggle />
    </AuthProvider>
  )
}