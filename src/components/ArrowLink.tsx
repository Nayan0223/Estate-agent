import { ArrowRight } from 'lucide-react'
import { Link, type LinkProps } from 'react-router'

import { cx } from '../lib/cx'

/** Text link with a trailing arrow that nudges on hover, over a hairline rule. */
export function ArrowLink({
  className,
  children,
  tone = 'ink',
  rule = true,
  ...rest
}: LinkProps & { tone?: 'ink' | 'light'; rule?: boolean }) {
  return (
    <Link
      className={cx(
        'group inline-flex min-h-10 items-center gap-3 pb-1 text-[15px] font-medium transition-colors',
        rule && 'border-b',
        tone === 'ink' ? 'border-ink/70 text-ink hover:border-ink' : 'on-dark border-white/70 text-white hover:border-white',
        className,
      )}
      {...rest}
    >
      {children}
      <ArrowRight className="size-4 transition-transform duration-[var(--duration-base)] ease-[var(--ease-out-soft)] group-hover:translate-x-1" strokeWidth={1.6} aria-hidden />
    </Link>
  )
}
