import { z } from 'zod'
import { CONTACT_LIMITS, CONTACT_SUBJECTS } from '../data/contact'
import { PLAN_KEYS } from '../data/offers'

export const PASSWORD_MAX_LENGTH = 128
const EMAIL_MESSAGE = 'Enter an email address like name@example.com'

const email = z
  .string()
  .trim()
  .max(CONTACT_LIMITS.email, EMAIL_MESSAGE)
  .pipe(z.email(EMAIL_MESSAGE))

const requiredText = (maxLength: number, emptyMessage: string, tooLongMessage: string) =>
  z.string().trim().min(1, emptyMessage).max(maxLength, tooLongMessage)

export const loginSchema = z.object({
  email,
  password: z
    .string()
    .min(1, 'Enter your password')
    .max(PASSWORD_MAX_LENGTH, `Use at most ${PASSWORD_MAX_LENGTH} characters`),
})

export const contactSchema = z.object({
  firstName: requiredText(
    CONTACT_LIMITS.name,
    'Enter your first name',
    `Keep your first name under ${CONTACT_LIMITS.name} characters`
  ),
  lastName: requiredText(
    CONTACT_LIMITS.name,
    'Enter your last name',
    `Keep your last name under ${CONTACT_LIMITS.name} characters`
  ),
  email,
  subject: z.enum(CONTACT_SUBJECTS, 'Choose a subject'),
  message: requiredText(
    CONTACT_LIMITS.message,
    'Enter a message',
    `Keep your message under ${CONTACT_LIMITS.message} characters`
  ),
})

export const planSelectionSchema = z.object({ plan: z.enum(PLAN_KEYS) })

export type Credentials = z.infer<typeof loginSchema>
export type ContactMessage = z.infer<typeof contactSchema>
export type FieldErrors<T> = Partial<Record<keyof T, string>>

export type ValidationResult<T> =
  { valid: true; value: T } | { valid: false; errors: FieldErrors<T> }

export function validate<T>(schema: z.ZodType<T>, input: unknown): ValidationResult<T> {
  const result = schema.safeParse(input)
  if (result.success) return { valid: true, value: result.data }
  return { valid: false, errors: firstErrorPerField<T>(result.error) }
}

function firstErrorPerField<T>(error: z.ZodError<T>): FieldErrors<T> {
  const errors: FieldErrors<T> = {}
  for (const issue of error.issues) {
    const field = issue.path[0] as keyof T
    errors[field] ??= issue.message
  }
  return errors
}
