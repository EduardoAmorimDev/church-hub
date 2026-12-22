import { readResetLink } from '~/lib/server/accessLink'
import { LinkUnavailable } from '../LinkUnavailable'
import { ResetLinkProblem } from './ResetLinkProblem'
import { ResetPasswordPage } from './ResetPasswordPage'

type Props = { searchParams: Promise<{ token?: string | string[] }> }

export default async function Page({ searchParams }: Props) {
  const { token } = await searchParams
  const link = await readResetLink(token)
  if (link.kind === 'unavailable') return <LinkUnavailable />
  if (link.kind === 'problem')
    return <ResetLinkProblem problem={link.problem} />
  return <ResetPasswordPage token={String(token)} />
}
