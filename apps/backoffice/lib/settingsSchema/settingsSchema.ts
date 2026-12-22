import { z } from 'zod'
import { PASSWORD_ERRORS, passwordProblem } from '~/lib/passwordPolicy'

export const SETTINGS_ERRORS = {
  name: 'Informe o nome.',
  phone: 'Informe DDD e número.',
  email: 'Informe um e-mail válido.',
  roles: 'Escolha pelo menos um papel.',
  currentPassword: 'Informe a sua senha atual.',
  passwordLength: PASSWORD_ERRORS.length,
  passwordMix: PASSWORD_ERRORS.mix,
  passwordSpaces: PASSWORD_ERRORS.spaces,
  passwordMismatch: PASSWORD_ERRORS.mismatch
} as const

const email = z.string().trim().pipe(z.email(SETTINGS_ERRORS.email))

export const profileSchema = z.object({
  name: z.string().trim().min(1, SETTINGS_ERRORS.name),
  phone: z
    .string()
    .transform(value => value.replace(/\D/g, ''))
    .refine(
      digits => digits.length === 10 || digits.length === 11,
      SETTINGS_ERRORS.phone
    ),
  email
})

export const passwordSchema = z
  .object({
    currentPassword: z.string(),
    newPassword: z.string(),
    confirmation: z.string()
  })
  // why: one refinement over the three, so a mismatch shows together with
  // the other errors instead of waiting for them to be fixed.
  .superRefine(({ currentPassword, newPassword, confirmation }, ctx) => {
    const issue = (path: string, message: string) =>
      ctx.addIssue({ code: 'custom', message, path: [path] })
    if (currentPassword === '')
      issue('currentPassword', SETTINGS_ERRORS.currentPassword)
    const problem = passwordProblem(newPassword)
    if (problem) issue('newPassword', problem)
    if (newPassword !== confirmation)
      issue('confirmation', SETTINGS_ERRORS.passwordMismatch)
  })

export const inviteSchema = z.object({
  email,
  roles: z
    .array(z.enum(['admin', 'mentor', 'secretaria']))
    .min(1, SETTINGS_ERRORS.roles)
})

export type ProfileValues = z.input<typeof profileSchema>
export type PasswordValues = z.input<typeof passwordSchema>
export type InviteValues = z.input<typeof inviteSchema>
