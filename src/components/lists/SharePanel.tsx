import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { LoaderCircle, UserMinus, UserPlus } from 'lucide-react'
import {
  fetchListShares,
  removeShare,
  shareList,
} from '../../services/shareService'
import type { ListShare } from '../../services/shareService'
import { validateEmail } from '../../utils/validation'

interface SharePanelProps {
  listId: string
}

export default function SharePanel({ listId }: SharePanelProps) {
  const [shares, setShares] = useState<ListShare[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [removingId, setRemovingId] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    fetchListShares(listId)
      .then((data) => {
        if (active) setShares(data)
      })
      .catch((err: unknown) => {
        if (!active) return
        setLoadError(
          err instanceof Error
            ? err.message
            : 'Could not load who this list is shared with.',
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [listId])

  async function handleShare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    const validationError = validateEmail(email)
    setEmailError(validationError)
    setFormError(null)
    setNotice(null)
    if (validationError) return

    setSubmitting(true)
    try {
      await shareList(listId, email)
      const sharedWith = email.trim()
      setEmail('')
      setNotice(`Shared with ${sharedWith}.`)
      setShares(await fetchListShares(listId))
      setLoadError(null)
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Could not share the list. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  async function handleRemove(share: ListShare) {
    if (removingId) return
    setRemovingId(share.id)
    setFormError(null)
    setNotice(null)
    try {
      await removeShare(share.id)
      setShares((current) => current.filter((item) => item.id !== share.id))
      setNotice(`${share.email} no longer has access.`)
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Could not remove access. Please try again.',
      )
    } finally {
      setRemovingId(null)
    }
  }

  return (
    <section
      className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
      aria-labelledby="share-heading"
    >
      <h2 id="share-heading" className="text-lg font-semibold text-slate-900">
        Sharing
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        People you share this list with can view it and add, edit, complete and
        delete tasks. Only you can rename or delete the list.
      </p>

      <form onSubmit={handleShare} noValidate className="mt-4">
        <label
          htmlFor="share-email"
          className="mb-1 block text-sm font-medium text-slate-700"
        >
          Share with (email)
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="share-email"
            type="email"
            autoComplete="off"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={submitting}
            aria-invalid={emailError ? true : undefined}
            aria-describedby={emailError ? 'share-email-error' : undefined}
            placeholder="friend@example.com"
            className="block h-11 w-full rounded-lg border border-slate-300 px-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-slate-100"
          />
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 active:bg-indigo-800 disabled:cursor-not-allowed disabled:bg-indigo-400"
          >
            {submitting ? (
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <UserPlus className="h-4 w-4" aria-hidden="true" />
            )}
            Share
          </button>
        </div>
        {emailError && (
          <p id="share-email-error" className="mt-1 text-sm text-red-600">
            {emailError}
          </p>
        )}
      </form>

      {formError && (
        <div
          role="alert"
          className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {formError}
        </div>
      )}

      {notice && (
        <p role="status" className="mt-3 text-sm text-green-700">
          {notice}
        </p>
      )}

      {loading && (
        <div
          className="mt-4 flex items-center gap-2 text-sm text-slate-500"
          role="status"
        >
          <LoaderCircle
            className="h-4 w-4 animate-spin text-indigo-600"
            aria-hidden="true"
          />
          Loading...
        </div>
      )}

      {!loading && loadError && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {loadError}
        </div>
      )}

      {!loading && !loadError && shares.length === 0 && (
        <p className="mt-4 text-sm text-slate-600">
          Not shared with anyone yet.
        </p>
      )}

      {!loading && shares.length > 0 && (
        <ul className="mt-4 space-y-2">
          {shares.map((share) => (
            <li
              key={share.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2"
            >
              <span className="min-w-0 break-all text-sm text-slate-900">
                {share.email}
              </span>
              <button
                type="button"
                onClick={() => void handleRemove(share)}
                disabled={removingId !== null}
                aria-label={`Stop sharing with ${share.email}`}
                className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border border-red-200 bg-white px-3 text-sm font-medium text-red-600 transition hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 active:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {removingId === share.id ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <UserMinus className="h-4 w-4" aria-hidden="true" />
                )}
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}