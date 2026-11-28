import { expect, test } from 'bun:test'

import { LISTINGS, type Listing } from '../src/data'
import type { Env } from '../src/worker/env'
import { nextWatermark, runAlerts, type SavedSearchRow } from '../src/worker/searches'

const listing = (overrides: Partial<Listing>): Listing => ({ ...LISTINGS[0], ...overrides })

/** The few D1 calls runAlerts makes, over one in-memory row. */
function fakeDb(row: SavedSearchRow) {
  const rows = [row]
  const db = {
    batch: async () => [],
    prepare(sql: string) {
      const statement = {
        bind(...args: unknown[]) {
          return {
            async run() {
              if (sql.trim().startsWith('UPDATE saved_searches SET watermark')) {
                rows[0].watermark = String(args[0])
              }
              return { success: true }
            },
            async first() {
              return rows[0] ?? null
            },
            async all() {
              return { results: rows }
            },
          }
        },
        async all() {
          return { results: rows }
        },
      }
      return statement
    },
  }
  return { db, rows }
}

test('the watermark advances to the newest home emailed, so a home listed with an older date later is not skipped', async () => {
  const { db, rows } = fakeDb({
    id: 'search-1',
    email: 'buyer@example.test',
    filter_key: '0|0|0|',
    min_price: 0,
    max_price: 0,
    beds: 0,
    areas: '',
    created_at: '2026-11-20T09:00:00.000Z',
    watermark: '2026-11-01',
    unsubscribe_token: 'token-1',
  })

  const firstRun = listing({ slug: 'first-run', address: '1 First Street', listed: '2026-11-08' })
  // Added after that email went out, and dated before today: with the watermark
  // set to today this home would never match and never be emailed.
  const addedLater = listing({ slug: 'added-later', address: '2 Late Lane', listed: '2026-11-15' })

  const sent: { subject: string; to: string[] }[] = []
  const realFetch = globalThis.fetch
  globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
    sent.push(JSON.parse(String(init?.body)))
    return new Response('{"id":"test"}', { status: 200 })
  }) as typeof fetch

  const env = {
    ASSETS: {} as Fetcher,
    DB: db as unknown as D1Database,
    EMAIL_API_KEY: 'test-key',
    EMAIL_FROM: 'alerts@example.test',
  } satisfies Env

  try {
    const run1 = await runAlerts(env, 'https://example.test', [firstRun])
    expect(run1.sent).toBe(1)
    expect(rows[0].watermark).toBe('2026-11-08')
    expect(rows[0].watermark).toBe(nextWatermark([firstRun]))

    const run2 = await runAlerts(env, 'https://example.test', [firstRun, addedLater])
    expect(run2.matched).toBe(1)
    expect(run2.sent).toBe(1)
    expect(sent).toHaveLength(2)
    expect(sent[1].subject).toContain('1 new home')
    expect(sent[1].to).toEqual(['buyer@example.test'])
    expect(rows[0].watermark).toBe('2026-11-15')

    // Nothing is left to send once the watermark reaches the newest home.
    const run3 = await runAlerts(env, 'https://example.test', [firstRun, addedLater])
    expect(run3.sent).toBe(0)
    expect(run3.skipped).toBe(1)
    expect(rows[0].watermark).toBe('2026-11-15')
  } finally {
    globalThis.fetch = realFetch
  }
})
