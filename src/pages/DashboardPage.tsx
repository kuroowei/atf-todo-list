import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CircleCheck, ListPlus, LoaderCircle, LogOut } from 'lucide-react'
import CreateListForm from '../components/lists/CreateListForm'
import ListCard from '../components/lists/ListCard'
import { useAuth } from '../hooks/useAuth'
import { useLists } from '../hooks/useLists'
import { signOut } from '../services/authService'

export default function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { lists, loading, error, refresh, create } = useLists()
  const [loggingOut, setLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState<string | null>(null)

  async function handleLogout() {
    if (loggingOut) return
    setLoggingOut(true)
    setLogoutError(null)
    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch (err) {
      setLogoutError(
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

      <main id="main-content" className="mx-auto max-w-5xl px-4 py-8">
        {logoutError && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {logoutError}
          </div>
        )}

        <h1 className="text-2xl font-semibold text-slate-900">Welcome to TaskFlow</h1>
        <p className="mt-1 text-sm text-slate-600">
          Organise your work into lists and keep track of what is still open.
        </p>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <CreateListForm onCreate={create} />
        </section>

        <section className="mt-8" aria-labelledby="your-lists-heading">
          <h2 id="your-lists-heading" className="text-lg font-semibold text-slate-900">
            Your lists
          </h2>

          {loading && (
            <div
              className="mt-4 flex items-center gap-2 text-sm text-slate-500"
              role="status"
              aria-live="polite"
            >
              <LoaderCircle className="h-4 w-4 animate-spin text-indigo-600" aria-hidden="true" />
              Loading your lists...
            </div>
          )}

          {!loading && error && (
            <div
              role="alert"
              className="mt-4 flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={() => void refresh()}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-red-300 bg-white px-3 text-sm font-medium text-red-700 transition hover:bg-red-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && lists.length === 0 && (
            <div className="mt-4 flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center">
              <ListPlus className="h-10 w-10 text-slate-400" aria-hidden="true" />
              <p className="mt-3 text-base font-medium text-slate-900">No lists yet</p>
              <p className="mt-1 max-w-sm text-sm text-slate-600">
                Create your first list above to start adding tasks.
              </p>
            </div>
          )}

          {!loading && !error && lists.length > 0 && (
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {lists.map((list) => (
                <li key={list.id}>
                  <ListCard list={list} shared={list.user_id !== user?.id} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  )
}