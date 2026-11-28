import { ArrowLeft, Check, Images, Phone } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'

import { Badge } from '../components/Badge'
import { ButtonLink } from '../components/Button'
import { EmptyState } from '../components/EmptyState'
import { Facts } from '../components/Facts'
import { FloorPlan } from '../components/FloorPlan'
import { Lightbox } from '../components/Lightbox'
import { CompareToggle, ListingCard, SaveButton, statusTone } from '../components/ListingCard'
import { MortgageCalculator } from '../components/MortgageCalculator'
import { Photo } from '../components/Photo'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { ViewingForm } from '../components/ViewingForm'
import { LISTINGS, PHOTOS, SITE, type Listing } from '../data'
import { cx } from '../lib/cx'
import { formatDate, formatNumber, formatPrice } from '../lib/format'
import { useDocumentTitle } from '../lib/useDocumentTitle'

function similar(listing: Listing) {
  return LISTINGS.filter((l) => l.slug !== listing.slug)
    .map((l) => ({ l, score: (l.area === listing.area ? 0 : 1) * 1_000_000 + Math.abs(l.price - listing.price) }))
    .sort((a, b) => a.score - b.score)
    .slice(0, 3)
    .map((x) => x.l)
}

function Gallery({ listing, onOpen }: { listing: Listing; onOpen: (i: number) => void }) {
  const [lead, ...rest] = listing.photos
  const thumbs = rest.slice(0, 4)
  return (
    <div className="relative grid gap-2 md:grid-cols-4 md:grid-rows-2">
      <button
        type="button"
        onClick={() => onOpen(0)}
        className="group relative block overflow-hidden rounded-[var(--radius-sm)] md:col-span-2 md:row-span-2"
        aria-label={`Open photo 1: ${PHOTOS[lead].alt}`}
      >
        <Photo photo={lead} ratio="4/3" zoom loading="eager" className="h-full md:aspect-auto" imgClassName="" alt="" />
      </button>
      {thumbs.map((p, i) => (
        <button
          key={`${p}-${i}`}
          type="button"
          onClick={() => onOpen(i + 1)}
          className="group relative hidden overflow-hidden rounded-[var(--radius-sm)] md:block"
          aria-label={`Open photo ${i + 2}: ${PHOTOS[p].alt}`}
        >
          <Photo photo={p} ratio="4/3" zoom alt="" />
        </button>
      ))}
      <button
        type="button"
        onClick={() => onOpen(0)}
        className="absolute right-3 bottom-3 inline-flex h-10 items-center gap-2 rounded-full bg-paper/95 px-4 text-[13px] font-medium text-ink shadow-[var(--shadow-card)] backdrop-blur transition-colors hover:bg-white"
      >
        <Images className="size-4" strokeWidth={1.6} aria-hidden />
        View all {listing.photos.length} photos
      </button>
    </div>
  )
}

