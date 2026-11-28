import type { ButtonHTMLAttributes } from 'react'

import { cx } from '../lib/cx'

/** A toggle pill for filters. `selected` maps to aria-pressed. */
export function Chip({ selected, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cx(
        'inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-[13px] font-medium transition-[background-color,border-color,color] duration-[var(--duration-fast)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40',
        selected ? 'border-ink bg-ink text-paper' : 'border-line-strong bg-surface text-ink hover:border-ink/60',
        className,
      )}
      {...rest}
    />
  )
}
