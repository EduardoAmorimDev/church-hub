import { sessionFetch } from '~/lib/server/backend'
import { relayData } from '~/lib/server/visitorRoute'

export async function GET() {
  return relayData(await sessionFetch('/admin/grupos-crescimento'))
}
