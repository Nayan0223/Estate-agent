import { Heart } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { ArrowLink } from '../components/ArrowLink'
import { Button, ButtonLink } from '../components/Button'
import { EmptyState } from '../components/EmptyState'
import { ListingCard } from '../components/ListingCard'
import { PageHeader } from '../components/PageHeader'
import { useToast } from '../components/Toast'
import { LISTINGS } from '../data'
import { formatPrice } from '../lib/format'
import { useShortlist } from '../lib/shortlist'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export function Saved() {
  useDocumentTitle('Saved homes')
  const { saved, clearSaved, compare, toggleCompare } = useShortlist()
  const toast = useToast()
  const homes = saved.map((s) => LISTINGS.find((l) => l.slug === s)).filter((l) => !!l)
  const total = homes.reduce((sum, l) => sum + l.price, 0)

  function compareAll() {
    const slugs = homes.slice(0, 3).map((h) => h.slug)
    let added = 0
    for (const slug of slugs) {
      if (!compare.includes(slug) && toggleCompare(slug)) added++
    }
    toast(added ? `Added ${added} to compare` : 'Already in compare')
  }

  return (
    <>
      <PageHeader
        eyebrow="Your shortlist"
        title="Saved homes"
        lead="Homes you save are kept on this device, so they will still be here next time. Tap the heart on any home to add or remove it."
      >
        {homes.length > 0 && (
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            <p className="text-[15px] text-muted">
              <span className="font-medium text-ink">{homes.length}</span> {homes.length === 1 ? 'home' : 'homes'} · from{' '}
              {formatPrice(Math.min(...homes.map((h) => h.price)))} to {formatPrice(Math.max(...homes.map((h) => h.price)))}
              <span className="sr-only">, {formatPrice(total)} in total</span>
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={compareAll} disabled={homes.length < 2}>
                Compare {Math.min(homes.length, 3)}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  clearSaved()
                  toast('Cleared your saved homes')
                }}
              >
                Clear all
              </Button>
            </div>
          </div>
        )}
      </PageHeader>

      <section className="container-page pb-28">
        {homes.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Nothing saved yet"
            body="Tap the heart on a home to keep it here while you think it over."
            action={<ButtonLink to="/homes">Browse homes</ButtonLink>}
          />
        ) : (
          <motion.ul layout className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {homes.map((l) => (
                <motion.li
                  key={l.slug}
                  layout
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                >
                  <ListingCard listing={l} />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        )}
        {homes.length > 0 && (
          <div className="mt-16 flex flex-wrap gap-x-8 gap-y-4 border-t border-line pt-8">
            <ArrowLink to="/homes">Keep browsing</ArrowLink>
            <ArrowLink to="/contact">Ask about these homes</ArrowLink>
          </div>
        )}
      </section>
    </>
  )
}
