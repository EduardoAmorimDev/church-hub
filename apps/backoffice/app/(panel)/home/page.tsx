import { verifySession } from '~/lib/server/session'
import { HomePage } from './HomePage'

export default async function Page() {
  await verifySession()
  return <HomePage />
}
