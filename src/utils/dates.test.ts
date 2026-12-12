import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { formatDueDate, isDueToday, isOverdue, todayIso } from './dates'

describe('dates', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 12, 12, 0, 0))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('todayIso returns the local date as YYYY-MM-DD', () => {
    expect(todayIso()).toBe('2026-12-12')
  })

  it('isOverdue is true for a past date on an open task', () => {
    expect(isOverdue('2026-12-10', false)).toBe(true)
  })

  it('isOverdue is false for today, a future date or no date', () => {
    expect(isOverdue('2026-12-12', false)).toBe(false)
    expect(isOverdue('2026-12-20', false)).toBe(false)
    expect(isOverdue(null, false)).toBe(false)
  })

  it('isOverdue is false for a completed task', () => {
    expect(isOverdue('2026-12-10', true)).toBe(false)
  })

  it('isDueToday is true only for today on an open task', () => {
    expect(isDueToday('2026-12-12', false)).toBe(true)
    expect(isDueToday('2026-12-11', false)).toBe(false)
    expect(isDueToday('2026-12-13', false)).toBe(false)
    expect(isDueToday(null, false)).toBe(false)
  })

  it('isDueToday is false for a completed task', () => {
    expect(isDueToday('2026-12-12', true)).toBe(false)
  })

  it('formatDueDate includes the day and year', () => {
    const text = formatDueDate('2026-12-20')
    expect(text).toContain('20')
    expect(text).toContain('2026')
  })
})