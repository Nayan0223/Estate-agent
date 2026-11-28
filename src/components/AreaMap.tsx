import { X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'

import type { Area, Listing } from '../data'
import { cx } from '../lib/cx'
import { formatPrice, formatPriceShort } from '../lib/format'
import { ArrowLink } from './ArrowLink'
import { Badge } from './Badge'
import { IconButton } from './Button'
import { Facts } from './Facts'
import { Photo } from './Photo'
import { statusTone } from './ListingCard'

// Label positions on the illustrated map, in viewBox units (1000 × 700).
const AREA_LABELS: Record<Area, { x: number; y: number }> = {
  Parkhill: { x: 190, y: 120 },
  'Old Town': { x: 445, y: 365 },
  Harbourside: { x: 690, y: 330 },
  Riverside: { x: 300, y: 650 },
  Westcliff: { x: 95, y: 470 },
}

/** Illustrated town map: paper, sea, river, park, roads and area names. */
function MapArt() {
  return (
    <svg viewBox="0 0 1000 700" className="absolute inset-0 size-full" aria-hidden>
      <defs>
        <filter id="map-paper">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0 0.33  0 0 0 0.07 0" />
        </filter>
        <pattern id="map-waves" width="28" height="14" patternUnits="userSpaceOnUse">
          <path d="M0 7 Q 7 3 14 7 T 28 7" fill="none" stroke="#8fa6b2" strokeWidth="0.8" opacity="0.6" />
        </pattern>
        <pattern id="map-trees" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="6" cy="6" r="3.2" fill="#9db08c" />
          <circle cx="17" cy="15" r="2.6" fill="#9db08c" />
        </pattern>
      </defs>
      <rect width="1000" height="700" fill="#efe9de" />
      {/* Sea and harbour */}
      <path d="M880 0 L1000 0 L1000 700 L840 700 Q 860 620 905 560 Q 940 500 900 430 Q 860 380 890 300 Q 930 200 880 120 Q 860 60 880 0 Z" fill="#c9d6dc" />
      <path d="M880 0 L1000 0 L1000 700 L840 700 Q 860 620 905 560 Q 940 500 900 430 Q 860 380 890 300 Q 930 200 880 120 Q 860 60 880 0 Z" fill="url(#map-waves)" />
      <path d="M905 560 Q 860 520 800 500 Q 760 470 790 430 Q 830 400 900 430" fill="#c9d6dc" />
      {/* Harbour walls */}
      <path d="M790 430 L 860 400" stroke="#8a8073" strokeWidth="5" strokeLinecap="round" />
      <path d="M800 500 L 870 520" stroke="#8a8073" strokeWidth="5" strokeLinecap="round" />
      <circle cx="864" cy="398" r="6" fill="#fbf9f5" stroke="#8a8073" strokeWidth="2" />
      {/* River */}
      <path d="M-10 560 C 120 600 220 520 330 600 S 560 700 660 610 S 760 520 820 500" fill="none" stroke="#c9d6dc" strokeWidth="26" strokeLinecap="round" />
      <path d="M-10 560 C 120 600 220 520 330 600 S 560 700 660 610 S 760 520 820 500" fill="none" stroke="#b6c7cf" strokeWidth="2" strokeDasharray="3 9" />
      {/* Park */}
      <path d="M60 40 L 330 30 Q 360 120 320 210 L 90 230 Q 40 140 60 40 Z" fill="#cfd8c0" />
      <path d="M60 40 L 330 30 Q 360 120 320 210 L 90 230 Q 40 140 60 40 Z" fill="url(#map-trees)" opacity="0.8" />
      <ellipse cx="220" cy="150" rx="40" ry="18" fill="#c9d6dc" />
      {/* Roads */}
      <g fill="none" stroke="#fbf9f5" strokeLinecap="round">
        <path d="M0 300 C 200 290 420 260 620 300 S 820 380 870 360" strokeWidth="14" />
        <path d="M380 0 C 400 160 360 300 420 460 S 520 640 540 700" strokeWidth="12" />
        <path d="M0 420 C 160 400 260 450 380 430" strokeWidth="9" />
        <path d="M620 300 C 640 380 700 420 780 440" strokeWidth="9" />
        <path d="M600 0 C 620 120 640 200 620 300" strokeWidth="9" />
        <path d="M150 230 C 170 300 140 380 160 460" strokeWidth="7" />
        <path d="M420 460 C 520 470 600 470 660 520" strokeWidth="7" />
        <path d="M700 120 C 760 160 800 220 860 240" strokeWidth="6" />
      </g>
      <g fill="none" stroke="#e0d8cc" strokeLinecap="round">
        <path d="M0 300 C 200 290 420 260 620 300 S 820 380 870 360" strokeWidth="1" />
        <path d="M380 0 C 400 160 360 300 420 460 S 520 640 540 700" strokeWidth="1" />
      </g>
      {/* Old Town lanes */}
      <g stroke="#e0d8cc" strokeWidth="3" strokeLinecap="round">
        <path d="M300 360 L 460 380" />
        <path d="M320 400 L 450 330" />
        <path d="M360 300 L 380 410" />
      </g>
      {/* Railway */}
      <path d="M0 250 C 250 240 500 210 700 120 S 880 40 900 20" fill="none" stroke="#a79c8d" strokeWidth="2" strokeDasharray="10 6" />
      <rect x="452" y="218" width="26" height="12" rx="2" fill="#a79c8d" />
      {/* Area labels */}
      {(Object.entries(AREA_LABELS) as [Area, { x: number; y: number }][]).map(([name, p]) => (
        <text key={name} x={p.x} y={p.y} textAnchor="middle" fontFamily="DM Sans, sans-serif" fontSize="15" letterSpacing="4" fill="#7d7468">
          {name.toUpperCase()}
        </text>
      ))}
      <text x="945" y="220" textAnchor="middle" fontFamily="Cormorant Garamond, serif" fontStyle="italic" fontSize="22" fill="#6f8a97" transform="rotate(90 945 220)">
        The Sound
      </text>
      <text x="520" y="676" fontFamily="Cormorant Garamond, serif" fontStyle="italic" fontSize="18" fill="#6f8a97">
        River Kings
      </text>
      {/* Compass */}
      <g transform="translate(60 640)">
        <circle r="22" fill="#fbf9f5" stroke="#c9bfb0" />
        <path d="M0 -16 L 5 0 L 0 16 L -5 0 Z" fill="#1b1916" />
        <path d="M0 0 L 5 0 L 0 16 L -5 0 Z" fill="#c9bfb0" />
        <text y="-28" textAnchor="middle" fontFamily="DM Sans, sans-serif" fontSize="12" fill="#665f56">
          N
        </text>
      </g>
      {/* Scale */}
      <g transform="translate(110 660)" fontFamily="DM Sans, sans-serif" fontSize="11" fill="#665f56">
        <rect width="60" height="4" fill="#1b1916" />
        <rect x="60" width="60" height="4" fill="#fbf9f5" stroke="#1b1916" strokeWidth="0.8" />
        <text y="-6">0</text>
        <text x="120" y="-6" textAnchor="middle">
          500 m
        </text>
      </g>
      <rect width="1000" height="700" filter="url(#map-paper)" />
    </svg>
  )
}

/** Map view of the results: illustrated map with price pins, plus a compact list beside it. */
export function AreaMap({ listings }: { listings: Listing[] }) {
  const [selected, setSelected] = useState<string | null>(null)
  const [hovered, setHovered] = useState<string | null>(null)
  const active = listings.find((l) => l.slug === selected) ?? null

  useEffect(() => {
    if (!selected) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [selected])

  // Drop the selection if filters remove that home.
  useEffect(() => {
    if (selected && !listings.some((l) => l.slug === selected)) setSelected(null)
  }, [listings, selected])

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
      <div className="relative overflow-hidden rounded-[var(--radius-sm)] border border-line bg-sand lg:sticky lg:top-24 lg:self-start">
        <div className="relative aspect-[10/7] w-full">
          <MapArt />
          {listings.map((l) => {
            const on = l.slug === selected || l.slug === hovered
            return (
              <button
                key={l.slug}
                type="button"
                onClick={() => setSelected(l.slug === selected ? null : l.slug)}
                onMouseEnter={() => setHovered(l.slug)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(l.slug)}
                onBlur={() => setHovered(null)}
                aria-label={`${formatPriceShort(l.price)} — ${l.address}, ${formatPrice(l.price)}`}
                aria-pressed={l.slug === selected}
                className={cx(
                  'absolute -translate-x-1/2 -translate-y-full rounded-full px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap tabular-nums shadow-[0_6px_14px_-6px_rgb(27_25_22/0.5)] transition-[transform,background-color,color] duration-[var(--duration-fast)] ease-[var(--ease-out-soft)]',
                  'before:absolute before:-inset-x-1 before:-inset-y-2.5 after:absolute after:top-full after:left-1/2 after:-ml-1 after:border-4 after:border-transparent',
                  on
                    ? 'z-20 -translate-y-[calc(100%+4px)] scale-110 bg-ink text-paper after:border-t-ink'
                    : 'z-10 bg-surface text-ink after:border-t-surface hover:bg-white',
                )}
                style={{ left: `${l.map.x}%`, top: `${l.map.y}%` }}
              >
                {formatPriceShort(l.price)}
              </button>
            )
          })}
        </div>

        <AnimatePresence>
          {active && (
            <motion.div
              key={active.slug}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-30 m-2 flex gap-3 rounded-[var(--radius-sm)] bg-paper p-3 shadow-[var(--shadow-float)] sm:absolute sm:bottom-3 sm:left-3 sm:m-0 sm:w-[340px]"
              role="group"
              aria-label={`Preview of ${active.address}`}
            >
              <Photo photo={active.photos[0]} ratio="1/1" className="w-24 shrink-0 rounded-[var(--radius-xs)] sm:w-28" alt="" />
              <div className="min-w-0 flex-1 pr-8">
                <Badge tone={statusTone(active.status)} className="mb-1">
                  {active.status}
                </Badge>
                <p className="truncate font-display text-xl leading-tight">{active.address}</p>
                <p className="text-[15px] font-medium tabular-nums">{formatPrice(active.price)}</p>
                <Facts listing={active} className="mt-1 gap-x-3 text-[12px]" />
                <ArrowLink to={`/homes/${active.slug}`} rule={false} className="mt-1 min-h-8 text-[13px]">
                  View home
                </ArrowLink>
              </div>
              <IconButton aria-label="Close preview" size="sm" onClick={() => setSelected(null)} className="absolute top-2 right-2 border-transparent bg-transparent">
                <X className="size-4" />
              </IconButton>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ul className="flex flex-col divide-y divide-line border-y border-line lg:max-h-[calc(100svh-8rem)] lg:overflow-y-auto">
        {listings.map((l) => (
          <li
            key={l.slug}
            onMouseEnter={() => setHovered(l.slug)}
            onMouseLeave={() => setHovered(null)}
            className={cx('transition-colors', (hovered === l.slug || selected === l.slug) && 'bg-sand/60')}
          >
            <Link to={`/homes/${l.slug}`} className="group flex items-center gap-4 p-3" onFocus={() => setHovered(l.slug)} onBlur={() => setHovered(null)}>
              <Photo photo={l.photos[0]} ratio="4/3" zoom className="w-28 shrink-0 rounded-[var(--radius-xs)] sm:w-32" alt="" />
              <div className="min-w-0 flex-1">
                <p className="eyebrow text-[10px] text-muted">{l.area}</p>
                <p className="truncate font-display text-xl leading-tight">{l.address}</p>
                <p className="text-[15px] font-medium tabular-nums">{formatPrice(l.price)}</p>
                <Facts listing={l} className="mt-0.5 gap-x-3 text-[12px]" />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
