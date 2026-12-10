import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CircleCheck, LoaderCircle, LogOut } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { signOut } from '../services/authService'

export default function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loggingOut, setLoggingOut] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleLogout() {
    if (loggingOut) return
    setLoggingOut(true)
    setError(null)
    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not log out. Please try again.',
      )
      setLoggingOut(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2">
            <CircleCheck className="h-6 w-6 text-indigo-600" aria-hidden="true" />
            <span className="text-lg font-bold text-slate-900">TaskFlow</span>
          </div>
          <div className="flex min-w-0 items-center gap-3">
            <span className="hidden max-w-[16rem] truncate text-sm text-slate-600 sm:block">
              {user?.email}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 active:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loggingOut ? (
                <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogOut className="h-4 w-4" aria-hidden="true" />
              )}
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {error}
          </div>
        )}
        <h1 className="text-2xl font-semibold text-slate-900">Welcome to TaskFlow</h1>
        <p className="mt-1 text-sm text-slate-600">
          Signed in as {user?.email}. Your lists will appear here.
        </p>
      </main>
    </div>
  )
}