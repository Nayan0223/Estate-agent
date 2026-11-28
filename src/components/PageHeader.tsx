import { motion } from 'motion/react'
import type { ReactNode } from 'react'

import { cx } from '../lib/cx'

/** Title block at the top of every inner page (the nav is solid there). */
export function PageHeader({ eyebrow, title, lead, children, className }: { eyebrow?: string; title: ReactNode; lead?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <header className={cx('container-page pt-32 pb-10 md:pt-40 md:pb-14', className)}>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
        {eyebrow && <p className="eyebrow mb-4 text-brass">{eyebrow}</p>}
        <h1 className="max-w-4xl font-display text-[2.75rem] text-balance sm:text-6xl md:text-[4.5rem]">{title}</h1>
        {lead && <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-pretty text-muted">{lead}</p>}
      </motion.div>
      {children}
    </header>
  )
}
