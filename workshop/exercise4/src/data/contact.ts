export const CONTACT_SUBJECTS = [
  'Question about my bill',
  'Switching plans',
  'Moving home',
  'Meter reading',
  'Other',
] as const

export const CONTACT_LIMITS = { name: 50, email: 254, message: 2000 } as const
