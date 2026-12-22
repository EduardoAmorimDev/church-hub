import { z } from 'zod'

export const PASSWORD_ERRORS = {
  length: 'A senha precisa ter 8 caracteres ou mais.',
  mix: 'A senha precisa ter letra e número.',
  spaces: 'A senha não pode ter espaços.',
  mismatch: 'As senhas não conferem.'
} as const

export const PASSWORD_HINT = 'Mínimo de 8 caracteres, com letra e número.'

/** invariant: the backend's password policy (ibfc-server.md), in its order;
 * the first rule broken is the message shown. */
export function passwordProblem(password: string): string | null {
  if (password.length < 8) return PASSWORD_ERRORS.length
  if (!/\p{L}/u.test(password) || !/\d/.test(password))
    return PASSWORD_ERRORS.mix
  return /\s/.test(password) ? PASSWORD_ERRORS.spaces : null
}

export const newPasswordFields = {
  password: z.string(),
  confirmation: z.string()
}

/** why: one refinement over both, so a mismatch shows together with the other
 * errors instead of waiting for them to be fixed. */
export function checkNewPassword(
  { password, confirmation }: { password: string; confirmation: string },
  ctx: z.core.$RefinementCtx
): void {
  const problem = passwordProblem(password)
  if (problem)
    ctx.addIssue({ code: 'custom', message: problem, path: ['password'] })
  if (password !== confirmation)
    ctx.addIssue({
      code: 'custom',
      message: PASSWORD_ERRORS.mismatch,
      path: ['confirmation']
    })
}
