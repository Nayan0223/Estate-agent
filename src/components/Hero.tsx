import { ArrowRight, Pause, Play } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'

import { HERO_SLIDES, PHOTOS, SITE, featuredListing } from '../data'
import { formatPrice } from '../lib/format'

const SLIDE_MS = 7000
const EASE = [0.22, 1, 0.36, 1] as const
// Each slide drifts towards a different corner so the loop never repeats exactly.
const DRIFT = [
  { x: '-1.5%', y: '-1%' },
  { x: '1.5%', y: '-1.2%' },
  { x: '-1%', y: '1%' },
  { x: '1.2%', y: '0.8%' },
]

/** Full-bleed hero: slow Ken Burns crossfade, centred name, featured home bar. */
export function Hero() {
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const name = SITE.name.toUpperCase().split(' ')

  useEffect(() => {
    if (paused || reduce) return
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % HERO_SLIDES.length), SLIDE_MS)
    return () => window.clearTimeout(t)
  }, [index, paused, reduce])

  const key = HERO_SLIDES[index]
  const drift = DRIFT[index % DRIFT.length]

  return (
    <section aria-label="Introduction" className="on-dark relative isolate flex h-svh min-h-[560px] flex-col overflow-hidden bg-scrim text-white">
      <div className="absolute inset-0 -z-10" aria-hidden>
        <AnimatePresence initial={false}>
          <motion.div
            key={key}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2.2, ease: 'easeInOut' }}
          >
            <motion.img
              src={PHOTOS[key].src}
              alt=""
              fetchPriority={index === 0 ? 'high' : 'auto'}
              className="absolute inset-0 size-full object-cover will-change-transform"
              initial={{ scale: 1.04, x: '0%', y: '0%' }}
              animate={paused ? undefined : { scale: 1.16, x: drift.x, y: drift.y }}
              transition={{ duration: (SLIDE_MS + 2200) / 1000, ease: 'linear' }}
            />
          </motion.div>
        </AnimatePresence>
        {/* Soft dark overlay so white type holds on bright rooms. */}
        <div className="absolute inset-0 bg-[#16120d]/22" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/35 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/40 to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(0_0_0/0.18),transparent_65%)]" />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-5 pt-10 text-center">
        <h1 className="font-serif leading-[0.97] font-semibold tracking-[0.04em] text-[clamp(3.4rem,1.6rem+5.6vw,6.3rem)] [text-shadow:0_2px_30px_rgb(0_0_0/0.18)]">
          {name.map((word, i) => (
            <span key={word} className="block overflow-hidden pb-[0.06em]">
              <motion.span
                className="block"
                initial={{ y: '105%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 1.2, delay: 0.25 + i * 0.14, ease: EASE }}
              >
                {word}
              </motion.span>
            </span>
          ))}
          <span className="sr-only">, {SITE.role}</span>
        </h1>
        <motion.p
          aria-hidden
          className="mt-[1.6rem] pl-[0.4em] font-sans text-[clamp(1.05rem,0.7rem+1.05vw,1.7rem)] font-normal tracking-[0.4em] uppercase"
          initial={{ opacity: 0, letterSpacing: '0.7em' }}
          animate={{ opacity: 1, letterSpacing: '0.4em' }}
          transition={{ duration: 1.6, delay: 0.75, ease: EASE }}
        >
          {SITE.role}
        </motion.p>
      </div>

      <div className="flex items-end justify-between gap-4 px-5 pb-[12px] md:px-[34px]">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 1.1, ease: EASE }}>
          <Link
            to={`/homes/${featuredListing.slug}`}
            className="group relative inline-flex min-h-11 items-baseline gap-x-[14px] pr-[14px] pb-[5px] pl-[10px] text-[clamp(0.95rem,0.55rem+1.25vw,1.65rem)] font-normal whitespace-nowrap sm:gap-x-[22px] sm:pr-[22px] sm:pl-[14px] md:gap-x-[28px]"
          >
            <span className="text-white/75">Featured</span>
            <span>{featuredListing.address}</span>
            <span className="tabular-nums">{formatPrice(featuredListing.price)}</span>
            <ArrowRight className="size-[1.05em] translate-y-[0.18em] self-baseline transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:translate-x-1.5" strokeWidth={1.6} aria-hidden />
            <span className="absolute inset-x-0 bottom-0 h-px origin-left bg-white/85 transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-x-[1.04]" />
          </Link>
        </motion.div>

        <div className="hidden items-center gap-3 pb-1.5 text-[12px] tracking-[0.18em] text-white/70 sm:flex">
          <span className="tabular-nums" aria-hidden>
            {String(index + 1).padStart(2, '0')} / {String(HERO_SLIDES.length).padStart(2, '0')}
          </span>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Play background slideshow' : 'Pause background slideshow'}
            className="inline-flex size-10 items-center justify-center rounded-full border border-white/35 transition-colors hover:border-white hover:bg-white/10"
          >
            {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
          </button>
        </div>
      </div>
    </section>
  )
}
