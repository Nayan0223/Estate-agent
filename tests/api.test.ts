import { expect, test } from 'bun:test'
import { app } from '../src/worker/index'

const routes = [
  '/api/subscribe',
  '/api/contact',
  '/api/viewings',
  '/api/valuations',
]

test('malformed public form input is rejected with JSON rather than a server error', async () => {
  for (const route of routes) {
    for (const body of ['null', '[]', '{}', '{', '{"email": {}}']) {
      const response = await app.request(`https://example.test${route}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
      })
      expect(response.status).toBeGreaterThanOrEqual(400)
      expect(response.status).toBeLessThan(500)
      expect((await response.json()).error).toBeString()
    }
  }
})

test('oversized requests and unknown API routes never fall through to HTML', async () => {
  const oversized = await app.request(`https://example.test${routes[0]}`, {
    method: 'POST',
    body: 'x'.repeat(20_000),
  })
  expect(oversized.status).toBe(413)
  const missing = await app.request('https://example.test/api/missing')
  expect(missing.status).toBe(404)
  expect((await missing.json()).error).toBeString()
})

const post = (route: string, body: unknown) =>
  app.request(`https://example.test${route}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

test('a saved search rejects a bad email, an inverted price range or an unknown area', async () => {
  const badEmail = await post('/api/searches', { email: 'nope', min: 400000 })
  expect(badEmail.status).toBe(422)
  expect((await badEmail.json()).fieldErrors.email).toBeString()

  const inverted = await post('/api/searches', { email: 'buyer@example.test', min: 900000, max: 400000 })
  expect(inverted.status).toBe(422)
  expect((await inverted.json()).fieldErrors.max).toBeString()

  const unknownArea = await post('/api/searches', { email: 'buyer@example.test', areas: ['Atlantis'] })
  expect(unknownArea.status).toBe(422)
  expect((await unknownArea.json()).fieldErrors.areas).toBeString()

  const malformed = await app.request('https://example.test/api/searches', { method: 'POST', body: 'not json' })
  expect(malformed.status).toBe(400)
})

test('alert and unsubscribe routes do not run without their secret or token', async () => {
  const run = await app.request('https://example.test/api/alerts/run', { method: 'POST' })
  expect(run.status).toBe(503)

  const noToken = await app.request('https://example.test/api/searches/unsubscribe')
  expect(noToken.status).toBe(404)
  expect(noToken.headers.get('content-type')).toContain('text/html')
})
