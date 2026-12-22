import { LoginPage, type LoginNotice } from './LoginPage'

type Query = Record<string, string | string[] | undefined>
type Props = { searchParams: Promise<Query> }

function noticeOf({ password, session }: Query): LoginNotice | undefined {
  if (session === 'expired') return 'session-expired'
  return password === 'changed' ? 'password-changed' : undefined
}

export default async function Page({ searchParams }: Props) {
  const query = await searchParams
  const notice = noticeOf(query)
  return (
    <LoginPage
      from={typeof query.from === 'string' ? query.from : undefined}
      // why: a session that ends on an open login swaps the notice.
      key={notice}
      notice={notice}
    />
  )
}
