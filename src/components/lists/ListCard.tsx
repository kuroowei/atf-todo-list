import { Link } from 'react-router-dom'
import { ChevronRight, ListChecks, Users } from 'lucide-react'
import type { ListWithOpenCount } from '../../types'

interface ListCardProps {
  list: ListWithOpenCount
  shared?: boolean
}

function describeOpenCount(count: number): string {
  if (count === 0) return 'All done'
  if (count === 1) return '1 open task'
  return `${count} open tasks`
}

export default function ListCard({ list, shared = false }: ListCardProps) {
  return (
    <Link
      to={`/lists/${list.id}`}
      className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-indigo-300 hover:shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 active:bg-slate-50"
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          <ListChecks className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-base font-medium text-slate-900">{list.name}</p>
          <p
            className={
              list.open_count === 0
                ? 'text-sm text-emerald-600'
                : 'text-sm text-slate-600'
            }
          >
            {describeOpenCount(list.open_count)}
          </p>
          {shared && (
            <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
              <Users className="h-3 w-3" aria-hidden="true" />
              Shared with you
            </p>
          )}
        </div>
      </div>
      <ChevronRight
        className="h-5 w-5 shrink-0 text-slate-400 transition group-hover:text-indigo-600"
        aria-hidden="true"
      />
    </Link>
  )
}