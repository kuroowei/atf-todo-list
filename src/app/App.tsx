import { RouterProvider } from 'react-router-dom'
import ThemeToggle from '../components/common/ThemeToggle'
import { AuthProvider } from '../contexts/AuthContext'
import { router } from './router'

export default function App() {
  return (
    <AuthProvider>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-indigo-700 focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        Skip to main content
      </a>
      <RouterProvider router={router} />
      <ThemeToggle />
    </AuthProvider>
  )
}