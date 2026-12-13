import { supabase } from '../lib/supabase'
import { validateEmail } from '../utils/validation'

export interface ListShare {
  id: string
  email: string
  created_at: string
}

const GENERIC_ERROR = 'Something went wrong. Please try again.'

function toFriendlyMessage(message: string | undefined): string {
  if (!message) return GENERIC_ERROR
  if (message.includes('user_not_found')) {
    return 'No TaskFlow account uses that email address.'
  }
  if (message.includes('cannot_share_with_self')) {
    return 'You already own this list.'
  }
  if (message.includes('already_shared')) {
    return 'This list is already shared with that person.'
  }
  if (message.includes('not_list_owner')) {
    return 'Only the list owner can manage sharing.'
  }
  if (message.includes('not_authenticated')) {
    return 'Please log in again.'
  }
  return GENERIC_ERROR
}

export async function fetchListShares(listId: string): Promise<ListShare[]> {
  const { data, error } = await supabase.rpc('get_list_shares', {
    p_list_id: listId,
  })

  if (error) throw new Error('Could not load who this list is shared with.')
  return (data ?? []) as ListShare[]
}

export async function shareList(listId: string, email: string): Promise<void> {
  const validationError = validateEmail(email)
  if (validationError) throw new Error(validationError)

  const { error } = await supabase.rpc('share_list_by_email', {
    p_list_id: listId,
    p_email: email.trim(),
  })

  if (error) throw new Error(toFriendlyMessage(error.message))
}

export async function removeShare(shareId: string): Promise<void> {
  const { data, error } = await supabase
    .from('list_shares')
    .delete()
    .eq('id', shareId)
    .select('id')

  if (error) throw new Error('Could not remove access. Please try again.')
  if (!data || data.length === 0) throw new Error(GENERIC_ERROR)
}

export async function leaveList(listId: string, userId: string): Promise<void> {
  const { data, error } = await supabase
    .from('list_shares')
    .delete()
    .eq('list_id', listId)
    .eq('shared_with', userId)
    .select('id')

  if (error) throw new Error('Could not leave the list. Please try again.')
  if (!data || data.length === 0) throw new Error(GENERIC_ERROR)
}