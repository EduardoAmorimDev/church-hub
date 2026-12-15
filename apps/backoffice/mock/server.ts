import jsonServer from 'json-server'
import type { Request, Response } from 'express'
import { MOCK_API_PORT } from '~/lib/server/environment'
import { createSeed, type MockDb } from './db'
import { handle, type MockRequest, type MockResponse } from './handlers'

function firstString(value: unknown): string | undefined {
  if (typeof value === 'string') return value
  return Array.isArray(value) && typeof value[0] === 'string'
    ? value[0]
    : undefined
}

function toMockRequest(req: Request): MockRequest {
  return {
    method: req.method,
    path: req.path,
    query: Object.fromEntries(
      Object.entries(req.query).map(([key, value]) => [key, firstString(value)])
    ),
    headers: Object.fromEntries(
      Object.entries(req.headers).map(([key, value]) => [
        key,
        firstString(value)
      ])
    ),
    body: req.body
  }
}

function send(res: Response, answer: MockResponse): void {
  res.status(answer.status).set(answer.headers ?? {})
  if (answer.text !== undefined) res.send(answer.text)
  else if (answer.body !== undefined) res.json(answer.body)
  else res.end()
}

// invariant: in memory only; a restart brings the seed back (criterion 23).
const router = jsonServer.router<MockDb>(createSeed())
const server = jsonServer.create()

// why: only the BFF calls the mock, server to server; no browser needs CORS.
server.use(jsonServer.defaults({ noCors: true }))
server.use(jsonServer.bodyParser)
server.use((req, res, next) => {
  const answer = handle(router.db.getState(), toMockRequest(req))
  if (answer) send(res, answer)
  else next()
})
// why: json-server's own REST over the in-memory data, to inspect or edit it.
server.use('/_db', router)

server.listen(MOCK_API_PORT)
