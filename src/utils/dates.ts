export function todayIso(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function isOverdue(
  dueDate: string | null,
  isCompleted: boolean,
): boolean {
  if (!dueDate || isCompleted) return false
  return dueDate < todayIso()
}

export function isDueToday(
  dueDate: string | null,
  isCompleted: boolean,
): boolean {
  if (!dueDate || isCompleted) return false
  return dueDate === todayIso()
}

export function formatDueDate(dueDate: string): string {
  const [year, month, day] = dueDate.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}