import { sessionFetch } from '~/lib/server/backend'
import { relayParsed, toAccess } from '~/lib/server/settingsRoute'

export async function GET() {
  return relayParsed(await sessionFetch('/admin/usuarios'), toAccess)
}
