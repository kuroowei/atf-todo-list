import type { AuthError } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

const DUPLICATE_EMAIL_MESSAGE =
  'An account with this email already exists. Try logging in instead.'

function toFriendlyMessage(error: AuthError): string {
  switch (error.code) {
    case 'user_already_exists':
    case 'email_exists':
      return DUPLICATE_EMAIL_MESSAGE
    case 'invalid_credentials':
      return 'Incorrect email or password.'
    case 'email_not_confirmed':
      return 'Please confirm your email address before logging in.'
    case 'weak_password':
      return 'That password is too weak. Use at least 8 characters with letters and numbers.'
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return 'Too many attempts. Please wait a moment and try again.'
    case 'signup_disabled':
      return 'New registrations are currently disabled.'
  }

  if (
    error.name === 'AuthRetryableFetchError' ||
    /failed to fetch|network/i.test(error.message)
  ) {
    return 'Network problem. Check your connection and try again.'
  }

  return 'Something went wrong. Please try again.'
}

export interface SignUpResult {
  needsEmailConfirmation: boolean
}

export async function signUp(
  email: string,
  password: string,
): Promise<SignUpResult> {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
  })

  if (error) throw new Error(toFriendlyMessage(error))

  // When email confirmation is enabled, Supabase hides duplicates by
  // returning a user with no identities instead of an error.
  if (data.user && data.user.identities?.length === 0) {
    throw new Error(DUPLICATE_EMAIL_MESSAGE)
  }

  return { needsEmailConfirmation: !data.session }
}

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  })

  if (error) throw new Error(toFriendlyMessage(error))
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut()
  if (error) throw new Error('Could not log out. Please try again.')
}
