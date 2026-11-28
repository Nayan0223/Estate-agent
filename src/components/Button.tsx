import { LoaderCircle } from 'lucide-react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'

import { cx } from '../lib/cx'

export type ButtonVariant = 'solid' | 'outline' | 'ghost' | 'light' | 'outline-light'
export type ButtonSize = 'sm' | 'md' | 'lg'

const base =
  'relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-xs)] font-sans font-medium tracking-[0.01em] transition-[background-color,color,border-color,transform,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-out-soft)] active:translate-y-px disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45'

const variants: Record<ButtonVariant, string> = {
  solid: 'bg-ink text-paper hover:bg-ink-2 active:bg-black',
  outline: 'border border-ink/80 text-ink hover:bg-ink hover:text-paper',
  ghost: 'text-ink hover:bg-sand active:bg-line',
  light: 'bg-paper text-ink hover:bg-white on-dark',
  'outline-light': 'border border-white/70 text-white hover:bg-white hover:text-ink on-dark',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-10 px-4 text-[13px]',
  md: 'h-11 px-5 text-sm',
  lg: 'h-13 px-7 text-[15px]',
}

export function buttonClass(variant: ButtonVariant = 'solid', size: ButtonSize = 'md', className?: string) {
  return cx(base, variants[variant], sizes[size], className)
}

type Common = { variant?: ButtonVariant; size?: ButtonSize; icon?: ReactNode; iconRight?: ReactNode }

export function Button({
  variant = 'solid',
  size = 'md',
  loading = false,
  icon,
  iconRight,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: Common & ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button
      type={type}
      className={buttonClass(variant, size, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : icon}
      <span>{children}</span>
      {!loading && iconRight}
    </button>
  )
}

export function ButtonLink({ variant = 'solid', size = 'md', icon, iconRight, className, children, ...rest }: Common & LinkProps) {
  return (
    <Link className={buttonClass(variant, size, className)} {...rest}>
      {icon}
      <span>{children}</span>
      {iconRight}
    </Link>
  )
}

/** Square icon-only button. Always pass an aria-label. */
export function IconButton({
  className,
  tone = 'default',
  size = 'md',
  pressed,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'default' | 'glass' | 'ink' | 'bare'; size?: 'sm' | 'md'; pressed?: boolean; 'aria-label': string }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cx(
        'inline-flex shrink-0 items-center justify-center rounded-full transition-[background-color,color,transform] duration-[var(--duration-fast)] active:scale-95 disabled:pointer-events-none disabled:opacity-40',
        size === 'md' ? 'size-11' : 'size-10',
        tone === 'default' && 'border border-line bg-surface text-ink hover:border-line-strong hover:bg-white',
        tone === 'glass' && 'bg-white/85 text-ink shadow-sm backdrop-blur hover:bg-white',
        tone === 'ink' && 'bg-ink/55 text-white backdrop-blur hover:bg-ink/75 on-dark',
        tone === 'bare' && 'text-current hover:bg-current/10',
        className,
      )}
      {...rest}
    />
  )
}

/** A button that reads as an inline text link (underline grows on hover). */
export function TextButton({ className, tone = 'ink', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'ink' | 'muted' | 'light' }) {
  return (
    <button
      type="button"
      className={cx(
        'link-underline inline-flex min-h-10 items-center text-[inherit] font-medium transition-colors disabled:pointer-events-none disabled:opacity-40',
        tone === 'ink' && 'text-ink',
        tone === 'muted' && 'text-muted hover:text-ink',
        tone === 'light' && 'text-paper/75 hover:text-paper',
        className,
      )}
      {...rest}
    />
  )
}
