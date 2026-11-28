import { AREAS, type Area, type Listing } from '../data'
import { formatPriceShort } from './format'

export type Sort = 'newest' | 'price-asc' | 'price-desc'

/** The filters a buyer can save. Kept free of React so the Worker can use it. */
export type SearchFilters = { min: number; max: number; beds: number; areas: Area[] }

export const num = (v: string | null | undefined) => {
  const n = Number(v)
  return v && Number.isFinite(n) && n > 0 ? n : 0
}

/** Read the filters the homes page keeps in the URL. */
export function parseFilters(params: URLSearchParams): SearchFilters {
  return {
    min: num(params.get('min')),
    max: num(params.get('max')),
    beds: num(params.get('beds')),
    areas: (params.get('area')?.split(',') ?? []).filter((a): a is Area => (AREAS as readonly string[]).includes(a)),
  }
}

export function matchesFilters(listing: Listing, f: SearchFilters) {
  return (
    (!f.min || listing.price >= f.min) &&
    (!f.max || listing.price <= f.max) &&
    listing.beds >= f.beds &&
    (f.areas.length === 0 || f.areas.includes(listing.area))
  )
}

export function filterListings(listings: Listing[], f: SearchFilters & { sort: Sort }) {
  const out = listings.filter((l) => matchesFilters(l, f))
  out.sort((a, b) =>
    f.sort === 'price-asc' ? a.price - b.price : f.sort === 'price-desc' ? b.price - a.price : b.listed.localeCompare(a.listed),
  )
  return out
}

/** "£400k–£750k · 3+ beds · Harbourside, Old Town", or "Any home". */
export function describeFilters(f: SearchFilters) {
  const parts: string[] = []
  if (f.min && f.max) parts.push(`${formatPriceShort(f.min)}–${formatPriceShort(f.max)}`)
  else if (f.min) parts.push(`from ${formatPriceShort(f.min)}`)
  else if (f.max) parts.push(`up to ${formatPriceShort(f.max)}`)
  if (f.beds) parts.push(`${f.beds}+ bed${f.beds === 1 ? '' : 's'}`)
  if (f.areas.length) parts.push(f.areas.join(', '))
  return parts.length ? parts.join(' · ') : 'Any home'
}

/** One subscription per email + filter set; this is what the unique index uses. */
export function filterKey(f: SearchFilters) {
  return [f.min, f.max, f.beds, [...f.areas].sort().join(',')].join('|')
}
