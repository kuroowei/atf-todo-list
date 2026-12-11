import { useState } from 'react'
import type { FormEvent } from 'react'
import { LoaderCircle, Plus } from 'lucide-react'
import { LIST_NAME_MAX_LENGTH, validateListName } from '../../utils/validation'

interface CreateListFormProps {
  onCreate: (name: string) => Promise<void>
}

export default function CreateListForm({ onCreate }: CreateListFormProps) {
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    const validationError = validateListName(name)
    if (validationError) {
      setError(validationError)
      return
    }

    setError(null)
    setSubmitting(true)
    try {
      await onCreate(name)
      setName('')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not create the list. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label htmlFor="new-list-name" className="mb-1 block text-sm font-medium text-slate-700">
        New list
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="new-list-name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={LIST_NAME_MAX_LENGTH}
          disabled={submitting}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'new-list-error' : undefined}
          placeholder="e.g. Groceries, Work, Study plan"
          className="block h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-slate-100"
        />
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 text-base font-medium text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 active:bg-indigo-800 disabled:cursor-not-allowed disabled:bg-indigo-400"
        >
          {submitting ? (
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Plus className="h-4 w-4" aria-hidden="true" />
          )}
          {submitting ? 'Adding...' : 'Add list'}
        </button>
      </div>
      {error && (
        <p id="new-list-error" role="alert" className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
    </form>
  )
}