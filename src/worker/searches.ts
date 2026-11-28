import { LISTINGS, SITE, type Area, type Listing } from '../data'
import { formatPrice } from '../lib/format'
import { describeFilters, filterKey, matchesFilters, type SearchFilters } from '../lib/search'
import { emailConfigured, sendMail } from './email'
import type { Env } from './env'

/**
 * Saved searches live in D1, next to where enquiries would go: one row per
 * email + filter set. `watermark` is the date a home must be listed after to
 * count as new for that search, so nobody gets the same home twice.
 */
export type SavedSearchRow = {
  id: string
  email: string
  filter_key: string
  min_price: number
  max_price: number
  beds: number
  areas: string
  created_at: string
  watermark: string
  unsubscribe_token: string
}

const DDL = `CREATE TABLE IF NOT EXISTS saved_searches (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  filter_key TEXT NOT NULL,
  min_price INTEGER NOT NULL DEFAULT 0,
  max_price INTEGER NOT NULL DEFAULT 0,
  beds INTEGER NOT NULL DEFAULT 0,
  areas TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  watermark TEXT NOT NULL,
  unsubscribe_token TEXT NOT NULL,
  UNIQUE (email, filter_key)
)`

const CREATE_INDEX = 'CREATE UNIQUE INDEX IF NOT EXISTS saved_searches_token ON saved_searches (unsubscribe_token)'

let schema: Promise<unknown> | null = null

/** D1 has no migration tool here, so the table is created on first use. */
async function ensureSchema(db: D1Database) {
  schema ??= db.batch([db.prepare(DDL), db.prepare(CREATE_INDEX)])
  try {
    await schema
  } catch (error) {
    schema = null
    throw error
  }
}

const today = () => new Date().toISOString().slice(0, 10)

/** The newest `listed` date in a set of homes, or '' when there are none. */
export function nextWatermark(homes: Listing[]) {
  return homes.reduce((newest, l) => (l.listed > newest ? l.listed : newest), '')
}

/** Homes a saved search has not been emailed yet: listed after its watermark. */
export function dueHomes(listings: Listing[], filters: SearchFilters, watermark: string) {
  return listings.filter((l) => matchesFilters(l, filters) && l.listed > watermark)
}

/** Areas round-trip through D1 as a comma-separated string. */
const filtersOf = (row: SavedSearchRow): SearchFilters => ({
  min: row.min_price,
  max: row.max_price,
  beds: row.beds,
  areas: row.areas ? (row.areas.split(',') as Area[]) : [],
})

