import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { cx } from '../lib/cx'

export function EmptyState({ icon: Icon, title, body, action, className }: { icon: LucideIcon; title: string; body: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cx('flex flex-col items-center rounded-[var(--radius-md)] border border-dashed border-line-strong px-6 py-16 text-center', className)}>
      <span className="mb-5 inline-flex size-14 items-center justify-center rounded-full bg-sand text-ink">
        <Icon className="size-6" strokeWidth={1.4} aria-hidden />
      </span>
      <h2 className="font-display text-3xl">{title}</h2>
      <p className="mt-2 max-w-sm text-[15px] text-muted">{body}</p>
      {action && <div className="mt-7">{action}</div>}
    </div>
  )
}
