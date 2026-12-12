import { useState } from 'react'
import type { CSSProperties, FormEvent, ReactNode } from 'react'
import { CalendarDays, Check, LoaderCircle, Pencil, Trash2, X } from 'lucide-react'
import ConfirmDialog from '../common/ConfirmDialog'
import type { Item } from '../../types'
import { formatDueDate, isDueToday, isOverdue } from '../../utils/dates'
import { TASK_TEXT_MAX_LENGTH, validateTaskText } from '../../utils/validation'

interface TaskItemProps {
  item: Item
  onToggle: (itemId: string, isCompleted: boolean) => Promise<void>
  onEdit: (itemId: string, text: string, dueDate: string | null) => Promise<void>
  onDelete: (itemId: string) => Promise<void>
  liRef?: (node: HTMLLIElement | null) => void
  liStyle?: CSSProperties
  dragHandle?: ReactNode
  dragging?: boolean
}

export default function TaskItem({
  item,
  onToggle,
  onEdit,
  onDelete,
  liRef,
  liStyle,
  dragHandle,
  dragging,
}: TaskItemProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(item.text)
  const [draftDue, setDraftDue] = useState(item.due_date ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const overdue = isOverdue(item.due_date, item.is_completed)
  const dueToday = isDueToday(item.due_date, item.is_completed)

  async function handleToggle() {
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      await onToggle(item.id, !item.is_completed)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update the task.')
    } finally {
      setBusy(false)
    }
  }

  function startEditing() {
    setDraft(item.text)
    setDraftDue(item.due_date ?? '')
    setError(null)
    setEditing(true)
  }

  function cancelEditing() {
    setEditing(false)
    setError(null)
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return

    const validationError = validateTaskText(draft)
    if (validationError) {
      setError(validationError)
      return
    }

    setBusy(true)
    setError(null)
    try {
      await onEdit(item.id, draft, draftDue || null)
      setEditing(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update the task.')
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete() {
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      await onDelete(item.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete the task.')
      setBusy(false)
      setConfirmOpen(false)
    }
  }

  const dueClass = overdue
    ? 'font-medium text-red-600'
    : dueToday
      ? 'font-medium text-indigo-600'
      : 'text-slate-500'

  return (
    <li
      ref={liRef}
      style={liStyle}
      className={`rounded-xl border p-3 shadow-sm ${
        overdue ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white'
      } ${dragging ? 'relative z-10 shadow-lg ring-2 ring-indigo-300' : ''}`}
    >
      {editing ? (
        <form onSubmit={handleSave} noValidate className="flex flex-col gap-2">
          <label htmlFor={`edit-${item.id}`} className="sr-only">
            Edit task
          </label>
          <input
            id={`edit-${item.id}`}
            type="text"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            maxLength={TASK_TEXT_MAX_LENGTH}
            disabled={busy}
            autoFocus
            aria-invalid={error ? true : undefined} aria-describedby={error ? `task-error-${item.id}` : undefined}
            className="block h-11 w-full rounded-lg border border-slate-300 px-3 text-base text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-slate-100"
          />
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <label htmlFor={`edit-due-${item.id}`} className="text-sm font-medium text-slate-700">
              Due date
            </label>
            <input
              id={`edit-due-${item.id}`}
              type="date"
              value={draftDue}
              onChange={(event) => setDraftDue(event.target.value)}
              disabled={busy}
              className="block h-11 rounded-lg border border-slate-300 px-3 text-base text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-slate-100"
            />
            {draftDue && (
              <button
                type="button"
                onClick={() => setDraftDue('')}
                disabled={busy}
                className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 active:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Remove date
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex h-11 flex-1 items-center justify-center gap-1 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 active:bg-indigo-800 disabled:cursor-not-allowed disabled:bg-indigo-400 sm:flex-none"
            >
              {busy ? (
                <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Check className="h-4 w-4" aria-hidden="true" />
              )}
              Save
            </button>
            <button
              type="button"
              onClick={cancelEditing}
              disabled={busy}
              className="inline-flex h-11 flex-1 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 active:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="flex items-start gap-3">
          {dragHandle}
          <input
            id={`done-${item.id}`}
            type="checkbox"
            checked={item.is_completed}
            onChange={() => void handleToggle()}
            disabled={busy}
            className="mt-1 h-6 w-6 shrink-0 cursor-pointer rounded border-slate-300 accent-indigo-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed"
          />
          <div className="min-w-0 flex-1">
            <label
              htmlFor={`done-${item.id}`}
              className={
                item.is_completed
                  ? 'block cursor-pointer break-words pt-0.5 text-base text-slate-400 line-through'
                  : 'block cursor-pointer break-words pt-0.5 text-base text-slate-900'
              }
            >
              {item.text}
            </label>
            {item.due_date && (
              <p className={`mt-1 flex items-center gap-1 text-sm ${dueClass}`}>
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
                {overdue
                  ? `Overdue: ${formatDueDate(item.due_date)}`
                  : dueToday
                    ? 'Due today'
                    : `Due ${formatDueDate(item.due_date)}`}
              </p>
            )}
          </div>
          <div className="flex shrink-0 gap-1">
            <button
              type="button"
              onClick={startEditing}
              disabled={busy}
              aria-label={`Edit task: ${item.text}`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-indigo-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 active:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              disabled={busy}
              aria-label={`Delete task: ${item.text}`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition hover:bg-red-50 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 active:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {error && (
        <p id={`task-error-${item.id}`} role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this task?"
        message="This task will be permanently removed. This cannot be undone."
        confirmLabel="Delete task"
        busy={busy}
        onConfirm={() => void handleDelete()}
        onCancel={() => setConfirmOpen(false)}
      />
    </li>
  )
}