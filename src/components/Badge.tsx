import type { ReactNode } from 'react'

import { cx } from '../lib/cx'

export type BadgeTone = 'neutral' | 'brass' | 'ink' | 'light' | 'success'

const tones: Record<BadgeTone, string> = {
  neutral: 'bg-sand text-ink-2',
  brass: 'bg-brass-soft text-brass',
  ink: 'bg-ink text-paper',
  light: 'bg-white/90 text-ink backdrop-blur',
  success: 'bg-success/10 text-success',
}

export function Badge({ tone = 'neutral', children, className }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cx(
        'inline-flex h-6 items-center gap-1 rounded-[var(--radius-xs)] px-2 text-[11px] font-medium tracking-[0.14em] uppercase',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
