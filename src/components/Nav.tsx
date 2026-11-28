import { Heart, Menu, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'

import { NAV_LEFT, NAV_RIGHT, SITE } from '../data'
import { cx } from '../lib/cx'
import { useScrolled } from '../lib/useScrolled'
import { useShortlist } from '../lib/shortlist'
import { IconButton } from './Button'
import { useFocusTrap } from './Modal'

/** Transparent over the hero on the home page; turns solid once you scroll (and on every other page). */
export function Nav() {
  const { pathname } = useLocation()
  const scrolled = useScrolled(40)
  const overHero = pathname === '/'
  const solid = scrolled || !overHero
  const [open, setOpen] = useState(false)
  const { saved } = useShortlist()
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => setOpen(false), [pathname])
  useFocusTrap(open, panel, () => setOpen(false))

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cx('link-underline py-1 transition-opacity', isActive && 'bg-[length:100%_1px]')

  return (
    <header
      className={cx(
        'fixed inset-x-0 top-0 z-50 transition-[background-color,color,box-shadow,backdrop-filter] duration-500 ease-[var(--ease-out-soft)]',
        solid ? 'bg-paper/92 text-ink shadow-[0_1px_0_var(--color-line)] backdrop-blur-md' : 'on-dark bg-transparent text-white',
      )}
    >
      <nav aria-label="Main" className="relative mx-auto flex h-[62px] items-center justify-between px-5 md:h-[62px] md:px-[34px]">
        <ul className="hidden items-center gap-[30px] text-[18px] font-normal md:flex">
          {NAV_LEFT.map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} className={linkClass}>
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>
        <IconButton tone="bare" className="-ml-2 md:hidden" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}>
          <Menu className="size-5" strokeWidth={1.5} />
        </IconButton>

        <Link
          to="/"
          className="absolute left-1/2 inline-flex min-h-11 -translate-x-1/2 items-center font-serif text-[15px] font-medium tracking-[0.03em] whitespace-nowrap md:text-[16px]"
          aria-label={`${SITE.name}, home`}
        >
          {SITE.name.toUpperCase()}
        </Link>

        <div className="flex items-center gap-1 md:gap-5">
          <Link
            to="/saved"
            aria-label={`Saved homes (${saved.length})`}
            className="relative inline-flex size-11 items-center justify-center rounded-full transition-colors hover:bg-current/10"
          >
            <Heart className="size-[18px]" strokeWidth={1.5} />
            {saved.length > 0 && (
              <span className={cx('absolute top-1.5 right-1 flex size-4 items-center justify-center rounded-full text-[10px] font-semibold', solid ? 'bg-ink text-paper' : 'bg-white text-ink')}>
                {saved.length}
              </span>
            )}
          </Link>
          <NavLink to={NAV_RIGHT.to} className={(s) => cx(linkClass(s), 'hidden text-[18px] md:inline')}>
            {NAV_RIGHT.label}
          </NavLink>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-[60] flex flex-col bg-ink px-5 pt-4 pb-10 text-paper on-dark"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="flex h-[50px] items-center justify-between">
              <span className="font-serif text-[17px] tracking-[0.06em]">{SITE.name.toUpperCase()}</span>
              <IconButton tone="bare" className="-mr-2" aria-label="Close menu" onClick={() => setOpen(false)}>
                <X className="size-5" strokeWidth={1.5} />
              </IconButton>
            </div>
            <ul className="mt-10 flex flex-col gap-2">
              {[{ label: 'Home', to: '/' }, ...NAV_LEFT, { label: 'Sold', to: '/sold' }, { label: 'Valuation', to: '/valuation' }, { label: 'Saved homes', to: '/saved' }, NAV_RIGHT].map((l, i) => (
                <motion.li key={l.to} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.04 }}>
                  <Link to={l.to} className="block py-1.5 font-display text-[2.6rem] leading-tight">
                    {l.label}
                  </Link>
                </motion.li>
              ))}
            </ul>
            <p className="mt-auto text-sm text-paper/70">
              {SITE.phone} · {SITE.email}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
