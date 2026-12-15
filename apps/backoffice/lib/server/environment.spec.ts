import { backendFetch } from '~/lib/server/backend'
import {
  MOCK_API_URL,
  appEnvironment,
  backendUrl
} from '~/lib/server/environment'

function runAs(
  nodeEnv: 'development' | 'production' | 'test',
  apiUrl?: string
) {
  const env: NodeJS.ProcessEnv = { ...process.env, NODE_ENV: nodeEnv }
  if (apiUrl === undefined) delete env.API_URL
  else env.API_URL = apiUrl
  jest.replaceProperty(process, 'env', env)
}

afterEach(() => jest.restoreAllMocks())

describe('environment — criteria 1 and 2', () => {
  it('C1 development uses the json-server mock even with API_URL set', () => {
    runAs('development', 'https://api.example.test')

    expect(appEnvironment()).toBe('development')
    expect(backendUrl()).toBe('http://localhost:3333')
    expect(MOCK_API_URL).toBe('http://localhost:3333')
  })

  it('C1 backendFetch sends a development call to the mock', async () => {
    runAs('development', 'https://api.example.test')
    const fetchSpy = jest
      .spyOn(global, 'fetch')
      .mockResolvedValue(new Response(null, { status: 204 }))

    await backendFetch('/perfil')

    expect(fetchSpy).toHaveBeenCalledWith(
      'http://localhost:3333/perfil',
      expect.anything()
    )
  })

  it('C2 production uses API_URL', () => {
    runAs('production', 'https://api.example.test')

    expect(appEnvironment()).toBe('production')
    expect(backendUrl()).toBe('https://api.example.test')
  })

  it('C2 production without API_URL keeps the old default', () => {
    runAs('production')

    expect(backendUrl()).toBe('http://localhost:3000')
  })

  it('C2 test runs as production', () => {
    runAs('test', 'https://api.example.test')

    expect(appEnvironment()).toBe('production')
    expect(backendUrl()).toBe('https://api.example.test')
  })
})
