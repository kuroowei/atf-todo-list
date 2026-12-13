import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import type { DragEndEvent } from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import {
  ArrowLeft,
  Check,
  CircleCheck,
  Eraser,
  ListTodo,
  LoaderCircle,
  LogOut,
  Pencil,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import ConfirmDialog from '../components/common/ConfirmDialog'
import LoadingScreen from '../components/common/LoadingScreen'
import SharePanel from '../components/lists/SharePanel'
import AddTaskForm from '../components/tasks/AddTaskForm'
import SortableTaskItem from '../components/tasks/SortableTaskItem'
import TaskItem from '../components/tasks/TaskItem'
import { useAuth } from '../hooks/useAuth'
import { useTasks } from '../hooks/useTasks'
import { deleteList, fetchList, renameList } from '../services/listService'
import { leaveList } from '../services/shareService'
import type { List } from '../types'
import { LIST_NAME_MAX_LENGTH, validateListName } from '../utils/validation'
import NotFoundPage from './NotFoundPage'

type TaskFilter = 'all' | 'open' | 'done'

const FILTERS: { value: TaskFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'done', label: 'Done' },
]

function PageHeader() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
        <Link
          to="/dashboard"
          className="flex items-center gap-2 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <CircleCheck className="h-6 w-6 text-indigo-600" aria-hidden="true" />
          <span className="text-lg font-bold text-slate-900">TaskFlow</span>
        </Link>
        <Link
          to="/dashboard"
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 active:bg-slate-200"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All lists
        </Link>
      </div>
    </header>
  )
}

interface ListDetailsProps {
  list: List
  onListChange: (list: List) => void
}

