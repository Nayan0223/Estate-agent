import { Bath, BedDouble, Maximize2, Sofa } from 'lucide-react'

import type { Listing } from '../data'
import { cx } from '../lib/cx'
import { formatNumber } from '../lib/format'

/** Beds · baths · receptions · size, with icons. */
export function Facts({ listing, className, showReceptions = false }: { listing: Listing; className?: string; showReceptions?: boolean }) {
  const items = [
    { icon: BedDouble, label: `${listing.beds} bed${listing.beds === 1 ? '' : 's'}` },
    { icon: Bath, label: `${listing.baths} bath${listing.baths === 1 ? '' : 's'}` },
    ...(showReceptions ? [{ icon: Sofa, label: `${listing.receptions} reception${listing.receptions === 1 ? '' : 's'}` }] : []),
    { icon: Maximize2, label: `${formatNumber(listing.sqft)} sq ft` },
  ]
  return (
    <ul className={cx('flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted', className)}>
      {items.map(({ icon: Icon, label }) => (
        <li key={label} className="inline-flex items-center gap-1.5">
          <Icon className="size-3.5 text-ink/60" strokeWidth={1.6} aria-hidden />
          {label}
        </li>
      ))}
    </ul>
  )
}
