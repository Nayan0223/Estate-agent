import { motion } from 'motion/react'

import { ArrowLink } from '../components/ArrowLink'
import { ButtonLink } from '../components/Button'
import { Photo } from '../components/Photo'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export function NotFound() {
  useDocumentTitle('Page not found')
  return (
    <section className="container-page grid min-h-[80svh] items-center gap-12 pt-32 pb-24 md:grid-cols-2 md:pt-40">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
        <p className="eyebrow text-brass">Error 404</p>
        <h1 className="mt-5 font-display text-[3rem] text-balance sm:text-7xl">This door doesn’t open.</h1>
        <p className="mt-5 max-w-md text-[17px] text-muted">The page you were looking for has moved, sold, or never existed. Try one of these instead.</p>
        <div className="mt-9 flex flex-wrap items-center gap-6">
          <ButtonLink to="/homes" size="lg">
            Browse homes
          </ButtonLink>
          <ArrowLink to="/">Back to the home page</ArrowLink>
        </div>
      </motion.div>
      <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}>
        <Photo photo="nook" ratio="4/5" className="rounded-[var(--radius-sm)]" alt="An empty reading corner with an oak bench and a lamp" />
      </motion.div>
    </section>
  )
}
