import { z } from 'zod'
export function nameFormSchema(message: string) {
  return z.object({ name: z.string().trim().min(2, message) })
}
export type NameFormValues = z.infer<ReturnType<typeof nameFormSchema>>
export function authFormSchema(message: string, needsPassword: boolean) {
  return z.object({
    email: z.string().trim().email(message),
    password: needsPassword ? z.string().min(8, message) : z.string(),
  })
}
export type AuthFormValues = z.infer<ReturnType<typeof authFormSchema>>
export function preferencesFormSchema(message: string, today: string) {
  return z.object({
    goal: z.string().trim().min(2, message),
    examDate: z.string().refine((value) => !value || value >= today, message),
    reviewTime: z.string().refine((value) => !value || /^([01]\d|2[0-3]):[0-5]\d$/.test(value), message),
  })
}
export type PreferencesFormValues = z.infer<ReturnType<typeof preferencesFormSchema>>
export function questionFormSchema(message: string) {
  return z.object({ question: z.string().trim().min(1, message) })
}
export type QuestionFormValues = z.infer<ReturnType<typeof questionFormSchema>>
