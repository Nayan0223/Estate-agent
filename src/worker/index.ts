import { Hono, type Context } from 'hono'
import { bodyLimit } from 'hono/body-limit'

import { AREAS, LISTINGS, POSTS, type Area } from '../data'
import { listingSeo, notFoundSeo, pageSeo, postSeo, STATIC_PAGES, type SeoMeta } from '../lib/seo'
import type { SearchFilters } from '../lib/search'
import {
  validateContact,
  validateSearch,
  validateSubscribe,
  validateValuation,
  validateViewing,
  type FieldErrors,
} from '../shared/validation'
import { emailConfigured } from './email'
import type { Env } from './env'
import { runAlerts, saveSearch, unsubscribeSearch } from './searches'
import { headTags, injectHead, robotsTxt, sitemapXml } from './seo'

// The Worker in front of the static site. The form routes validate input and
// return a reference; saved-search routes store their filters in D1 and set up
// the alert emails. Page routes get their metadata written into the built shell
// so crawlers and social scrapers see it without running JavaScript. Everything
// else falls through to the built assets (SPA mode).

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

// Saved searches: the buyer's filters go in D1, and the alert run mails them
// the homes listed since they subscribed.
app.post('/api/searches', async (c) => {
  const body = await readBody(c.req.raw)
  if (!body) return badJson()

  const errors = validateSearch(body)
  const areas = Array.isArray(body.areas) ? body.areas : []
  if (!errors.areas && areas.some((a) => !(AREAS as readonly string[]).includes(String(a)))) {
    errors.areas = 'Choose areas from the list.'
  }
  if (Object.keys(errors).length) return invalid(errors)

  const filters: SearchFilters = {
    min: Math.round(Number(body.min) || 0),
    max: Math.round(Number(body.max) || 0),
    beds: Math.round(Number(body.beds) || 0),
    areas: areas.map((a) => String(a).trim()) as Area[],
  }
  if (!c.env) return c.json({ error: 'Saved searches are not available just yet. Try again later.' }, 503)
  const saved = await saveSearch(c.env, { email: String(body.email).trim().toLowerCase(), filters })
  if (saved === 'no-storage') {
    return c.json({ error: 'Saved searches are not available just yet. Try again later.' }, 503)
  }
  return c.json({ ok: true, duplicate: saved.duplicate, alerts: emailConfigured(c.env) }, saved.duplicate ? 200 : 201)
})

app.get('/api/searches/unsubscribe', async (c) => {
  const token = c.req.query('token')?.trim() ?? ''
  const removed = token && c.env ? await unsubscribeSearch(c.env, token) : false
  return c.html(
    noticePage(
      removed ? 'Unsubscribed' : 'Link not recognised',
      removed
        ? 'You will not get any more emails about that search. Your saved homes in this browser are untouched.'
        : 'That link has already been used or has expired.',
    ),
    removed ? 200 : 404,
  )
})

/** Cron/manual trigger for the alert emails. Bearer-token protected. */
app.post('/api/alerts/run', async (c) => {
  const secret = c.env?.ALERTS_TOKEN
  if (!secret) return c.json({ error: 'Alerts are not configured.' }, 503)
  if (c.req.header('authorization') !== `Bearer ${secret}`) return c.json({ error: 'Unauthorized' }, 401)
  const report = await runAlerts(c.env, originOf(c.req.raw))
  return c.json(report, report.ok ? 200 : 503)
})

app.all('/api/*', (c) => c.json({ error: 'Not found' }, 404))

// ---------------------------------------------------------------------------
// SEO. The page routes below serve the same SPA shell as the assets, with one
// page's title, description, canonical, Open Graph, Twitter and JSON-LD tags
// written into <head> first.
// ---------------------------------------------------------------------------

const originOf = (req: Request) => new URL(req.url).origin

function htmlResponse(request: Request, shell: Response, html: string, meta: SeoMeta, status: number) {
  const headers = new Headers(shell.headers)
  // The injected HTML is a different length and can change at any deploy.
  for (const name of ['content-length', 'etag', 'last-modified', 'content-encoding', 'cache-control']) headers.delete(name)
  headers.set('content-type', 'text/html; charset=utf-8')
  headers.set('cache-control', meta.noindex ? 'no-store' : 'public, max-age=300, s-maxage=300')
  headers.set('x-content-type-options', 'nosniff')
  return new Response(request.method === 'HEAD' ? null : html, { status, headers })
}

