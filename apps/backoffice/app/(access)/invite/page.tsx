import { readInviteLink } from '~/lib/server/accessLink'
import { LinkUnavailable } from '../LinkUnavailable'
import { InvitePage } from './InvitePage'
import { InviteProblem } from './InviteProblem'

type Props = { searchParams: Promise<{ token?: string | string[] }> }

export default async function Page({ searchParams }: Props) {
  const { token } = await searchParams
  const link = await readInviteLink(token)
  if (link.kind === 'unavailable') return <LinkUnavailable />
  if (link.kind === 'problem') return <InviteProblem problem={link.problem} />
  return (
    <InvitePage
      email={link.email}
      name={link.name}
      roles={link.roles}
      token={String(token)}
    />
  )
}
