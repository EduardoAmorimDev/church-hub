import { z } from 'zod'
import { checkNewPassword, newPasswordFields } from '~/lib/passwordPolicy'

const email = z.string().min(1, 'E-mail obrigatório').email('E-mail inválido')

export const loginSchema = z.object({
  email,
  // why: the password policy belongs to who sets a password; asking more here
  // would lock out a password the backend accepted.
  password: z.string().min(1, 'Senha obrigatória')
})

export const forgotPasswordSchema = z.object({ email })

export const resetPasswordSchema = z
  .object(newPasswordFields)
  .superRefine(checkNewPassword)

export const createAccessSchema = z
  .object({ name: z.string(), ...newPasswordFields })
  // why: inside the refinement, so it shows together with the password errors.
  .superRefine((values, ctx) => {
    if (values.name.trim() === '')
      ctx.addIssue({
        code: 'custom',
        message: 'Informe o nome.',
        path: ['name']
      })
    checkNewPassword(values, ctx)
  })

export type LoginValues = z.infer<typeof loginSchema>
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>
export type CreateAccessValues = z.infer<typeof createAccessSchema>
