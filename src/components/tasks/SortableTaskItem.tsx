import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical } from 'lucide-react'
import type { Item } from '../../types'
import TaskItem from './TaskItem'

interface SortableTaskItemProps {
  item: Item
  onToggle: (itemId: string, isCompleted: boolean) => Promise<void>
  onEdit: (itemId: string, text: string, dueDate: string | null) => Promise<void>
  onDelete: (itemId: string) => Promise<void>
}

export default function SortableTaskItem({
  item,
  onToggle,
  onEdit,
  onDelete,
}: SortableTaskItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const handle = (
    <button
      type="button"
      ref={setActivatorNodeRef}
      {...attributes}
      {...listeners}
      aria-label={`Reorder task: ${item.text}`}
      className="mt-0.5 inline-flex h-9 w-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 active:cursor-grabbing"
    >
      <GripVertical className="h-5 w-5" aria-hidden="true" />
    </button>
  )

  return (
    <TaskItem
      item={item}
      onToggle={onToggle}
      onEdit={onEdit}
      onDelete={onDelete}
      liRef={setNodeRef}
      liStyle={style}
      dragHandle={handle}
      dragging={isDragging}
    />
  )
}