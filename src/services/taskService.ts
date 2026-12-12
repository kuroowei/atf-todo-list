import { supabase } from '../lib/supabase'
import type { Item } from '../types'
import { validateTaskText } from '../utils/validation'

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function normalizeDueDate(dueDate: string | null | undefined): string | null {
  if (!dueDate) return null
  if (!DATE_PATTERN.test(dueDate)) {
    throw new Error('Please enter a valid due date.')
  }
  return dueDate
}

export async function fetchItems(listId: string): Promise<Item[]> {
  const { data, error } = await supabase
    .from('items')
    .select('*')
    .eq('list_id', listId)
    .order('position', { ascending: true })
    .order('created_at', { ascending: true })

  if (error) throw new Error('Could not load tasks. Please try again.')
  return (data ?? []) as Item[]
}

export async function createItem(
  listId: string,
  text: string,
  dueDate?: string | null,
): Promise<Item> {
  const validationError = validateTaskText(text)
  if (validationError) throw new Error(validationError)

  const { data: last, error: lastError } = await supabase
    .from('items')
    .select('position')
    .eq('list_id', listId)
    .order('position', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (lastError) throw new Error('Could not add the task. Please try again.')
  const nextPosition = (last?.position ?? 0) + 1

  const { data, error } = await supabase
    .from('items')
    .insert({
      list_id: listId,
      text: text.trim(),
      due_date: normalizeDueDate(dueDate),
      position: nextPosition,
    })
    .select()
    .single()

  if (error || !data) throw new Error('Could not add the task. Please try again.')
  return data as Item
}

export async function updateItem(
  itemId: string,
  text: string,
  dueDate: string | null,
): Promise<Item> {
  const validationError = validateTaskText(text)
  if (validationError) throw new Error(validationError)

  const { data, error } = await supabase
    .from('items')
    .update({ text: text.trim(), due_date: normalizeDueDate(dueDate) })
    .eq('id', itemId)
    .select()
    .maybeSingle()

  if (error) throw new Error('Could not update the task. Please try again.')
  if (!data) throw new Error('This task no longer exists.')
  return data as Item
}

export async function setItemCompleted(
  itemId: string,
  isCompleted: boolean,
): Promise<Item> {
  const { data, error } = await supabase
    .from('items')
    .update({ is_completed: isCompleted })
    .eq('id', itemId)
    .select()
    .maybeSingle()

  if (error) throw new Error('Could not update the task. Please try again.')
  if (!data) throw new Error('This task no longer exists.')
  return data as Item
}

export async function reorderItems(orderedIds: string[]): Promise<void> {
  const results = await Promise.all(
    orderedIds.map((id, index) =>
      supabase.from('items').update({ position: index + 1 }).eq('id', id),
    ),
  )
  if (results.some((result) => result.error)) {
    throw new Error('Could not save the new order. Please try again.')
  }
}

export async function deleteItem(itemId: string): Promise<void> {
  const { data, error } = await supabase
    .from('items')
    .delete()
    .eq('id', itemId)
    .select('id')

  if (error) throw new Error('Could not delete the task. Please try again.')
  if (!data || data.length === 0) {
    throw new Error('This task no longer exists.')
  }
}

export async function clearCompletedItems(listId: string): Promise<number> {
  const { data, error } = await supabase
    .from('items')
    .delete()
    .eq('list_id', listId)
    .eq('is_completed', true)
    .select('id')

  if (error) {
    throw new Error('Could not clear completed tasks. Please try again.')
  }
  return data?.length ?? 0
}