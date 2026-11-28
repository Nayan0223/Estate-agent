import { LayoutGrid, Map as MapIcon, SearchX } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useMemo } from 'react'
import { useSearchParams } from 'react-router'

import { AreaMap } from '../components/AreaMap'
import { Button, TextButton } from '../components/Button'
import { Chip } from '../components/Chip'
import { EmptyState } from '../components/EmptyState'
import { Field, Select } from '../components/Field'
import { ListingCard } from '../components/ListingCard'
import { PageHeader } from '../components/PageHeader'
import { Segmented } from '../components/Segmented'
import { AREAS, LISTINGS, PRICE_STEPS, type Area, type Listing } from '../data'
import { formatPriceShort } from '../lib/format'
import { useDocumentTitle } from '../lib/useDocumentTitle'

type Sort = 'newest' | 'price-asc' | 'price-desc'
type View = 'grid' | 'map'

const BEDS = [0, 1, 2, 3, 4, 5]
const SORTS: { value: Sort; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price-asc', label: 'Price, low to high' },
  { value: 'price-desc', label: 'Price, high to low' },
]

const num = (v: string | null) => {
  const n = Number(v)
  return v && Number.isFinite(n) && n > 0 ? n : 0
}

export function filterListings(listings: Listing[], f: { min: number; max: number; beds: number; areas: Area[]; sort: Sort }) {
  const out = listings.filter(
    (l) =>
      (!f.min || l.price >= f.min) &&
      (!f.max || l.price <= f.max) &&
      l.beds >= f.beds &&
      (f.areas.length === 0 || f.areas.includes(l.area)),
  )
  out.sort((a, b) =>
    f.sort === 'price-asc' ? a.price - b.price : f.sort === 'price-desc' ? b.price - a.price : b.listed.localeCompare(a.listed),
  )
  return out
}

export function Homes() {
  useDocumentTitle('Homes for sale')
  const [params, setParams] = useSearchParams()

  const min = num(params.get('min'))
  const max = num(params.get('max'))
  const beds = num(params.get('beds'))
  const areas = (params.get('area')?.split(',') ?? []).filter((a): a is Area => (AREAS as readonly string[]).includes(a))
  const sortParam = params.get('sort') as Sort | null
  const sort: Sort = SORTS.some((s) => s.value === sortParam) ? (sortParam as Sort) : 'newest'
  const view: View = params.get('view') === 'map' ? 'map' : 'grid'

  const update = (patch: Record<string, string | number | null>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === '' || v === 0 || (k === 'sort' && v === 'newest') || (k === 'view' && v === 'grid')) next.delete(k)
      else next.set(k, String(v))
    }
    setParams(next, { replace: true, preventScrollReset: true })
  }

  const areaKey = areas.join(',')
  const results = useMemo(
    () => filterListings(LISTINGS, { min, max, beds, areas: areaKey ? (areaKey.split(',') as Area[]) : [], sort }),
    [min, max, beds, areaKey, sort],
  )
  const filtered = Boolean(min || max || beds || areas.length)

  const toggleArea = (a: Area) => {
    const next = areas.includes(a) ? areas.filter((x) => x !== a) : [...areas, a]
    update({ area: next.join(',') || null })
  }
  const clear = () => update({ min: null, max: null, beds: null, area: null })

  return (
    <>
      <PageHeader
        eyebrow="For sale"
        title="Homes for sale"
        lead="Every home here has been visited, measured and photographed by me. Filter by price, bedrooms and area, or browse on the map."
      />

      <section aria-label="Filters" className="container-page">
        <div className="grid gap-6 border-y border-line py-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-[repeat(2,minmax(0,170px))_minmax(0,1fr)]">
            <div className="grid grid-cols-2 gap-3 md:col-span-2 xl:col-span-2">
              <Field label="Min price">
                {(p) => (
                  <Select {...p} value={min || ''} onChange={(e) => update({ min: Number(e.target.value) || null })}>
                    <option value="">No min</option>
                    {PRICE_STEPS.filter((s) => !max || s < max).map((s) => (
                      <option key={s} value={s}>
                        {formatPriceShort(s)}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label="Max price">
                {(p) => (
                  <Select {...p} value={max || ''} onChange={(e) => update({ max: Number(e.target.value) || null })}>
                    <option value="">No max</option>
                    {PRICE_STEPS.filter((s) => !min || s > min).map((s) => (
                      <option key={s} value={s}>
                        {formatPriceShort(s)}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            </div>
            <fieldset className="min-w-0 md:col-span-2 xl:col-span-1">
              <legend className="mb-1.5 text-[13px] font-medium">Bedrooms</legend>
              <div className="flex flex-wrap gap-2">
                {BEDS.map((b) => (
                  <Chip key={b} selected={beds === b} onClick={() => update({ beds: b || null })}>
                    {b === 0 ? 'Any' : `${b}+`}
                  </Chip>
                ))}
              </div>
            </fieldset>
            <fieldset className="min-w-0 md:col-span-2 xl:col-span-3">
              <legend className="mb-1.5 text-[13px] font-medium">Area</legend>
              <div className="flex flex-wrap gap-2">
                {AREAS.map((a) => (
                  <Chip key={a} selected={areas.includes(a)} onClick={() => toggleArea(a)}>
                    {a}
                  </Chip>
                ))}
              </div>
            </fieldset>
          </div>
          <div className="w-full lg:w-56">
            <Field label="Sort by">
              {(p) => (
                <Select {...p} value={sort} onChange={(e) => update({ sort: e.target.value })}>
                  {SORTS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 py-6">
          <p className="text-[15px] text-muted" aria-live="polite">
            <span className="font-medium text-ink">{results.length}</span> {results.length === 1 ? 'home' : 'homes'}
            {filtered && (
              <>
                {' '}
                ·{' '}
                <TextButton onClick={clear}>Clear filters</TextButton>
              </>
            )}
          </p>
          <Segmented<View>
            label="View"
            value={view}
            onChange={(v) => update({ view: v })}
            options={[
              { value: 'grid', label: 'Grid', icon: <LayoutGrid className="size-3.5" aria-hidden /> },
              { value: 'map', label: 'Map', icon: <MapIcon className="size-3.5" aria-hidden /> },
            ]}
          />
        </div>
      </section>

      <section aria-label="Results" className="container-page pb-24">
        {results.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No homes match"
            body="Try a wider price range, fewer bedrooms or another area. New homes come on most weeks."
            action={<Button onClick={clear}>Clear filters</Button>}
          />
        ) : view === 'map' ? (
          <AreaMap listings={results} />
        ) : (
          <motion.ul layout className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {results.map((l, i) => (
                <motion.li
                  key={l.slug}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                >
                  <ListingCard listing={l} priority={i < 3} />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        )}
      </section>
    </>
  )
}