function ListDetails({ list, onListChange }: ListDetailsProps) {
  const navigate = useNavigate()
  const { user } = useAuth()
  const isOwner = user?.id === list.user_id
  const {
    items,
    openItems,
    completedItems,
    openCount,
    loading,
    error,
    refresh,
    add,
    edit,
    toggle,
    remove,
    clearCompleted,
    reorder,
  } = useTasks(list.id)

  const [renaming, setRenaming] = useState(false)
  const [draft, setDraft] = useState(list.name)
  const [renameError, setRenameError] = useState<string | null>(null)
  const [renameBusy, setRenameBusy] = useState(false)

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const [leaveOpen, setLeaveOpen] = useState(false)
  const [leaveBusy, setLeaveBusy] = useState(false)
  const [leaveError, setLeaveError] = useState<string | null>(null)

  const [filter, setFilter] = useState<TaskFilter>('all')
  const [clearOpen, setClearOpen] = useState(false)
  const [clearBusy, setClearBusy] = useState(false)
  const [clearError, setClearError] = useState<string | null>(null)
  const [reorderError, setReorderError] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const counts: Record<TaskFilter, number> = {
    all: items.length,
    open: openItems.length,
    done: completedItems.length,
  }
  const showOpen = filter !== 'done'
  const showCompleted = filter !== 'open'

  function startRenaming() {
    setDraft(list.name)
    setRenameError(null)
    setRenaming(true)
  }

  async function handleRename(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (renameBusy) return

    const validationError = validateListName(draft)
    if (validationError) {
      setRenameError(validationError)
      return
    }

    setRenameBusy(true)
    setRenameError(null)
    try {
      const updated = await renameList(list.id, draft)
      onListChange(updated)
      setRenaming(false)
    } catch (err) {
      setRenameError(
        err instanceof Error ? err.message : 'Could not rename the list. Please try again.',
      )
    } finally {
      setRenameBusy(false)
    }
  }

  async function handleDeleteList() {
    if (deleteBusy) return
    setDeleteBusy(true)
    setDeleteError(null)
    try {
      await deleteList(list.id)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : 'Could not delete the list. Please try again.',
      )
      setDeleteBusy(false)
      setConfirmOpen(false)
    }
  }

  async function handleLeaveList() {
    if (leaveBusy || !user) return
    setLeaveBusy(true)
    setLeaveError(null)
    try {
      await leaveList(list.id, user.id)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setLeaveError(
        err instanceof Error ? err.message : 'Could not leave the list. Please try again.',
      )
      setLeaveBusy(false)
      setLeaveOpen(false)
    }
  }

  async function handleClearCompleted() {
    if (clearBusy) return
    setClearBusy(true)
    setClearError(null)
    try {
      await clearCompleted()
    } catch (err) {
      setClearError(
        err instanceof Error
          ? err.message
          : 'Could not clear completed tasks. Please try again.',
      )
    } finally {
      setClearBusy(false)
      setClearOpen(false)
    }
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = openItems.findIndex((item) => item.id === active.id)
    const newIndex = openItems.findIndex((item) => item.id === over.id)
    if (oldIndex < 0 || newIndex < 0) return

    const newOpen = arrayMove(openItems, oldIndex, newIndex)
    const orderedIds = [
      ...newOpen.map((item) => item.id),
      ...completedItems.map((item) => item.id),
    ]

    setReorderError(null)
    try {
      await reorder(orderedIds)
    } catch (err) {
      setReorderError(
        err instanceof Error
          ? err.message
          : 'Could not save the new order. Please try again.',
      )
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHeader />

      <main id="main-content" className="mx-auto max-w-3xl px-4 py-8">
        {(deleteError || leaveError) && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {deleteError ?? leaveError}
          </div>
        )}

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          {renaming && isOwner ? (
            <form onSubmit={handleRename} noValidate>
              <label htmlFor="rename-list" className="mb-1 block text-sm font-medium text-slate-700">
                List name
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id="rename-list"
                  type="text"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  maxLength={LIST_NAME_MAX_LENGTH}
                  disabled={renameBusy}
                  autoFocus
                  aria-invalid={renameError ? true : undefined} aria-describedby={renameError ? 'rename-list-error' : undefined}
                  className="block h-11 w-full rounded-lg border border-slate-300 px-3 text-base text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-slate-100"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={renameBusy}
                    className="inline-flex h-11 flex-1 items-center justify-center gap-1 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 active:bg-indigo-800 disabled:cursor-not-allowed disabled:bg-indigo-400 sm:flex-none"
                  >
                    {renameBusy ? (
                      <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    )}
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setRenaming(false)}
                    disabled={renameBusy}
                    className="inline-flex h-11 flex-1 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 active:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                    Cancel
                  </button>
                </div>
              </div>
              {renameError && (
                <p id="rename-list-error" role="alert" className="mt-1 text-sm text-red-600">
                  {renameError}
                </p>
              )}
            </form>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <h1 className="break-words text-2xl font-semibold text-slate-900">
                  {list.name}
                </h1>
                {!isOwner && (
                  <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                    <Users className="h-3 w-3" aria-hidden="true" />
                    Shared with you
                  </p>
                )}
                <p className="mt-1 text-sm text-slate-600" aria-live="polite">
                  {loading
                    ? 'Loading tasks...'
                    : openCount === 0
                      ? 'No open tasks'
                      : openCount === 1
                        ? '1 open task'
                        : `${openCount} open tasks`}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                {isOwner ? (
                  <>
                    <button
                      type="button"
                      onClick={startRenaming}
                      className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 active:bg-slate-200"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                      Rename
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmOpen(true)}
                      className="inline-flex h-10 items-center gap-2 rounded-lg border border-red-200 bg-white px-3 text-sm font-medium text-red-600 transition hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 active:bg-red-100"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      Delete list
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setLeaveOpen(true)}
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-red-200 bg-white px-3 text-sm font-medium text-red-600 transition hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 active:bg-red-100"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Leave list
                  </button>
                )}
              </div>
            </div>
          )}
        </section>

        {isOwner && <SharePanel listId={list.id} />}

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <AddTaskForm onAdd={add} />
        </section>

        <section className="mt-8" aria-labelledby="tasks-heading">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="tasks-heading" className="text-lg font-semibold text-slate-900">
              Tasks
            </h2>
            {!loading && !error && completedItems.length > 0 && (
              <button
                type="button"
                onClick={() => setClearOpen(true)}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 active:bg-slate-200"
              >
                <Eraser className="h-4 w-4" aria-hidden="true" />
                Clear completed
              </button>
            )}
          </div>

          {clearError && (
            <div
              role="alert"
              className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {clearError}
            </div>
          )}

          {reorderError && (
            <div
              role="alert"
              className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {reorderError}
            </div>
          )}

          {!loading && !error && items.length > 0 && (
            <div
              role="group"
              aria-label="Filter tasks"
              className="mt-4 inline-flex rounded-lg border border-slate-300 bg-white p-1"
            >
              {FILTERS.map(({ value, label }) => {
                const active = filter === value
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setFilter(value)}
                    aria-pressed={active}
                    className={`inline-flex h-9 items-center gap-1 rounded-md px-3 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                      active
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {label}
                    <span className={active ? 'text-indigo-100' : 'text-slate-500'}>
                      {counts[value]}
                    </span>
                  </button>
                )
              })}
            </div>
          )}

          {loading && (
            <div
              className="mt-4 flex items-center gap-2 text-sm text-slate-500"
              role="status"
              aria-live="polite"
            >
              <LoaderCircle className="h-4 w-4 animate-spin text-indigo-600" aria-hidden="true" />
              Loading tasks...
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

          {!loading && !error && items.length === 0 && (
            <div className="mt-4 flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center">
              <ListTodo className="h-10 w-10 text-slate-400" aria-hidden="true" />
              <p className="mt-3 text-base font-medium text-slate-900">No tasks yet</p>
              <p className="mt-1 max-w-sm text-sm text-slate-600">
                Add your first task above to get started.
              </p>
            </div>
          )}

          {!loading && !error && items.length > 0 && filter === 'open' && openItems.length === 0 && (
            <p className="mt-4 rounded-lg border border-dashed border-slate-300 bg-white px-4 py-6 text-center text-sm text-slate-600">
              No open tasks. Everything is done.
            </p>
          )}

          {!loading && !error && items.length > 0 && filter === 'done' && completedItems.length === 0 && (
            <p className="mt-4 rounded-lg border border-dashed border-slate-300 bg-white px-4 py-6 text-center text-sm text-slate-600">
              No completed tasks yet.
            </p>
          )}

          {!loading && !error && showOpen && openItems.length > 0 && (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={(event) => void handleDragEnd(event)}
            >
              <SortableContext
                items={openItems.map((item) => item.id)}
                strategy={verticalListSortingStrategy}
              >
                <ul className="mt-4 space-y-2">
                  {openItems.map((item) => (
                    <SortableTaskItem
                      key={item.id}
                      item={item}
                      onToggle={toggle}
                      onEdit={edit}
                      onDelete={remove}
                    />
                  ))}
                </ul>
              </SortableContext>
            </DndContext>
          )}

          {!loading && !error && showCompleted && completedItems.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                Completed ({completedItems.length})
              </h3>
              <ul className="mt-2 space-y-2">
                {completedItems.map((item) => (
                  <TaskItem
                    key={item.id}
                    item={item}
                    onToggle={toggle}
                    onEdit={edit}
                    onDelete={remove}
                  />
                ))}
              </ul>
            </div>
          )}
        </section>
      </main>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this list?"
        message={`"${list.name}" and all of its tasks will be permanently deleted. This cannot be undone.`}
        confirmLabel="Delete list"
        busy={deleteBusy}
        onConfirm={() => void handleDeleteList()}
        onCancel={() => setConfirmOpen(false)}
      />

      <ConfirmDialog
        open={leaveOpen}
        title="Leave this list?"
        message={`You will lose access to "${list.name}". The owner can share it with you again.`}
        confirmLabel="Leave list"
        busy={leaveBusy}
        onConfirm={() => void handleLeaveList()}
        onCancel={() => setLeaveOpen(false)}
      />

      <ConfirmDialog
        open={clearOpen}
        title="Clear completed tasks?"
        message={`${completedItems.length} completed ${completedItems.length === 1 ? 'task' : 'tasks'} will be permanently removed from this list. This cannot be undone.`}
        confirmLabel="Clear completed"
        busy={clearBusy}
        onConfirm={() => void handleClearCompleted()}
        onCancel={() => setClearOpen(false)}
      />
    </div>
  )
}

function ListLoader({ listId }: { listId: string }) {
  const [list, setList] = useState<List | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    fetchList(listId)
      .then((data) => {
        if (!active) return
        if (data) setList(data)
        else setNotFound(true)
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(
          err instanceof Error ? err.message : 'Could not load this list. Please try again.',
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [listId])

  if (loading) return <LoadingScreen label="Loading list..." />
  if (notFound) return <NotFoundPage />

  if (error || !list) {
    return (
      <div className="min-h-screen bg-slate-50">
        <PageHeader />
        <main id="main-content" className="mx-auto max-w-3xl px-4 py-8">
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error ?? 'Could not load this list. Please try again.'}
          </div>
        </main>
      </div>
    )
  }

  return <ListDetails list={list} onListChange={setList} />
}

export default function ListPage() {
  const { listId } = useParams<{ listId: string }>()
  if (!listId) return <NotFoundPage />
  return <ListLoader key={listId} listId={listId} />
}