export async function saveSearch(
  env: Env | undefined,
  input: { email: string; filters: SearchFilters },
): Promise<'no-storage' | { duplicate: boolean }> {
  const db = env?.DB
  if (!db) return 'no-storage'
  await ensureSchema(db)

  const { email, filters } = input
  const key = filterKey(filters)
  const existing = await db
    .prepare('SELECT id FROM saved_searches WHERE email = ? AND filter_key = ?')
    .bind(email, key)
    .first<{ id: string }>()
  if (existing) return { duplicate: true }

  try {
    await db
      .prepare(
        `INSERT INTO saved_searches
           (id, email, filter_key, min_price, max_price, beds, areas, created_at, watermark, unsubscribe_token)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        crypto.randomUUID(),
        email,
        key,
        filters.min,
        filters.max,
        filters.beds,
        filters.areas.join(','),
        new Date().toISOString(),
        nextWatermark(LISTINGS) || today(),
        crypto.randomUUID().replace(/-/g, ''),
      )
      .run()
  } catch {
    // A concurrent request saved the same search first.
    return { duplicate: true }
  }
  return { duplicate: false }
}

export async function unsubscribeSearch(env: Env | undefined, token: string): Promise<boolean> {
  const db = env?.DB
  if (!db || !token) return false
  await ensureSchema(db)
  const found = await db
    .prepare('SELECT id FROM saved_searches WHERE unsubscribe_token = ?')
    .bind(token)
    .first<{ id: string }>()
  if (!found) return false
  await db.prepare('DELETE FROM saved_searches WHERE unsubscribe_token = ?').bind(token).run()
  return true
}

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function alertMail(row: SavedSearchRow, filters: SearchFilters, fresh: Listing[], base: string) {
  const label = describeFilters(filters)
  const count = fresh.length
  const items = fresh.map(
    (l) =>
      `<tr><td style="padding:14px 0;border-bottom:1px solid #e6e0d6">
        <a href="${base}/homes/${l.slug}" style="color:#1c1b19;font-size:17px;text-decoration:none">${escapeHtml(l.address)}</a>
        <div style="color:#6f6a61;font-size:13px;padding-top:4px">${escapeHtml(l.area)} ${escapeHtml(l.postcode)} · ${l.beds} bed · ${formatPrice(l.price)}</div>
      </td></tr>`,
  )
  const text = fresh.map((l) => `${l.address}, ${l.area} ${l.postcode} — ${l.beds} bed — ${formatPrice(l.price)}\n${base}/homes/${l.slug}`)
  return {
    to: row.email,
    subject: `${count} new ${count === 1 ? 'home' : 'homes'} — ${label}`,
    html: `<!doctype html><html><body style="margin:0;background:#f5f1eb;padding:32px 16px;font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;color:#1c1b19">
  <div style="max-width:560px;margin:0 auto;background:#fffdf9;border:1px solid #e6e0d6;padding:28px">
    <p style="margin:0;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#8a6a3b">New matches</p>
    <h1 style="margin:10px 0 4px;font-size:24px;font-weight:500">${count} new ${count === 1 ? 'home' : 'homes'}</h1>
    <p style="margin:0 0 20px;color:#6f6a61;font-size:14px">Your saved search: ${escapeHtml(label)}</p>
    <table style="width:100%;border-collapse:collapse">${items.join('')}</table>
    <p style="margin:24px 0 0"><a href="${base}/homes" style="color:#8a6a3b">See every home for sale</a></p>
    <p style="margin:28px 0 0;padding-top:16px;border-top:1px solid #e6e0d6;color:#8b857c;font-size:12px">
      ${escapeHtml(SITE.name)} · ${escapeHtml(SITE.phone)}<br>
      You are getting this because you saved a search.
      <a href="${base}/api/searches/unsubscribe?token=${row.unsubscribe_token}" style="color:#8b857c">Unsubscribe</a>.
    </p>
  </div>
</body></html>`,
    text: `${count} new ${count === 1 ? 'home' : 'homes'} matching "${label}"\n\n${text.join('\n\n')}\n\nUnsubscribe: ${base}/api/searches/unsubscribe?token=${row.unsubscribe_token}\n`,
  }
}

export type AlertReport = {
  ok: boolean
  reason?: 'no-storage'
  searches?: number
  matched?: number
  sent?: number
  skipped?: number
  /** Matches held back because email is not configured yet. */
  pending?: number
  failed?: number
}

/**
 * Email every saved search the homes listed since its watermark. Called from
 * the cron trigger and from POST /api/alerts/run.
 */
export async function runAlerts(env: Env, origin?: string, listings: Listing[] = LISTINGS): Promise<AlertReport> {
  const db = env.DB
  if (!db) return { ok: false, reason: 'no-storage' }
  await ensureSchema(db)

  const base = (origin ?? env.PUBLIC_ORIGIN)?.replace(/\/+$/, '')
  const { results } = await db.prepare('SELECT * FROM saved_searches').all<SavedSearchRow>()

  let matched = 0
  let sent = 0
  let skipped = 0
  let pending = 0
  let failed = 0

  for (const row of results) {
    const filters = filtersOf(row)
    const fresh = dueHomes(listings, filters, row.watermark)
    if (!fresh.length) {
      skipped++
      continue
    }
    matched += fresh.length

    // Leave the watermark alone until an email can go out, so nothing is lost.
    if (!emailConfigured(env) || !base) {
      pending++
      continue
    }

    if (!(await sendMail(env, alertMail(row, filters, fresh, base)))) {
      failed++
      continue
    }
    // Advance to the newest home actually emailed, not to today: a home can be
    // added later carrying an older `listed` date, and today would skip it.
    await db.prepare('UPDATE saved_searches SET watermark = ? WHERE id = ?').bind(nextWatermark(fresh), row.id).run()
    sent++
  }

  return { ok: true, searches: results.length, matched, sent, skipped, pending, failed }
}
