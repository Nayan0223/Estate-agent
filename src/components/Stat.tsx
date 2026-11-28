import { animate, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { cx } from '../lib/cx'

/** Splits "101.6%" into a number to count up to plus its prefix/suffix. */
function parse(value: string) {
  const m = value.match(/^([^\d]*)([\d,]*\.?\d+)(.*)$/)
  if (!m) return null
  const num = Number(m[2].replace(/,/g, ''))
  const decimals = m[2].includes('.') ? m[2].split('.')[1].length : 0
  return { prefix: m[1], num, decimals, suffix: m[3], comma: m[2].includes(',') }
}

/** Big serif figure with a muted label; counts up once when scrolled into view. */
export function Stat({ value, label, className }: { value: string; label: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -40px 0px' })
  const reduce = useReducedMotion()
  const parts = parse(value)
  const [shown, setShown] = useState(reduce || !parts ? value : `${parts.prefix}0${parts.suffix}`)

  useEffect(() => {
    if (!parts || reduce || !inView) {
      if (reduce || !parts) setShown(value)
      return
    }
    const controls = animate(0, parts.num, {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        const n = v.toFixed(parts.decimals)
        setShown(`${parts.prefix}${parts.comma ? Number(n).toLocaleString('en-GB') : n}${parts.suffix}`)
      },
    })
    return () => controls.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce, value])

  return (
    <div ref={ref} className={cx('flex flex-col gap-2', className)}>
      <span className="sr-only">
        {value} {label}
      </span>
      <span aria-hidden className="font-display text-5xl tabular-nums md:text-6xl">
        {shown}
      </span>
      <span aria-hidden className="text-sm text-muted">
        {label}
      </span>
    </div>
  )
}
