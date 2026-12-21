import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import type { z } from 'zod'
import { validate, type FieldErrors } from './validation'

type FormControl = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
export type FormValues<T> = Record<keyof T & string, string>

export function useValidatedForm<T extends Record<string, unknown>>(
  schema: z.ZodType<T>,
  initialValues: FormValues<T>,
  onValid: (value: T) => Promise<void>
) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState<FieldErrors<T>>({})
  const [submitting, setSubmitting] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)

  const register = (name: keyof T & string) => ({
    id: name,
    name,
    value: values[name],
    onChange: (event: ChangeEvent<FormControl>) =>
      setValues((current) => ({ ...current, [name]: event.target.value })),
  })

  const focusFirstInvalid = (invalid: FieldErrors<T>) => {
    const firstInvalid = Object.keys(values).find((name) => invalid[name])
    const control = firstInvalid && formRef.current?.elements.namedItem(firstInvalid)
    if (control instanceof HTMLElement) control.focus()
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    const result = validate(schema, values)
    setErrors(result.valid ? {} : result.errors)
    if (!result.valid) return focusFirstInvalid(result.errors)
    setSubmitting(true)
    try {
      await onValid(result.value)
    } finally {
      setSubmitting(false)
    }
  }

  const reset = () => setValues(initialValues)

  return { errors, submitting, formRef, register, handleSubmit, reset }
}
