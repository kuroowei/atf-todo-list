import { useState } from 'react'
import type { FormEvent } from 'react'
import { LoaderCircle, Plus } from 'lucide-react'
import { TASK_TEXT_MAX_LENGTH, validateTaskText } from '../../utils/validation'

interface AddTaskFormProps {
  onAdd: (text: string, dueDate: string | null) => Promise<void>
}

export default function AddTaskForm({ onAdd }: AddTaskFormProps) {
  const [text, setText] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    const validationError = validateTaskText(text)
    if (validationError) {
      setError(validationError)
      return
    }

    setError(null)
    setSubmitting(true)
    try {
      await onAdd(text, dueDate || null)
      setText('')
      setDueDate('')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not add the task. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          <label htmlFor="new-task-text" className="mb-1 block text-sm font-medium text-slate-700">
            Add a task
          </label>
          <input
            id="new-task-text"
            type="text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={TASK_TEXT_MAX_LENGTH}
            disabled={submitting}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'new-task-error' : undefined}
            placeholder="What needs to be done?"
            className="block h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-slate-100"
          />
        </div>
        <div className="sm:w-44">
          <label htmlFor="new-task-due" className="mb-1 block text-sm font-medium text-slate-700">
            Due date (optional)
          </label>
          <input
            id="new-task-due"
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
            disabled={submitting}
            className="block h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-slate-100"
          />
        </div>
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
          {submitting ? 'Adding...' : 'Add task'}
        </button>
      </div>
      {error && (
        <p id="new-task-error" role="alert" className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
    </form>
  )
}