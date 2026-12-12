import { describe, expect, it } from 'vitest'
import {
  LIST_NAME_MAX_LENGTH,
  TASK_TEXT_MAX_LENGTH,
  validateConfirmPassword,
  validateEmail,
  validateListName,
  validateLoginPassword,
  validatePassword,
  validateTaskText,
} from './validation'

describe('validateEmail', () => {
  it('rejects an empty email', () => {
    expect(validateEmail('   ')).toBe('Email is required.')
  })

  it('rejects an invalid email', () => {
    expect(validateEmail('not-an-email')).toBe('Enter a valid email address.')
    expect(validateEmail('a@b')).toBe('Enter a valid email address.')
  })

  it('accepts a valid email', () => {
    expect(validateEmail('user@example.com')).toBeNull()
  })
})

describe('validatePassword', () => {
  it('rejects an empty password', () => {
    expect(validatePassword('')).toBe('Password is required.')
  })

  it('rejects a short password', () => {
    expect(validatePassword('abc123')).toContain('at least 8 characters')
  })

  it('requires a letter and a number', () => {
    expect(validatePassword('abcdefgh')).toContain('letter and one number')
    expect(validatePassword('12345678')).toContain('letter and one number')
  })

  it('accepts a strong password', () => {
    expect(validatePassword('goodpass1')).toBeNull()
  })
})

describe('validateLoginPassword', () => {
  it('only requires a value', () => {
    expect(validateLoginPassword('')).toBe('Password is required.')
    expect(validateLoginPassword('x')).toBeNull()
  })
})

describe('validateConfirmPassword', () => {
  it('requires confirmation', () => {
    expect(validateConfirmPassword('goodpass1', '')).toBe(
      'Please confirm your password.',
    )
  })

  it('rejects a mismatch', () => {
    expect(validateConfirmPassword('goodpass1', 'goodpass2')).toBe(
      'Passwords do not match.',
    )
  })

  it('accepts a match', () => {
    expect(validateConfirmPassword('goodpass1', 'goodpass1')).toBeNull()
  })
})

describe('validateListName', () => {
  it('rejects a blank name', () => {
    expect(validateListName('   ')).toBe('List name cannot be empty.')
  })

  it('rejects a name that is too long', () => {
    expect(validateListName('a'.repeat(LIST_NAME_MAX_LENGTH + 1))).toContain(
      'characters or fewer',
    )
  })

  it('accepts a name at the limit', () => {
    expect(validateListName('a'.repeat(LIST_NAME_MAX_LENGTH))).toBeNull()
  })
})

describe('validateTaskText', () => {
  it('rejects blank text', () => {
    expect(validateTaskText('   ')).toBe('Task description cannot be empty.')
  })

  it('rejects text that is too long', () => {
    expect(validateTaskText('a'.repeat(TASK_TEXT_MAX_LENGTH + 1))).toContain(
      'characters or fewer',
    )
  })

  it('accepts text at the limit', () => {
    expect(validateTaskText('a'.repeat(TASK_TEXT_MAX_LENGTH))).toBeNull()
  })
})