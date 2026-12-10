const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const LIST_NAME_MAX_LENGTH = 100
export const TASK_TEXT_MAX_LENGTH = 500
export const PASSWORD_MIN_LENGTH = 8

export function validateEmail(email: string): string | null {
  const value = email.trim()
  if (!value) return 'Email is required.'
  if (!EMAIL_PATTERN.test(value)) return 'Enter a valid email address.'
  return null
}

export function validatePassword(password: string): string | null {
  if (!password) return 'Password is required.'
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Password must include at least one letter and one number.'
  }
  return null
}

export function validateLoginPassword(password: string): string | null {
  if (!password) return 'Password is required.'
  return null
}

export function validateConfirmPassword(
  password: string,
  confirm: string,
): string | null {
  if (!confirm) return 'Please confirm your password.'
  if (password !== confirm) return 'Passwords do not match.'
  return null
}

export function validateListName(name: string): string | null {
  const value = name.trim()
  if (!value) return 'List name cannot be empty.'
  if (value.length > LIST_NAME_MAX_LENGTH) {
    return `List name must be ${LIST_NAME_MAX_LENGTH} characters or fewer.`
  }
  return null
}

export function validateTaskText(text: string): string | null {
  const value = text.trim()
  if (!value) return 'Task description cannot be empty.'
  if (value.length > TASK_TEXT_MAX_LENGTH) {
    return `Task must be ${TASK_TEXT_MAX_LENGTH} characters or fewer.`
  }
  return null
}
