import { supabase } from '../lib/supabase'
import type { Item } from '../types'
import { validateTaskText } from '../utils/validation'

export async function fetchItems(listId: string): Promise<Item[]> {
  const { data, error } = await supabase
    .from('items')
    .select('*')
    .eq('list_id', listId)
    .order('created_at', { ascending: true })

  if (error) throw new Error('Could not load tasks. Please try again.')
  return (data ?? []) as Item[]
}

export async function createItem(listId: string, text: string): Promise<Item> {
  const validationError = validateTaskText(text)
  if (validationError) throw new Error(validationError)

  const { data, error } = await supabase
    .from('items')
    .insert({ list_id: listId, text: text.trim() })
    .select()
    .single()

  if (error || !data) throw new Error('Could not add the task. Please try again.')
  return data as Item
}

export async function updateItemText(
  itemId: string,
  text: string,
): Promise<Item> {
  const validationError = validateTaskText(text)
  if (validationError) throw new Error(validationError)

  const { data, error } = await supabase
    .from('items')
    .update({ text: text.trim() })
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