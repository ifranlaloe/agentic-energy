import { describe, expect, it } from 'vitest'
import { contactSchema, loginSchema, validate } from './validation'

const validMessage = {
  firstName: 'Emma',
  lastName: 'van der Berg',
  email: 'emma@example.com',
  subject: 'Moving home',
  message: 'We move on 1 March.',
}

describe('[AC-18] contact message length', () => {
  it.each([
    [1, true],
    [2000, true],
    [2001, false],
  ])('a message of %i characters is valid: %s', (length, expected) => {
    const result = validate(contactSchema, { ...validMessage, message: 'm'.repeat(length) })

    expect(result.valid).toBe(expected)
  })
})

describe('[AC-17] contact names accept real names and markup is kept as text', () => {
  it.each(["O'Brien", 'Zoë', 'Nguyễn', 'Van der Berg', '<script>alert(1)</script>'])(
    '%s',
    (lastName) => {
      expect(validate(contactSchema, { ...validMessage, lastName })).toEqual({
        valid: true,
        value: { ...validMessage, lastName },
      })
    }
  )
})

describe('[AC-17] rejects required text that is only whitespace', () => {
  it.each([
    ['firstName', '   ', 'Enter your first name'],
    ['lastName', '\t', 'Enter your last name'],
    ['message', ' \t ', 'Enter a message'],
  ])('%s of %j', (field, blank, error) => {
    expect(validate(contactSchema, { ...validMessage, [field]: blank })).toEqual({
      valid: false,
      errors: { [field]: error },
    })
  })
})

describe('[AC-20] contact name length', () => {
  it.each([
    ['firstName', 50, true],
    ['firstName', 51, false],
    ['lastName', 50, true],
    ['lastName', 51, false],
  ])('a %s of %i characters is valid: %s', (field, length, expected) => {
    const result = validate(contactSchema, { ...validMessage, [field]: 'n'.repeat(length) })

    expect(result.valid).toBe(expected)
  })
})

describe('[AC-20] contact email', () => {
  it.each([
    ['a+tag@b.nl', true],
    ['emma@example.com', true],
    ['emma.example.com', false],
    ['a@@b.nl', false],
    ['   ', false],
  ])('%s is valid: %s', (email, expected) => {
    expect(validate(contactSchema, { ...validMessage, email }).valid).toBe(expected)
  })
})

describe('[AC-6] login length limits', () => {
  it.each([
    ['a 128-character password', 'demo@northwind.example', 'p'.repeat(128), true],
    ['a 129-character password', 'demo@northwind.example', 'p'.repeat(129), false],
    ['a 255-character email', `${'a'.repeat(243)}@example.com`, 'Northwind', false],
  ])('%s is valid: %s', (_case, email, password, expected) => {
    expect(validate(loginSchema, { email, password }).valid).toBe(expected)
  })
})
