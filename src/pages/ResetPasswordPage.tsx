import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { CircleCheck, LoaderCircle } from 'lucide-react'
import AuthLayout from '../components/layout/AuthLayout'
import LoadingScreen from '../components/common/LoadingScreen'
import { useAuth } from '../hooks/useAuth'
import { updatePassword } from '../services/authService'
import {
  PASSWORD_MIN_LENGTH,
  validateConfirmPassword,
  validatePassword,
} from '../utils/validation'

const linkClass =
  'font-medium text-indigo-600 hover:text-indigo-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500'

const buttonLinkClass =
  'flex h-11 w-full items-center justify-center rounded-lg bg-indigo-600 px-4 text-base font-medium text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 active:bg-indigo-800'

const inputClass =
  'block h-11 w-full rounded-lg border border-slate-300 px-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-slate-100'

export default function ResetPasswordPage() {
  const { user, loading } = useAuth()

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [confirmError, setConfirmError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    const nextPasswordError = validatePassword(password)
    const nextConfirmError = validateConfirmPassword(password, confirm)
    setPasswordError(nextPasswordError)
    setConfirmError(nextConfirmError)
    setFormError(null)
    if (nextPasswordError || nextConfirmError) return

    setSubmitting(true)
    try {
      await updatePassword(password)
      setDone(true)
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <LoadingScreen label="Checking your reset link..." />

  if (!user) {
    return (
      <AuthLayout
        title="Reset link not valid"
        subtitle="This link is invalid or has expired."
        footer={
          <Link to="/login" className={linkClass}>
            Back to log in
          </Link>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Reset links work only once and expire after a short time. Request a new
            link to continue.
          </p>
          <Link to="/forgot-password" className={buttonLinkClass}>
            Request a new link
          </Link>
        </div>
      </AuthLayout>
    )
  }

  if (done) {
    return (
      <AuthLayout
        title="Password updated"
        subtitle="Your password has been changed."
        footer={null}
      >
        <div role="status" className="flex flex-col items-center gap-4 text-center">
          <CircleCheck className="h-10 w-10 text-green-600" aria-hidden="true" />
          <p className="text-sm text-slate-600">
            You can now use your new password the next time you log in.
          </p>
          <Link to="/dashboard" className={buttonLinkClass}>
            Go to dashboard
          </Link>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Choose a new password for your TaskFlow account."
      footer={null}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {formError}
          </div>
        )}

        <div>
          <label
            htmlFor="new-password"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            New password
          </label>
          <input
            id="new-password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-invalid={passwordError ? true : undefined}
            aria-describedby={passwordError ? 'new-password-error' : 'new-password-hint'}
            disabled={submitting}
            className={inputClass}
            placeholder="New password"
          />
          {passwordError ? (
            <p id="new-password-error" className="mt-1 text-sm text-red-600">
              {passwordError}
            </p>
          ) : (
            <p id="new-password-hint" className="mt-1 text-sm text-slate-500">
              At least {PASSWORD_MIN_LENGTH} characters, with a letter and a number.
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="confirm-new-password"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Confirm new password
          </label>
          <input
            id="confirm-new-password"
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            aria-invalid={confirmError ? true : undefined}
            aria-describedby={confirmError ? 'confirm-new-password-error' : undefined}
            disabled={submitting}
            className={inputClass}
            placeholder="Repeat the new password"
          />
          {confirmError && (
            <p id="confirm-new-password-error" className="mt-1 text-sm text-red-600">
              {confirmError}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-base font-medium text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 active:bg-indigo-800 disabled:cursor-not-allowed disabled:bg-indigo-400"
        >
          {submitting && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {submitting ? 'Saving...' : 'Update password'}
        </button>
      </form>
    </AuthLayout>
  )
}