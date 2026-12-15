export type AppEnvironment = 'development' | 'production'

export const MOCK_API_PORT = 3333
export const MOCK_API_URL = `http://localhost:${MOCK_API_PORT}`
const DEFAULT_API_URL = 'http://localhost:3000'

// why: `next dev` sets NODE_ENV to development and `next start` to production,
// so the environment needs no variable of its own (task dev-mock-environment).
export function appEnvironment(): AppEnvironment {
  return process.env.NODE_ENV === 'development' ? 'development' : 'production'
}

/** The ibfc-server base URL: the json-server mock in development. */
export function backendUrl(): string {
  return appEnvironment() === 'development'
    ? MOCK_API_URL
    : (process.env.API_URL ?? DEFAULT_API_URL)
}
