import { redirect } from 'next/navigation'
import { verifySession } from '~/lib/server/session'

// why: the settings are a modal over any page; their own address only opens
// it over the Home (criterion 2).
export default async function Page() {
  await verifySession()
  redirect('/home?settings=profile')
}
