import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { House } from 'lucide-react'

import { ArrowLink } from '../components/ArrowLink'
import { Chip } from '../components/Chip'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { pctOfAsking, SoldCard } from '../components/SoldCard'
import { AREAS, SOLD, type Area } from '../data'
import { useDocumentTitle } from '../lib/useDocumentTitle'

function median(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

export function Sold() {
  useDocumentTitle('Recently sold')
  const [area, setArea] = useState<Area | 'All'>('All')
  const sales = useMemo(
    () => [...SOLD].sort((a, b) => b.date.localeCompare(a.date)).filter((s) => area === 'All' || s.area === area),
    [area],
  )
  const avg = SOLD.reduce((n, s) => n + pctOfAsking(s), 0) / SOLD.length
  const summary = [
    { value: `${avg.toFixed(1)}%`, label: 'Average of asking achieved' },
    { value: `${Math.round(median(SOLD.map((s) => s.days)))} days`, label: 'Median time to agree' },
    { value: `${SOLD.length}`, label: 'Sales completed since July' },
  ]

  return (
    <>
      <PageHeader eyebrow="Past sales" title="Recently sold" lead="A record of the homes I have sold this year: what they were listed at, what they achieved, and how long it took.">
        <dl className="mt-10 grid max-w-3xl grid-cols-3 gap-6 border-t border-line pt-6">
          {summary.map((s) => (
            <div key={s.label} className="flex flex-col-reverse gap-1">
              <dt className="text-[13px] text-muted">{s.label}</dt>
              <dd className="font-display text-4xl tabular-nums md:text-5xl">{s.value}</dd>
            </div>
          ))}
        </dl>
      </PageHeader>
      <section className="container-page pb-24" aria-label="Sold homes">
        <div className="mb-10 flex flex-wrap gap-2" role="group" aria-label="Filter by area">
          {(['All', ...AREAS] as const).map((a) => (
            <Chip key={a} selected={area === a} onClick={() => setArea(a)}>
              {a}
            </Chip>
          ))}
        </div>
        <p className="sr-only" aria-live="polite">
          {sales.length} sales shown
        </p>
        {sales.length ? (
          <motion.div layout className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {sales.map((s) => (
                <motion.div key={s.address} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
                  <SoldCard sale={s} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <EmptyState icon={House} title="Nothing sold here yet" body={`No completed sales in ${area} this year. Homes there are on the market now.`} action={<ArrowLink to="/homes">See homes for sale</ArrowLink>} />
        )}
        <div className="mt-20 flex flex-col items-start gap-6 border-t border-ink/80 pt-10 md:flex-row md:items-end md:justify-between">
          <h2 className="max-w-xl font-display text-4xl text-balance md:text-5xl">Want to know what yours would achieve?</h2>
          <ArrowLink to="/valuation">Request a valuation</ArrowLink>
        </div>
      </section>
    </>
  )
}
