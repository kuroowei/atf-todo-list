import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { LoaderCircle, MailCheck } from 'lucide-react'
import AuthLayout from '../components/layout/AuthLayout'
import { requestPasswordReset } from '../services/authService'
import { validateEmail } from '../utils/validation'

const linkClass =
  'font-medium text-indigo-600 hover:text-indigo-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    const nextEmailError = validateEmail(email)
    setEmailError(nextEmailError)
    setFormError(null)
    if (nextEmailError) return

    setSubmitting(true)
    try {
      await requestPasswordReset(email)
      setSentTo(email.trim())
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

  const footer = (
    <>
      Remembered it?{' '}
      <Link to="/login" className={linkClass}>
        Back to log in
      </Link>
    </>
  )

  if (sentTo) {
    return (
      <AuthLayout
        title="Check your email"
        subtitle="Your reset request has been received."
        footer={footer}
      >
        <div role="status" className="flex flex-col items-center gap-3 text-center">
          <MailCheck className="h-10 w-10 text-indigo-600" aria-hidden="true" />
          <p className="text-sm text-slate-600">
            If an account exists for <strong>{sentTo}</strong>, we have sent a link to
            reset the password. The link expires after a short time, so use it soon.
          </p>
          <p className="text-sm text-slate-600">
            Nothing in your inbox? Check your spam folder or try again in a few minutes.
          </p>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter your email and we will send you a link to reset it."
      footer={footer}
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
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={emailError ? true : undefined}
            aria-describedby={emailError ? 'email-error' : undefined}
            disabled={submitting}
            className="block h-11 w-full rounded-lg border border-slate-300 px-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-slate-100"
            placeholder="you@example.com"
          />
          {emailError && (
            <p id="email-error" className="mt-1 text-sm text-red-600">
              {emailError}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-base font-medium text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 active:bg-indigo-800 disabled:cursor-not-allowed disabled:bg-indigo-400"
        >
          {submitting && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {submitting ? 'Sending...' : 'Send reset link'}
        </button>
      </form>
    </AuthLayout>
  )
}