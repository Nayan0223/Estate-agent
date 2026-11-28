import { Link } from 'react-router'

import { ArrowLink } from '../components/ArrowLink'
import { Badge } from '../components/Badge'
import { ButtonLink } from '../components/Button'
import { Facts } from '../components/Facts'
import { Hero } from '../components/Hero'
import { ListingCard } from '../components/ListingCard'
import { Photo } from '../components/Photo'
import { PostCard } from '../components/PostCard'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { SoldStrip } from '../components/SoldCard'
import { Stat } from '../components/Stat'
import { BIO, LISTINGS, POSTS, STATS, TESTIMONIALS, featuredListing } from '../data'
import { formatPrice } from '../lib/format'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export function Home() {
  useDocumentTitle()
  const latest = [...LISTINGS]
    .filter((l) => l.slug !== featuredListing.slug)
    .sort((a, b) => b.listed.localeCompare(a.listed))
    .slice(0, 3)
  const quote = TESTIMONIALS[0]
  const f = featuredListing

  return (
    <>
      <Hero />

      {/* Intro */}
      <section className="container-page grid gap-10 py-24 md:grid-cols-12 md:py-32">
        <Reveal className="md:col-span-4">
          <p className="eyebrow text-brass">Independent · Kingsport</p>
        </Reveal>
        <Reveal className="md:col-span-8" delay={0.08}>
          <p className="font-display text-[2rem] leading-[1.15] text-balance sm:text-[2.6rem]">{BIO.heading} One agent, from the first visit to the day the keys change hands.</p>
          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-4">
            <ArrowLink to="/about">About Mara</ArrowLink>
            <ArrowLink to="/valuation">Book a valuation</ArrowLink>
          </div>
        </Reveal>
      </section>

      {/* Featured home */}
      <section className="bg-surface py-20 md:py-28">
        <div className="container-page grid items-center gap-10 md:grid-cols-12 md:gap-14">
          <Reveal className="md:col-span-7">
            <Link to={`/homes/${f.slug}`} className="group block overflow-hidden rounded-[var(--radius-sm)]" tabIndex={-1} aria-hidden>
              <Photo photo={f.photos[0]} ratio="16/11" zoom alt="" />
            </Link>
          </Reveal>
          <Reveal className="md:col-span-5" delay={0.1}>
            <Badge tone="ink">Featured · {f.status}</Badge>
            <p className="eyebrow mt-6 text-[11px] text-muted">{f.area}</p>
            <h2 className="mt-2 font-display text-5xl md:text-6xl">{f.address}</h2>
            <p className="mt-4 text-[17px] text-muted">{f.summary}</p>
            <Facts listing={f} showReceptions className="mt-6" />
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <p className="font-display text-4xl tabular-nums">{formatPrice(f.price)}</p>
              <ButtonLink to={`/homes/${f.slug}`} size="lg">
                View the home
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Latest listings */}
      <section className="container-page py-24 md:py-32">
        <SectionHeading
          eyebrow="For sale"
          title="Newly listed"
          lead="Every home is photographed, measured and visited by me before it goes live."
          action={<ArrowLink to="/homes">All {LISTINGS.length} homes</ArrowLink>}
        />
        <div className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {latest.map((l, i) => (
            <Reveal key={l.slug} delay={i * 0.08}>
              <ListingCard listing={l} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-line">
        <div className="container-page grid grid-cols-2 gap-y-10 py-14 md:grid-cols-4 md:py-16">
          {STATS.map((s) => (
            <Stat key={s.label} value={s.value} label={s.label} className="px-2 md:px-6 md:first:pl-0" />
          ))}
        </div>
      </section>

      {/* Sold */}
      <section className="container-page py-24 md:py-32">
        <SectionHeading eyebrow="Recently sold" title="Sold, and for how much" action={<ArrowLink to="/sold">All past sales</ArrowLink>} />
        <SoldStrip className="mt-14" />
      </section>

      {/* Testimonial */}
      <section className="bg-ink py-24 text-paper md:py-32 on-dark">
        <Reveal className="container-page max-w-4xl text-center">
          <p className="eyebrow text-paper/60">In their words</p>
          <blockquote className="mt-8 font-display text-[2rem] leading-[1.2] text-balance italic sm:text-[2.75rem]">“{quote.quote}”</blockquote>
          <p className="mt-8 text-[15px] text-paper/80">
            {quote.name} · {quote.detail}
          </p>
          <ArrowLink to="/about" tone="light" className="mt-10">
            More from clients
          </ArrowLink>
        </Reveal>
      </section>

      {/* Journal */}
      <section className="container-page py-24 md:py-32">
        <SectionHeading eyebrow="Journal" title="Notes on buying and selling here" action={<ArrowLink to="/blog">Read the journal</ArrowLink>} />
        <div className="mt-14 grid gap-x-8 gap-y-14 md:grid-cols-3">
          {POSTS.slice(0, 3).map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.08}>
              <PostCard post={p} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* Valuation CTA */}
      <section className="on-dark relative isolate overflow-hidden text-white">
        <Photo photo="livingDusk" ratio="auto" className="absolute inset-0 -z-10 !aspect-auto" alt="" />
        <div className="absolute inset-0 -z-10 bg-[#16120d]/55" />
        <div className="container-page flex flex-col items-start gap-8 py-24 md:flex-row md:items-end md:justify-between md:py-32">
          <div className="max-w-2xl">
            <p className="eyebrow text-white/75">Thinking of selling?</p>
            <h2 className="mt-5 font-display text-5xl text-balance md:text-6xl">An honest valuation, in writing, within a day.</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink to="/valuation" variant="light" size="lg">
              Book a valuation
            </ButtonLink>
            <ButtonLink to="/contact" variant="outline-light" size="lg">
              Talk to Mara
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  )
}