async function servePage(c: Context<{ Bindings: Env }>, meta: SeoMeta, status = 200) {
  const url = new URL(c.req.url)
  const shell = await c.env.ASSETS.fetch(
    new Request(new URL('/index.html', url.origin).toString(), { headers: { accept: 'text/html' } }),
  )
  const isHtml = (shell.headers.get('content-type') ?? '').includes('text/html')
  if (!shell.ok || !isHtml) return c.env.ASSETS.fetch(c.req.raw)
  const html = injectHead(await shell.text(), headTags(meta, url.origin))
  return htmlResponse(c.req.raw, shell, html, meta, status)
}

/** Standalone page for the unsubscribe link, in the site's own colours. */
function noticePage(title: string, body: string) {
  return `<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${title} — Mara Lindqvist</title></head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#f5f1eb;color:#1c1b19;font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;padding:24px">
  <main style="max-width:32rem">
    <p style="margin:0;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#8a6a3b">Saved searches</p>
    <h1 style="margin:10px 0 12px;font-size:2rem;font-weight:400">${title}</h1>
    <p style="margin:0 0 24px;color:#57534b;line-height:1.6">${body}</p>
    <a href="/homes" style="color:#8a6a3b">Browse homes for sale</a>
  </main>
</body></html>`
}

app.on(['GET', 'HEAD'], '/robots.txt', (c) =>
  c.body(robotsTxt(originOf(c.req.raw)), 200, {
    'content-type': 'text/plain; charset=utf-8',
    'cache-control': 'public, max-age=3600',
  }),
)

app.on(['GET', 'HEAD'], '/sitemap.xml', (c) =>
  c.body(sitemapXml(originOf(c.req.raw)), 200, {
    'content-type': 'application/xml; charset=utf-8',
    'cache-control': 'public, max-age=3600',
  }),
)

app.on(['GET', 'HEAD'], '/homes/:slug', (c) => {
  const listing = LISTINGS.find((l) => l.slug === c.req.param('slug'))
  return listing
    ? servePage(c, listingSeo(listing, originOf(c.req.raw)))
    : servePage(c, notFoundSeo('This home is no longer listed'), 404)
})

app.on(['GET', 'HEAD'], '/blog/:slug', (c) => {
  const post = POSTS.find((p) => p.slug === c.req.param('slug'))
  return post ? servePage(c, postSeo(post, originOf(c.req.raw))) : servePage(c, notFoundSeo('Article not found'), 404)
})

for (const path of Object.keys(STATIC_PAGES)) {
  app.on(['GET', 'HEAD'], path, (c) => servePage(c, pageSeo(path)))
}

app.all('*', async (c) => {
  const url = new URL(c.req.url)
  // Keep one canonical URL shape for every page.
  if (url.pathname !== '/index.html' && url.pathname.length > 1 && url.pathname.endsWith('/')) {
    return c.redirect(`${url.pathname.replace(/\/+$/, '')}${url.search}`, 308)
  }
  const res = await c.env.ASSETS.fetch(c.req.raw)
  const isHtml = (res.headers.get('content-type') ?? '').includes('text/html')
  const isRead = c.req.method === 'GET' || c.req.method === 'HEAD'
  if (!isHtml || !isRead || url.pathname === '/index.html') return res

  // Any other HTML is the SPA fallback for a path that does not exist, so
  // answer with a real 404 instead of a soft one search engines would index.
  const meta = notFoundSeo('Page not found')
  const html = injectHead(await res.text(), headTags(meta, url.origin))
  return htmlResponse(c.req.raw, res, html, meta, 404)
})

export { app }

export default {
  fetch: app.fetch,
  scheduled(_event, env, ctx) {
    ctx.waitUntil(
      runAlerts(env).then((report) => console.log('saved-search alerts', JSON.stringify(report))),
    )
  },
} satisfies ExportedHandler<Env>
