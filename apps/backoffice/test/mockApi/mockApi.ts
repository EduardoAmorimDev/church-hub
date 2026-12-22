import { createSeed, type MockDb } from '~/mock/db'
import { handle, type MockRequest, type MockResponse } from '~/mock/handlers'

export const BEARER = { authorization: 'Bearer access-fake' }

/** why: an unsigned JWT, for a session with roles the login never gives. */
export const bearerWith = (...roles: string[]) => ({
  authorization: `Bearer header-fake.${Buffer.from(
    JSON.stringify({ roles })
  ).toString('base64url')}.assinatura-fake`
})

/** A request to the mock handlers, defaults filled in. */
export function request(
  method: string,
  path: string,
  extra: Partial<Omit<MockRequest, 'method' | 'path'>> = {}
): MockRequest {
  return { method, path, query: {}, headers: {}, body: undefined, ...extra }
}

/** The `Response` the mock server would send for an answer. */
export function toResponse(answer: MockResponse): Response {
  if (answer.text !== undefined) {
    return new Response(answer.text, {
      status: answer.status,
      headers: answer.headers
    })
  }
  if (answer.body === undefined) {
    return new Response(null, {
      status: answer.status,
      headers: answer.headers
    })
  }
  return new Response(JSON.stringify(answer.body), {
    status: answer.status,
    headers: { 'Content-Type': 'application/json', ...answer.headers }
  })
}

function bodyOf(init: RequestInit | undefined): unknown {
  return typeof init?.body === 'string' ? JSON.parse(init.body) : undefined
}

/**
 * Routes every `fetch` the BFF makes into the mock handlers over `db`, as if
 * the json-server mock were running; an unmocked route answers 404.
 */
export function routeFetchToMock(db: MockDb = createSeed()) {
  const fetchSpy = jest
    .spyOn(global, 'fetch')
    .mockImplementation(async (input, init) => {
      const url = new URL(String(input))
      const answer = handle(db, {
        method: init?.method ?? 'GET',
        path: url.pathname,
        query: Object.fromEntries(url.searchParams),
        headers: Object.fromEntries(new Headers(init?.headers).entries()),
        body: bodyOf(init)
      })
      return answer ? toResponse(answer) : new Response(null, { status: 404 })
    })
  return { db, fetchSpy }
}
