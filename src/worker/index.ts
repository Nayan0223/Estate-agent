import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'

import { LISTINGS } from '../data'
import {
  validateContact,
  validateSubscribe,
  validateValuation,
  validateViewing,
  type FieldErrors,
} from '../shared/validation'

// The Worker in front of the static site. The form routes validate input and
// return a reference; connect them to email, a CRM or a D1 table to keep the
// enquiries. Everything else falls through to the built assets (SPA mode).
type Env = {
  ASSETS: Fetcher
}

const app = new Hono<{ Bindings: Env }>()

app.use('/api/*', bodyLimit({ maxSize: 16 * 1024, onError: (c) => c.json({ error: 'Request is too large.' }, 413) }))

const reference = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`

async function readBody(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = await req.json()
    return body && typeof body === 'object' && !Array.isArray(body) ? (body as Record<string, unknown>) : null
  } catch {
    return null
  }
}

const invalid = (fieldErrors: FieldErrors) =>
  Response.json({ error: 'Please check the highlighted fields.', fieldErrors }, { status: 422 })
const badJson = () => Response.json({ error: 'Send a JSON object.' }, { status: 400 })

app.get('/api/health', (c) => c.json({ ok: true }))

app.get('/api/listings', (c) => c.json({ listings: LISTINGS.map(({ description: _d, ...rest }) => rest) }))

app.post('/api/viewings', async (c) => {
  const body = await readBody(c.req.raw)
  if (!body) return badJson()
  const errors = validateViewing(body)
  if (!errors.listing && !LISTINGS.some((l) => l.slug === body.listing)) errors.listing = 'That home is no longer listed.'
  if (Object.keys(errors).length) return invalid(errors)
  return c.json({ ok: true, demo: true, reference: reference('VW') }, 201)
})

app.post('/api/contact', async (c) => {
  const body = await readBody(c.req.raw)
  if (!body) return badJson()
  const errors = validateContact(body)
  if (Object.keys(errors).length) return invalid(errors)
  return c.json({ ok: true, demo: true, reference: reference('EN') }, 201)
})

app.post('/api/valuations', async (c) => {
  const body = await readBody(c.req.raw)
  if (!body) return badJson()
  const errors = validateValuation(body)
  if (Object.keys(errors).length) return invalid(errors)
  return c.json({ ok: true, demo: true, reference: reference('VL') }, 201)
})

app.post('/api/subscribe', async (c) => {
  const body = await readBody(c.req.raw)
  if (!body) return badJson()
  const errors = validateSubscribe(body)
  if (Object.keys(errors).length) return invalid(errors)
  return c.json({ ok: true, demo: true }, 201)
})

app.all('/api/*', (c) => c.json({ error: 'Not found' }, 404))

app.all('*', (c) => c.env.ASSETS.fetch(c.req.raw))

export default app
