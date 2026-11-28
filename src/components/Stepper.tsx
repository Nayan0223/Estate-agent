import { Check } from 'lucide-react'

import { cx } from '../lib/cx'

/** Numbered progress for a multi-step form. Completed steps can be revisited. */
export function Stepper({ steps, current, onSelect, className }: { steps: string[]; current: number; onSelect?: (i: number) => void; className?: string }) {
  return (
    <ol className={cx('flex items-center gap-2', className)}>
      {steps.map((label, i) => {
        const done = i < current
        const active = i === current
        const clickable = done && onSelect
        const inner = (
          <>
            <span
              className={cx(
                'inline-flex size-8 shrink-0 items-center justify-center rounded-full border text-[13px] font-medium transition-colors duration-[var(--duration-base)]',
                active && 'border-ink bg-ink text-paper',
                done && 'border-ink text-ink',
                !active && !done && 'border-line-strong text-muted',
              )}
            >
              {done ? <Check className="size-3.5" aria-hidden /> : i + 1}
            </span>
            <span className={cx('hidden text-[13px] sm:inline', active ? 'font-medium text-ink' : 'text-muted')}>{label}</span>
            <span className="sr-only">{done ? ' (complete)' : active ? '' : ' (not started)'}</span>
          </>
        )
        return (
          <li key={label} aria-current={active ? 'step' : undefined} className="flex flex-1 items-center gap-2 last:flex-none">
            {clickable ? (
              <button type="button" onClick={() => onSelect(i)} className="inline-flex min-h-10 items-center gap-2 rounded-full hover:opacity-80" aria-label={`Back to step ${i + 1}: ${label}`}>
                {inner}
              </button>
            ) : (
              <span className="inline-flex min-h-10 items-center gap-2">{inner}</span>
            )}
            {i < steps.length - 1 && <span aria-hidden className={cx('h-px flex-1 transition-colors', done ? 'bg-ink' : 'bg-line-strong')} />}
          </li>
        )
      })}
    </ol>
  )
}
