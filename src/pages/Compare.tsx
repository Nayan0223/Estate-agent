import { Columns3, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

import { Badge } from '../components/Badge'
import { Button, ButtonLink, IconButton } from '../components/Button'
import { EmptyState } from '../components/EmptyState'
import { statusTone } from '../components/ListingCard'
import { PageHeader } from '../components/PageHeader'
import { Photo } from '../components/Photo'
import { LISTINGS, type Listing } from '../data'
import { cx } from '../lib/cx'
import { formatDate, formatNumber, formatPrice } from '../lib/format'
import { monthlyRepayment } from '../lib/mortgage'
import { COMPARE_LIMIT, useShortlist } from '../lib/shortlist'
import { useDocumentTitle } from '../lib/useDocumentTitle'

type Row = { label: string; value: (l: Listing) => ReactNode; best?: (homes: Listing[]) => string | null }

const pick = (homes: Listing[], score: (l: Listing) => number, dir: 'min' | 'max') => {
  if (homes.length < 2) return null
  const sorted = [...homes].sort((a, b) => (dir === 'min' ? score(a) - score(b) : score(b) - score(a)))
  return score(sorted[0]) === score(sorted[1]) ? null : sorted[0].slug
}

const ROWS: Row[] = [
  { label: 'Price', value: (l) => formatPrice(l.price), best: (h) => pick(h, (l) => l.price, 'min') },
  { label: 'Price per sq ft', value: (l) => formatPrice(Math.round(l.price / l.sqft)), best: (h) => pick(h, (l) => l.price / l.sqft, 'min') },
  { label: 'Est. monthly repayment', value: (l) => `${formatPrice(Math.round(monthlyRepayment(l.price * 0.8, 4.5, 25)))}`, best: (h) => pick(h, (l) => l.price, 'min') },
  { label: 'Area', value: (l) => l.area },
  { label: 'Type', value: (l) => l.type },
  { label: 'Bedrooms', value: (l) => l.beds, best: (h) => pick(h, (l) => l.beds, 'max') },
  { label: 'Bathrooms', value: (l) => l.baths, best: (h) => pick(h, (l) => l.baths, 'max') },
  { label: 'Receptions', value: (l) => l.receptions, best: (h) => pick(h, (l) => l.receptions, 'max') },
  { label: 'Floor area', value: (l) => `${formatNumber(l.sqft)} sq ft`, best: (h) => pick(h, (l) => l.sqft, 'max') },
  { label: 'Tenure', value: (l) => l.tenure },
  { label: 'EPC rating', value: (l) => l.epc, best: (h) => pick(h, (l) => l.epc.charCodeAt(0), 'min') },
  { label: 'Council tax band', value: (l) => l.councilTax },
  { label: 'Listed', value: (l) => formatDate(l.listed, { day: 'numeric', month: 'short' }) },
  {
    label: 'Highlights',
    value: (l) => (
      <ul className="space-y-1 text-[14px] text-muted">
        {l.features.slice(0, 3).map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
    ),
  },
]

export function Compare() {
  useDocumentTitle('Compare homes')
  const { compare, removeCompare, clearCompare, toggleCompare } = useShortlist()
  const homes = compare.map((s) => LISTINGS.find((l) => l.slug === s)).filter((l) => !!l)
  const suggestions = LISTINGS.filter((l) => !compare.includes(l.slug)).slice(0, 4)
  const cols = `minmax(150px,0.8fr) repeat(${homes.length}, minmax(220px,1fr))`

  return (
    <>
      <PageHeader
        eyebrow="Side by side"
        title="Compare homes"
        lead={`Put up to ${COMPARE_LIMIT} homes next to each other. The best figure in each row is marked. Your list is kept on this device.`}
      />

      <section className="container-page pb-28">
        {homes.length === 0 ? (
          <EmptyState
            icon={Columns3}
            title="Nothing to compare yet"
            body={`Choose “Compare” on up to ${COMPARE_LIMIT} homes and they will line up here.`}
            action={<ButtonLink to="/homes">Browse homes</ButtonLink>}
          />
        ) : (
          <>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[15px] text-muted">
                {homes.length} of {COMPARE_LIMIT} chosen
              </p>
              <Button variant="ghost" size="sm" onClick={clearCompare}>
                Clear compare
              </Button>
            </div>
            <div className="-mx-5 overflow-x-auto px-5 pb-4 md:mx-0 md:px-0" tabIndex={0} role="region" aria-label="Comparison table, scrolls sideways">
              <table className="w-full min-w-max border-collapse text-left md:min-w-0" style={{ display: 'grid', gridTemplateColumns: cols }}>
                <thead className="contents">
                  <tr className="contents">
                    <th scope="col" className="pb-5">
                      <span className="sr-only">Detail</span>
                    </th>
                    <AnimatePresence>
                      {homes.map((l) => (
                        <motion.th
                          key={l.slug}
                          scope="col"
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="col-span-1 px-3 pb-5 align-top font-normal"
                        >
                          <div className="group relative">
                            <Link to={`/homes/${l.slug}`} className="block overflow-hidden rounded-[var(--radius-sm)]" tabIndex={-1} aria-hidden>
                              <Photo photo={l.photos[0]} ratio="4/3" zoom alt="" />
                            </Link>
                            <IconButton tone="glass" size="sm" aria-label={`Remove ${l.address} from compare`} onClick={() => removeCompare(l.slug)} className="absolute top-2 right-2">
                              <X className="size-4" />
                            </IconButton>
                            <Badge tone={statusTone(l.status)} className="absolute top-3 left-3">
                              {l.status}
                            </Badge>
                          </div>
                          <Link to={`/homes/${l.slug}`} className="link-underline mt-3 inline-block font-display text-[1.5rem] leading-tight">
                            {l.address}
                          </Link>
                        </motion.th>
                      ))}
                    </AnimatePresence>
                  </tr>
                </thead>
                <tbody className="contents">
                  {ROWS.map((row) => {
                    const best = row.best?.(homes)
                    return (
                      <tr key={row.label} className="contents">
                        <th scope="row" className="border-t border-line py-3.5 pr-3 text-[13px] font-medium text-muted">
                          {row.label}
                        </th>
                        {homes.map((l) => (
                          <td
                            key={l.slug}
                            className={cx('border-t border-line px-3 py-3.5 text-[15px] tabular-nums', best === l.slug && 'bg-brass-soft/70 font-medium')}
                          >
                            {row.value(l)}
                            {best === l.slug && <span className="ml-2 align-middle text-[11px] tracking-[0.14em] text-brass uppercase">Best</span>}
                          </td>
                        ))}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {homes.length < COMPARE_LIMIT && (
          <div className="mt-16 border-t border-line pt-10">
            <h2 className="font-display text-3xl">Add a home</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {suggestions.map((l) => (
                <li key={l.slug} className="flex items-center gap-3 rounded-[var(--radius-sm)] border border-line bg-surface p-2.5">
                  <Photo photo={l.photos[0]} ratio="1/1" className="w-16 shrink-0 rounded-[var(--radius-xs)]" alt="" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-medium">{l.address}</p>
                    <p className="text-[13px] text-muted tabular-nums">{formatPrice(l.price)}</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => toggleCompare(l.slug)} aria-label={`Add ${l.address} to compare`}>
                    Add
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </>
  )
}