export function ListingPage() {
  const { slug } = useParams()
  const listing = LISTINGS.find((l) => l.slug === slug)
  useDocumentTitle(listing ? listing.address : 'Home not found')
  const [photo, setPhoto] = useState<number | null>(null)

  if (!listing) {
    return (
      <div className="container-page pt-36 pb-24">
        <EmptyState
          icon={Images}
          title="This home is no longer listed"
          body="It may have sold or been withdrawn. Have a look at what is for sale now."
          action={<ButtonLink to="/homes">See homes for sale</ButtonLink>}
        />
      </div>
    )
  }

  const keyFacts: [string, string][] = [
    ['Property type', listing.type],
    ['Tenure', listing.tenure],
    ['Floor area', `${formatNumber(listing.sqft)} sq ft · ${Math.round(listing.sqft / 10.764)} m²`],
    ['Bedrooms', String(listing.beds)],
    ['Bathrooms', String(listing.baths)],
    ['Receptions', String(listing.receptions)],
    ['EPC rating', listing.epc],
    ['Council tax band', listing.councilTax],
    ['Listed', formatDate(listing.listed)],
    ['Postcode', listing.postcode],
  ]

  return (
    <>
      <div className="container-page pt-24 md:pt-28">
        <Link to="/homes" className="group mb-5 inline-flex min-h-10 items-center gap-2 text-[14px] text-muted transition-colors hover:text-ink">
          <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" strokeWidth={1.6} aria-hidden />
          All homes
        </Link>
        <Gallery listing={listing} onOpen={setPhoto} />
      </div>

      <div className="container-page grid gap-12 pt-10 pb-20 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-16">
        <div className="min-w-0">
          <motion.header initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
            <div className="flex flex-wrap items-center gap-3">
              <p className="eyebrow text-brass">
                {listing.area} · {listing.postcode}
              </p>
              <Badge tone={statusTone(listing.status) === 'light' ? 'neutral' : statusTone(listing.status)}>{listing.status}</Badge>
            </div>
            <h1 className="mt-3 font-display text-[2.75rem] text-balance sm:text-6xl">{listing.address}</h1>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <p className="font-display text-4xl tabular-nums">
                <span className="sr-only">Guide price </span>
                {formatPrice(listing.price)}
              </p>
              <div className="flex items-center gap-2">
                <CompareToggle listing={listing} className="border border-line" />
                <SaveButton listing={listing} tone="default" />
              </div>
            </div>
            <Facts listing={listing} showReceptions className="mt-4 border-y border-line py-4 text-[14px]" />
            <p className="mt-6 text-xl leading-relaxed text-pretty text-ink-2">{listing.summary}</p>
          </motion.header>

          <Reveal className="mt-14">
            <h2 className="font-display text-3xl">About this home</h2>
            <div className="mt-5 space-y-5 text-[16px] leading-[1.75] text-ink-2">
              {listing.description.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <ul className="mt-8 grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {listing.features.map((f) => (
                <li key={f} className="flex items-start gap-3 text-[15px]">
                  <Check className="mt-1 size-4 shrink-0 text-brass" strokeWidth={1.8} aria-hidden />
                  {f}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="mt-14">
            <h2 className="font-display text-3xl">Key facts</h2>
            <dl className="mt-5 grid border-t border-line sm:grid-cols-2 sm:gap-x-10">
              {keyFacts.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-line py-3 text-[15px]">
                  <dt className="text-muted">{k}</dt>
                  <dd className="text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal className="mt-14">
            <h2 className="mb-5 font-display text-3xl">Floor plan</h2>
            <FloorPlan listing={listing} />
          </Reveal>

          <Reveal className="mt-14">
            <h2 className="mb-5 font-display text-3xl">Mortgage calculator</h2>
            <MortgageCalculator price={listing.price} />
          </Reveal>
        </div>

        <aside aria-label="Request a viewing" className="lg:self-start [@media(min-width:64rem)_and_(min-height:62rem)]:sticky [@media(min-width:64rem)_and_(min-height:62rem)]:top-24">
          <div className="rounded-[var(--radius-sm)] border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-7">
            <div className="mb-6 flex items-center gap-4 border-b border-line pb-6">
              <Photo photo="portrait" ratio="1/1" className="size-14 shrink-0 rounded-full" alt="" />
              <div>
                <p className="font-display text-2xl leading-tight">Book a viewing</p>
                <p className="text-[13px] text-muted">I show every home myself.</p>
              </div>
            </div>
            <ViewingForm listing={listing} />
            <a href={SITE.phoneHref} className={cx('mt-5 flex min-h-10 items-center justify-center gap-2 text-[14px] text-muted hover:text-ink')}>
              <Phone className="size-4" strokeWidth={1.6} aria-hidden />
              Or call {SITE.phone}
            </a>
          </div>
        </aside>
      </div>

      <section aria-labelledby="similar-heading" className="border-t border-line bg-surface/60 py-20">
        <div className="container-page">
          <SectionHeading eyebrow="You may also like" title={<span id="similar-heading">Similar homes</span>} />
          <ul className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {similar(listing).map((l) => (
              <li key={l.slug}>
                <ListingCard listing={l} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Lightbox photos={listing.photos} index={photo} onClose={() => setPhoto(null)} onIndex={setPhoto} title={listing.address} />
    </>
  )
}
