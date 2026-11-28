import { SOLD, type Sale } from '../data'
import { cx } from '../lib/cx'
import { formatDate, formatPrice } from '../lib/format'
import { Badge } from './Badge'
import { Photo } from './Photo'

export const pctOfAsking = (s: Sale) => (s.achieved / s.asking) * 100

/** A past sale: photo with a Sold ribbon, asking vs achieved, days to sell. */
export function SoldCard({ sale, className }: { sale: Sale; className?: string }) {
  const pct = pctOfAsking(sale)
  const delta = pct - 100
  return (
    <article className={cx('group flex flex-col', className)}>
      <div className="relative overflow-hidden rounded-[var(--radius-sm)]">
        <Photo photo={sale.photo} ratio="4/3" zoom alt={`${sale.address}, sold`} imgClassName="grayscale-[35%] group-hover:grayscale-0" />
        <div className="pointer-events-none absolute top-5 -right-10 rotate-45">
          <Badge tone="ink" className="w-40 justify-center">
            Sold
          </Badge>
        </div>
      </div>
      <p className="eyebrow mt-4 text-[11px] text-muted">{sale.area}</p>
      <h3 className="mt-1 font-display text-[1.6rem] leading-tight">{sale.address}</h3>
      <dl className="mt-3 grid grid-cols-3 gap-3 border-t border-line pt-3 text-[13px]">
        <div>
          <dt className="text-muted">Asking</dt>
          <dd className="mt-0.5 tabular-nums">{formatPrice(sale.asking)}</dd>
        </div>
        <div>
          <dt className="text-muted">Achieved</dt>
          <dd className="mt-0.5 font-medium tabular-nums">{formatPrice(sale.achieved)}</dd>
        </div>
        <div>
          <dt className="text-muted">Of asking</dt>
          <dd className={cx('mt-0.5 font-medium tabular-nums', delta > 0 ? 'text-success' : 'text-muted')}>
            {pct.toFixed(1)}%
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-[13px] text-muted">
        Agreed in {sale.days} days · completed <time dateTime={sale.date}>{formatDate(sale.date, { month: 'long', year: 'numeric' })}</time>
      </p>
      <p className="mt-1 text-[14px] text-ink-2">{sale.note}</p>
    </article>
  )
}

/** The three most recent sales, for the home page. */
export function SoldStrip({ className }: { className?: string }) {
  const recent = [...SOLD].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3)
  return (
    <div className={cx('grid gap-10 sm:grid-cols-2 lg:grid-cols-3', className)}>
      {recent.map((s) => (
        <SoldCard key={s.address} sale={s} />
      ))}
    </div>
  )
}
