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
    case 'same_password':
      return 'Choose a password that is different from your current one.'
    case 'session_not_found':
    case 'session_expired':
    case 'bad_jwt':
      return 'This reset link is invalid or has expired. Please request a new one.'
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

// Sends a reset link. Supabase does not reveal whether the email exists,
// so the UI shows the same message either way.
export async function requestPasswordReset(email: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${window.location.origin}/reset-password`,
  })

  if (error) throw new Error(toFriendlyMessage(error))
}

// Saves a new password for the user signed in by the reset link.
export async function updatePassword(password: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password })

  if (error) throw new Error(toFriendlyMessage(error))
}