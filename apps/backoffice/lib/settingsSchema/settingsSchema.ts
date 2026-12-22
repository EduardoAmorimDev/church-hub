import { z } from 'zod'

export const SETTINGS_ERRORS = {
  name: 'Informe o nome.',
  phone: 'Informe DDD e número.',
  email: 'Informe um e-mail válido.',
  roles: 'Escolha pelo menos um papel.',
  currentPassword: 'Informe a sua senha atual.',
  passwordLength: 'A senha precisa ter 8 caracteres ou mais.',
  passwordMix: 'A senha precisa ter letra e número.',
  passwordSpaces: 'A senha não pode ter espaços.',
  passwordMismatch: 'As senhas não conferem.'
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

// invariant: the backend's password policy (ibfc-server.md), in its order;
// the first rule broken is the message shown.
function passwordProblem(password: string): string | null {
  if (password.length < 8) return SETTINGS_ERRORS.passwordLength
  if (!/\p{L}/u.test(password) || !/\d/.test(password))
    return SETTINGS_ERRORS.passwordMix
  return /\s/.test(password) ? SETTINGS_ERRORS.passwordSpaces : null
}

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
