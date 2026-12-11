import { supabase } from '../lib/supabase'
import type { List, ListWithOpenCount } from '../types'
import { validateListName } from '../utils/validation'

const GENERIC_ERROR = 'Something went wrong. Please try again.'

function failure(message: string): Error {
  return new Error(message)
}

export async function fetchLists(): Promise<ListWithOpenCount[]> {
  const { data: lists, error: listsError } = await supabase
    .from('lists')
    .select('*')
    .order('created_at', { ascending: false })

  if (listsError) throw failure('Could not load your lists. Please try again.')

  const { data: openItems, error: itemsError } = await supabase
    .from('items')
    .select('list_id')
    .eq('is_completed', false)

  if (itemsError) throw failure('Could not load task counts. Please try again.')

  const counts = new Map<string, number>()
  for (const item of openItems ?? []) {
    counts.set(item.list_id, (counts.get(item.list_id) ?? 0) + 1)
  }

  return (lists ?? []).map((list) => ({
    ...(list as List),
    open_count: counts.get(list.id) ?? 0,
  }))
}

export async function fetchList(listId: string): Promise<List | null> {
  const { data, error } = await supabase
    .from('lists')
    .select('*')
    .eq('id', listId)
    .maybeSingle()

  if (error) {
    // 22P02 = the id is not a valid UUID; treat it as "not found".
    if (error.code === '22P02') return null
    throw failure('Could not load this list. Please try again.')
  }

  return (data as List | null) ?? null
}

export async function createList(userId: string, name: string): Promise<List> {
  const validationError = validateListName(name)
  if (validationError) throw failure(validationError)

  const { data, error } = await supabase
    .from('lists')
    .insert({ user_id: userId, name: name.trim() })
    .select()
    .single()

  if (error || !data) throw failure('Could not create the list. Please try again.')
  return data as List
}

export async function renameList(listId: string, name: string): Promise<List> {
  const validationError = validateListName(name)
  if (validationError) throw failure(validationError)

  const { data, error } = await supabase
    .from('lists')
    .update({ name: name.trim() })
    .eq('id', listId)
    .select()
    .maybeSingle()

  if (error) throw failure('Could not rename the list. Please try again.')
  if (!data) throw failure('This list no longer exists.')
  return data as List
}

export async function deleteList(listId: string): Promise<void> {
  const { data, error } = await supabase
    .from('lists')
    .delete()
    .eq('id', listId)
    .select('id')

  if (error) throw failure('Could not delete the list. Please try again.')
  if (!data || data.length === 0) throw failure(GENERIC_ERROR)
}