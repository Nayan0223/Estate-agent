import { ArrowRight, Heart, Image as ImageIcon, Mail, Search } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useId, useState, type ReactNode } from 'react'

import { AreaMap } from '../components/AreaMap'
import { ArrowLink } from '../components/ArrowLink'
import { Badge, type BadgeTone } from '../components/Badge'
import { Button, ButtonLink, IconButton, TextButton, buttonClass, type ButtonSize, type ButtonVariant } from '../components/Button'
import { Chip } from '../components/Chip'
import { EmptyState } from '../components/EmptyState'
import { Facts } from '../components/Facts'
import { Field, FormMessage, Input, Select, Textarea } from '../components/Field'
import { FloorPlan } from '../components/FloorPlan'
import { Lightbox } from '../components/Lightbox'
import { CompareToggle, ListingCard, SaveButton } from '../components/ListingCard'
import { Modal } from '../components/Modal'
import { MortgageCalculator } from '../components/MortgageCalculator'
import { NewsletterForm } from '../components/NewsletterForm'
import { PageHeader } from '../components/PageHeader'
import { Photo } from '../components/Photo'
import { PostCard } from '../components/PostCard'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { Segmented } from '../components/Segmented'
import { SoldCard } from '../components/SoldCard'
import { Stat } from '../components/Stat'
import { Stepper } from '../components/Stepper'
import { Testimonial } from '../components/Testimonial'
import { useToast } from '../components/Toast'
import { LISTINGS, POSTS, SOLD, TESTIMONIALS, type PhotoKey } from '../data'
import { cx } from '../lib/cx'
import { useDocumentTitle } from '../lib/useDocumentTitle'

// ---------------------------------------------------------------------------
// Token tables (mirrors @theme in src/styles.css)

const COLORS: { name: string; token: string; hex: string; use: string }[] = [
  { name: 'Paper', token: '--color-paper', hex: '#f5f1eb', use: 'Page background' },
  { name: 'Surface', token: '--color-surface', hex: '#fbf9f5', use: 'Cards, inputs, raised bands' },
  { name: 'Sand', token: '--color-sand', hex: '#ebe4d9', use: 'Image wells, neutral badges, hover fill' },
  { name: 'Line', token: '--color-line', hex: '#e0d8cc', use: 'Hairline rules and borders' },
  { name: 'Line strong', token: '--color-line-strong', hex: '#c9bfb0', use: 'Input and chip borders' },
  { name: 'Ink', token: '--color-ink', hex: '#1b1916', use: 'Text, solid buttons, dark bands' },
  { name: 'Ink 2', token: '--color-ink-2', hex: '#2e2a25', use: 'Solid button hover' },
  { name: 'Muted', token: '--color-muted', hex: '#665f56', use: 'Secondary text (AA on paper)' },
  { name: 'Faint', token: '--color-faint', hex: '#8f877c', use: 'Placeholders and decoration only' },
  { name: 'Brass', token: '--color-brass', hex: '#765a36', use: 'Eyebrows, focus ring, accents' },
  { name: 'Brass soft', token: '--color-brass-soft', hex: '#efe6d8', use: 'Brass badge, selection' },
  { name: 'Success', token: '--color-success', hex: '#3c6a4c', use: 'Confirmations, above-asking' },
  { name: 'Danger', token: '--color-danger', hex: '#a33f2e', use: 'Errors, saved heart' },
  { name: 'Scrim', token: '--color-scrim', hex: '#14110d', use: 'Overlays behind dialogs and the hero' },
]

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
function contrast(a: string, b: string) {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}

const DISPLAY_SIZES = [
  { label: 'Hero name', size: 'clamp(3.4rem, 1.6rem + 5.6vw, 6.3rem)', cls: 'text-[clamp(2.6rem,1.6rem+4vw,6.3rem)] font-semibold tracking-[0.04em] uppercase', sample: 'Mara' },
  { label: 'Page title', size: '4.5rem / 72px', cls: 'text-[2.75rem] sm:text-6xl md:text-[4.5rem]', sample: 'Homes for sale' },
  { label: 'Section title', size: '3.5rem / 56px', cls: 'text-[2.5rem] sm:text-5xl md:text-[3.5rem]', sample: 'Newly listed' },
  { label: 'Statement', size: '2.5rem / 40px', cls: 'text-[2rem] sm:text-[2.5rem]', sample: 'One agent, start to finish.' },
  { label: 'Card title', size: '1.65rem / 26px', cls: 'text-[1.65rem]', sample: '14 Quay Street' },
]
const SANS_SIZES = [
  { size: '18px', cls: 'text-[18px]', use: 'Nav links' },
  { size: '17px', cls: 'text-[17px]', use: 'Leads, prices' },
  { size: '16px', cls: 'text-base', use: 'Body copy' },
  { size: '15px', cls: 'text-[15px]', use: 'Form controls, footer' },
  { size: '13px', cls: 'text-[13px]', use: 'Labels, facts, chips' },
  { size: '11–12px eyebrow', cls: 'eyebrow', use: 'Eyebrows, badges (tracked caps)' },
]
const WEIGHTS = [300, 400, 500, 600]
const SPACING = [4, 8, 12, 16, 24, 32, 48, 64, 96, 128]
const RADII = [
  { name: 'xs', value: '2px', cls: 'rounded-[var(--radius-xs)]', use: 'Buttons, inputs, badges' },
  { name: 'sm', value: '4px', cls: 'rounded-[var(--radius-sm)]', use: 'Photos, cards' },
  { name: 'md', value: '8px', cls: 'rounded-[var(--radius-md)]', use: 'Dialogs, trays, panels' },
  { name: 'lg', value: '14px', cls: 'rounded-[var(--radius-lg)]', use: 'Mobile sheet top' },
  { name: 'full', value: '9999px', cls: 'rounded-full', use: 'Chips, icon buttons, segmented' },
]
const SHADOWS = [
  { name: 'card', token: '--shadow-card', use: 'Side cards, sticky forms' },
  { name: 'float', token: '--shadow-float', use: 'Dialogs, toasts, compare tray' },
  { name: 'focus', token: '--shadow-focus', use: 'Focused inputs' },
]
const DURATIONS = [
  { name: 'fast', token: '--duration-fast', ms: 160, use: 'Hover and press colour changes' },
  { name: 'base', token: '--duration-base', ms: 280, use: 'Underlines, arrows, small moves' },
  { name: 'slow', token: '--duration-slow', ms: 600, use: 'Reveals on scroll' },
  { name: 'hero', token: '--duration-hero', ms: 1200, use: 'Hero name reveal' },
  { name: 'ken-burns', token: '--duration-ken-burns', ms: 9000, use: 'Slow zoom on hero slides' },
]
const EASINGS = [
  { name: 'ease-out-soft', token: '--ease-out-soft', value: 'cubic-bezier(0.22, 1, 0.36, 1)', curve: [0.22, 1, 0.36, 1] as const, use: 'Everything that enters' },
  { name: 'ease-in-out-soft', token: '--ease-in-out-soft', value: 'cubic-bezier(0.65, 0, 0.35, 1)', curve: [0.65, 0, 0.35, 1] as const, use: 'Things that move across' },
]

const SECTIONS = [
  ['colour', 'Colour'],
  ['type', 'Type'],
  ['space', 'Spacing & radii'],
  ['elevation', 'Elevation'],
  ['motion', 'Motion'],
  ['buttons', 'Buttons'],
  ['forms', 'Form fields'],
  ['selection', 'Chips & segmented'],
  ['badges', 'Badges'],
  ['overlays', 'Modal, lightbox, toast'],
  ['media', 'Photo & facts'],
  ['listings', 'Listing card'],
  ['headings', 'Headings & links'],
  ['content', 'Content cards'],
  ['feedback', 'Empty & loading'],
  ['flows', 'Stepper'],
  ['tools', 'Floor plan & calculator'],
  ['map', 'Area map'],
  ['chrome', 'Site chrome'],
] as const

// ---------------------------------------------------------------------------
// Layout helpers

function Section({ id, eyebrow, title, intro, children }: { id: string; eyebrow: string; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28 border-t border-line pt-12 pb-16 first:border-t-0 first:pt-0">
      <p className="eyebrow text-brass">{eyebrow}</p>
      <h2 id={`${id}-title`} className="mt-3 font-display text-[2.25rem] sm:text-[2.75rem]">
        {title}
      </h2>
      {intro && <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">{intro}</p>}
      <div className="mt-10 space-y-12">{children}</div>
    </section>
  )
}

/** One component specimen: name, usage note, live render. */
function Specimen({ name, note, children, dark = false, className }: { name: string; note?: ReactNode; children: ReactNode; dark?: boolean; className?: string }) {
  return (
    <div className="min-w-0">
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
        <h3 className="font-mono text-[13px] font-medium text-ink">{name}</h3>
        {note && <p className="max-w-xl text-sm text-muted sm:text-right">{note}</p>}
      </div>
      <div
        className={cx(
          'min-w-0 rounded-[var(--radius-sm)] border p-5 sm:p-7',
          dark ? 'on-dark border-ink bg-ink text-paper' : 'border-line bg-surface',
          className,
        )}
      >
        {children}
      </div>
    </div>
  )
}

function Label({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return <p className={cx('eyebrow mb-3 text-[10.5px]', dark ? 'text-paper/70' : 'text-muted')}>{children}</p>
}

function ReplayButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <Button variant="outline" size="sm" onClick={onClick} aria-label={label}>
      Replay
    </Button>
  )
}

// ---------------------------------------------------------------------------
// Token sections

function ColourSection() {
  return (
    <Section id="colour" eyebrow="Tokens" title="Colour" intro="Warm paper, ink and one brass accent. The site is light only; there is no dark theme toggle. Dark bands (footer, testimonial, hero) use ink and white text and carry the on-dark class so focus rings turn white. Ratios are WCAG contrast against paper and ink; 4.5 or more passes AA for body text.">
      <ul className="grid grid-cols-1 gap-px overflow-hidden rounded-[var(--radius-sm)] border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {COLORS.map((c) => {
          const onPaper = contrast(c.hex, '#f5f1eb')
          const onInk = contrast(c.hex, '#1b1916')
          return (
            <li key={c.token} className="flex gap-4 bg-surface p-4">
              <span className="size-14 shrink-0 rounded-[var(--radius-xs)] border border-black/5" style={{ background: c.hex }} aria-hidden />
              <div className="min-w-0 text-[13px]">
                <p className="text-[15px] font-medium">{c.name}</p>
                <p className="font-mono text-muted">
                  {c.hex} · {c.token}
                </p>
                <p className="mt-1 text-muted">{c.use}</p>
                <p className="mt-1 font-mono text-[12px] text-muted">
                  paper {onPaper.toFixed(2)} {onPaper >= 4.5 ? 'AA' : onPaper >= 3 ? 'AA large' : '—'} · ink {onInk.toFixed(2)} {onInk >= 4.5 ? 'AA' : onInk >= 3 ? 'AA large' : '—'}
                </p>
              </div>
            </li>
          )
        })}
        <li aria-hidden className="hidden bg-surface lg:block" />
      </ul>
    </Section>
  )
}

function TypeSection() {
  return (
    <Section id="type" eyebrow="Tokens" title="Type" intro="Cormorant Garamond (--font-serif) sets every heading, price and quote through the font-display utility (weight 500, lining figures). DM Sans (--font-sans) sets everything else. Both load from Google Fonts in index.html with system fallbacks.">
      <Specimen name="font-display · serif" note="Headings, prices, pull quotes. Italic for quotes and the signature.">
        <ul className="divide-y divide-line">
          {DISPLAY_SIZES.map((t) => (
            <li key={t.label} className="grid gap-2 py-4 first:pt-0 last:pb-0 md:grid-cols-[180px_1fr] md:items-baseline">
              <p className="text-[13px] text-muted">
                <span className="font-medium text-ink">{t.label}</span>
                <br />
                <span className="font-mono">{t.size}</span>
              </p>
              <p className={cx('font-display break-words', t.cls)}>{t.sample}</p>
            </li>
          ))}
          <li className="grid gap-2 py-4 last:pb-0 md:grid-cols-[180px_1fr] md:items-baseline">
            <p className="text-[13px] font-medium">Italic</p>
            <p className="font-display text-[2rem] italic">“Calm, straight, and always at the end of the phone.”</p>
          </li>
        </ul>
      </Specimen>
      <Specimen name="font-sans · DM Sans" note="Body, UI, nav. Eyebrow = 12px, 500, 0.22em tracking, caps.">
        <ul className="divide-y divide-line">
          {SANS_SIZES.map((t) => (
            <li key={t.size} className="grid gap-1 py-3 first:pt-0 last:pb-0 md:grid-cols-[180px_1fr] md:items-baseline">
              <p className="font-mono text-[13px] text-muted">{t.size}</p>
              <p className={t.cls}>{t.use} — Two minutes to the harbour</p>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3 border-t border-line pt-5">
          {WEIGHTS.map((w) => (
            <p key={w} className="text-[17px]" style={{ fontWeight: w }}>
              {w} Aa
            </p>
          ))}
          {[400, 500, 600].map((w) => (
            <p key={`s${w}`} className="font-serif text-[22px]" style={{ fontWeight: w }}>
              Serif {w} Aa
            </p>
          ))}
        </div>
      </Specimen>
    </Section>
  )
}

function SpaceSection() {
  return (
    <Section id="space" eyebrow="Tokens" title="Spacing & radii" intro="Spacing follows Tailwind's 4px grid. Sections breathe at 96–128px on desktop; cards sit 32px apart. Corners stay small: this is an editorial site, not an app.">
      <Specimen name="spacing" note="px values used in layouts (Tailwind 1 → 32).">
        <ul className="space-y-2">
          {SPACING.map((s) => (
            <li key={s} className="flex items-center gap-4">
              <span className="w-12 shrink-0 font-mono text-[13px] text-muted">{s}</span>
              <span className="h-3 max-w-full rounded-[var(--radius-xs)] bg-brass/70" style={{ width: s * 2 }} aria-hidden />
            </li>
          ))}
        </ul>
      </Specimen>
      <Specimen name="radius" note="--radius-xs / sm / md / lg, plus full for pills.">
        <ul className="grid grid-cols-2 gap-6 sm:grid-cols-5">
          {RADII.map((r) => (
            <li key={r.name}>
              <span className={cx('block h-20 border border-line-strong bg-sand', r.cls)} aria-hidden />
              <p className="mt-3 text-[13px] font-medium">
                {r.name} · <span className="font-mono">{r.value}</span>
              </p>
              <p className="text-[13px] text-muted">{r.use}</p>
            </li>
          ))}
        </ul>
      </Specimen>
    </Section>
  )
}

function ElevationSection() {
  return (
    <Section id="elevation" eyebrow="Tokens" title="Elevation" intro="Most surfaces are flat, separated by hairlines. Shadows are reserved for things that float above the page.">
      <ul className="grid gap-6 sm:grid-cols-3">
        {SHADOWS.map((s) => (
          <li key={s.name} className="rounded-[var(--radius-md)] bg-surface p-6" style={{ boxShadow: `var(${s.token})` }}>
            <p className="text-[15px] font-medium">{s.name}</p>
            <p className="font-mono text-[13px] text-muted">{s.token}</p>
            <p className="mt-2 text-[13px] text-muted">{s.use}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}

function DurationDemo({ ms, curve }: { ms: number; curve: readonly [number, number, number, number] }) {
  const [run, setRun] = useState(0)
  return (
    <div className="flex items-center gap-4">
      <div className="relative h-8 min-w-0 flex-1 overflow-hidden rounded-full bg-sand">
        <motion.span
          key={run}
          className="absolute top-1 left-1 size-6 rounded-full bg-ink"
          initial={{ left: '4px' }}
          animate={{ left: 'calc(100% - 28px)' }}
          transition={{ duration: Math.min(ms, 3000) / 1000, ease: curve }}
        />
      </div>
      <ReplayButton onClick={() => setRun((r) => r + 1)} label={`Replay ${ms}ms demo`} />
    </div>
  )
}

function MotionSection() {
  const [kb, setKb] = useState(0)
  const [hero, setHero] = useState(0)
  return (
    <Section id="motion" eyebrow="Tokens" title="Motion" intro="Motion is slow and soft: things settle rather than bounce. Every animation respects prefers-reduced-motion (MotionConfig reducedMotion='user' plus a CSS override), which keeps fades and drops transforms.">
      <Specimen name="durations" note="Demos use ease-out-soft. Ken Burns is capped at 3s here.">
        <ul className="divide-y divide-line">
          {DURATIONS.map((d) => (
            <li key={d.name} className="grid gap-3 py-4 first:pt-0 last:pb-0 md:grid-cols-[220px_1fr] md:items-center">
              <p className="text-[13px]">
                <span className="font-medium">{d.name}</span> · <span className="font-mono text-muted">{d.ms}ms</span>
                <br />
                <span className="text-muted">{d.use}</span>
              </p>
              <DurationDemo ms={d.ms} curve={[0.22, 1, 0.36, 1]} />
            </li>
          ))}
        </ul>
      </Specimen>
      <Specimen name="easings">
        <ul className="divide-y divide-line">
          {EASINGS.map((e) => (
            <li key={e.name} className="grid gap-3 py-4 first:pt-0 last:pb-0 md:grid-cols-[220px_1fr] md:items-center">
              <p className="text-[13px]">
                <span className="font-medium">{e.name}</span>
                <br />
                <span className="font-mono text-muted">{e.value}</span>
                <br />
                <span className="text-muted">{e.use}</span>
              </p>
              <DurationDemo ms={1200} curve={e.curve} />
            </li>
          ))}
        </ul>
      </Specimen>
      <div className="grid gap-8 lg:grid-cols-2">
        <Specimen name="Ken Burns" note="Hero slides scale 1.04 → 1.16 and drift while crossfading over 2.2s.">
          <div className="relative aspect-[16/10] overflow-hidden rounded-[var(--radius-xs)] bg-sand">
            <motion.img
              key={kb}
              src="/images/halcyon.jpg"
              alt="Ken Burns demo: limestone reception"
              className="absolute inset-0 size-full object-cover"
              initial={{ scale: 1.04, x: '0%', y: '0%' }}
              animate={{ scale: 1.16, x: '-1.5%', y: '-1%' }}
              transition={{ duration: 9, ease: 'linear' }}
            />
          </div>
          <div className="mt-4">
            <ReplayButton onClick={() => setKb((k) => k + 1)} label="Replay Ken Burns demo" />
          </div>
        </Specimen>
        <Specimen name="Hero text reveal" note="Each line slides up from a mask, 0.14s apart, then the role widens its tracking." dark>
          <div className="flex aspect-[16/10] flex-col items-center justify-center text-center" key={hero}>
            {['MARA', 'LINDQVIST'].map((w, i) => (
              <span key={w} className="block overflow-hidden pb-[0.06em]">
                <motion.span
                  className="block font-serif text-[clamp(2rem,1.2rem+3vw,3.5rem)] leading-[0.97] font-semibold tracking-[0.04em]"
                  initial={{ y: '105%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 1.2, delay: 0.25 + i * 0.14, ease: [0.22, 1, 0.36, 1] }}
                >
                  {w}
                </motion.span>
              </span>
            ))}
            <motion.span
              className="mt-3 pl-[0.4em] text-[13px] uppercase"
              initial={{ opacity: 0, letterSpacing: '0.7em' }}
              animate={{ opacity: 1, letterSpacing: '0.4em' }}
              transition={{ duration: 1.6, delay: 0.75, ease: [0.22, 1, 0.36, 1] }}
            >
              Estate agent
            </motion.span>
          </div>
          <div className="mt-4">
            <Button variant="outline-light" size="sm" onClick={() => setHero((h) => h + 1)} aria-label="Replay hero text reveal">
              Replay
            </Button>
          </div>
        </Specimen>
      </div>
    </Section>
  )
}

// ---------------------------------------------------------------------------
// Component sections

const VARIANTS: ButtonVariant[] = ['solid', 'outline', 'ghost', 'light', 'outline-light']
const SIZES: ButtonSize[] = ['sm', 'md', 'lg']
const FORCED: Record<ButtonVariant, { hover: string; active: string }> = {
  solid: { hover: 'bg-ink-2', active: 'translate-y-px bg-black' },
  outline: { hover: 'bg-ink !text-paper', active: 'translate-y-px bg-black !text-paper' },
  ghost: { hover: 'bg-sand', active: 'translate-y-px bg-line' },
  light: { hover: 'bg-white', active: 'translate-y-px bg-white' },
  'outline-light': { hover: 'bg-white !text-ink', active: 'translate-y-px bg-white/90 !text-ink' },
}

function ButtonsSection() {
  const toast = useToast()
  const [loading, setLoading] = useState<string | null>(null)
  useEffect(() => {
    if (!loading) return
    const t = window.setTimeout(() => setLoading(null), 1600)
    return () => window.clearTimeout(t)
  }, [loading])
  const demo = (what: string) => () => toast(`${what} pressed`)

  return (
    <Section id="buttons" eyebrow="Components" title="Buttons" intro="One button per action, square-cornered and quiet. Use solid for the primary action on a surface, outline for the secondary, ghost inside dense UI, and the light pair on photos and ink bands.">
      {(['paper', 'ink'] as const).map((surface) => (
        <Specimen
          key={surface}
          name={surface === 'paper' ? '<Button variant size />' : '<Button variant="light | outline-light" /> on ink'}
          note={surface === 'paper' ? 'Props: variant, size, loading, icon, iconRight, disabled. Renders a native <button type="button">.' : 'Light variants carry on-dark so the focus ring turns white.'}
          dark={surface === 'ink'}
        >
          <div className="-mx-1 overflow-x-auto px-1">
            <table className="w-full min-w-[520px] border-separate border-spacing-y-3 text-left">
              <thead>
                <tr className={cx('text-[11px] tracking-[0.14em] uppercase', surface === 'ink' ? 'text-paper/70' : 'text-muted')}>
                  <th scope="col" className="w-28 font-medium">
                    Variant
                  </th>
                  {SIZES.map((s) => (
                    <th key={s} scope="col" className="font-medium">
                      {s}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {VARIANTS.filter((v) => (surface === 'ink' ? v === 'light' || v === 'outline-light' : v !== 'light' && v !== 'outline-light')).map((v) => (
                  <tr key={v}>
                    <th scope="row" className="font-mono text-[13px] font-normal">
                      {v}
                    </th>
                    {SIZES.map((s) => (
                      <td key={s}>
                        <Button variant={v} size={s} onClick={demo(`${v} ${s}`)}>
                          Book a viewing
                        </Button>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className={cx('mt-6 border-t pt-6', surface === 'ink' ? 'border-white/15' : 'border-line')}>
            <Label dark={surface === 'ink'}>States (hover, focus-visible and active forced for display)</Label>
            <div className="flex flex-wrap items-center gap-3">
              {(surface === 'ink' ? (['light', 'outline-light'] as ButtonVariant[]) : (['solid', 'outline', 'ghost'] as ButtonVariant[])).map((v) => (
                <div key={v} className="flex flex-wrap items-center gap-3">
                  <button type="button" onClick={demo(`${v} hover`)} className={buttonClass(v, 'md', FORCED[v].hover)}>
                    Hover
                  </button>
                  <button
                    type="button"
                    onClick={demo(`${v} focus`)}
                    className={buttonClass(v, 'md', cx('outline-2 outline-offset-3', surface === 'ink' ? 'outline-white' : 'outline-brass'))}
                    style={{ outlineStyle: 'solid' }}
                  >
                    Focus
                  </button>
                  <button type="button" onClick={demo(`${v} active`)} className={buttonClass(v, 'md', FORCED[v].active)}>
                    Active
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button variant={surface === 'ink' ? 'light' : 'solid'} icon={<Search className="size-4" aria-hidden />} onClick={demo('With icon')}>
                With icon
              </Button>
              <Button variant={surface === 'ink' ? 'outline-light' : 'outline'} iconRight={<ArrowRight className="size-4" aria-hidden />} onClick={demo('Icon right')}>
                Icon right
              </Button>
              <Button variant={surface === 'ink' ? 'light' : 'solid'} loading={loading === surface} onClick={() => setLoading(surface)}>
                {loading === surface ? 'Sending' : 'Click to load'}
              </Button>
              <Button variant={surface === 'ink' ? 'light' : 'solid'} disabled>
                Disabled
              </Button>
            </div>
          </div>
        </Specimen>
      ))}

      <Specimen name="<ButtonLink to />" note="A react-router Link styled as a button. Use it for navigation; use Button for actions.">
        <div className="flex flex-wrap gap-3">
          <ButtonLink to="/homes">Browse homes</ButtonLink>
          <ButtonLink to="/valuation" variant="outline">
            Book a valuation
          </ButtonLink>
        </div>
      </Specimen>

      <Specimen name="<IconButton tone size pressed aria-label />" note="Round icon-only action. aria-label is required; pressed sets aria-pressed for toggles.">
        <div className="flex flex-wrap items-center gap-5">
          <IconButton aria-label="Default icon button" onClick={demo('Default icon')}>
            <Mail className="size-4" />
          </IconButton>
          <IconButton aria-label="Small icon button" size="sm" onClick={demo('Small icon')}>
            <Mail className="size-4" />
          </IconButton>
          <PressedDemo />
          <div className="relative overflow-hidden rounded-[var(--radius-xs)]">
            <Photo photo="nook" ratio="16/9" className="w-48" alt="Glass icon buttons over a photo" />
            <div className="absolute inset-0 flex items-center justify-center gap-3">
              <IconButton tone="glass" aria-label="Glass icon button" onClick={demo('Glass')}>
                <Heart className="size-4" />
              </IconButton>
              <IconButton tone="ink" aria-label="Ink icon button" onClick={demo('Ink')}>
                <ImageIcon className="size-4" />
              </IconButton>
            </div>
          </div>
          <IconButton tone="bare" aria-label="Bare icon button" onClick={demo('Bare')}>
            <Mail className="size-4" />
          </IconButton>
          <IconButton aria-label="Disabled icon button" disabled>
            <Mail className="size-4" />
          </IconButton>
        </div>
      </Specimen>

      <Specimen name="<TextButton tone />" note="An action that reads as an inline link: Clear filters, Edit, Clear. tone is ink (default), muted or light (on ink surfaces). Keeps a 40px tap height.">
        <div className="flex flex-wrap items-center gap-6">
          <TextButton onClick={demo('Text button')}>Clear filters</TextButton>
          <TextButton tone="muted" onClick={demo('Muted text button')}>
            Edit
          </TextButton>
          <TextButton disabled>Disabled</TextButton>
          <span className="on-dark rounded-[var(--radius-xs)] bg-ink px-4">
            <TextButton tone="light" onClick={demo('Light text button')}>
              Clear
            </TextButton>
          </span>
        </div>
      </Specimen>
    </Section>
  )
}

function PressedDemo() {
  const [on, setOn] = useState(true)
  return (
    <IconButton aria-label="Toggle favourite" pressed={on} onClick={() => setOn((v) => !v)}>
      <Heart className={cx('size-4', on && 'fill-danger text-danger')} />
    </IconButton>
  )
}

function FormsSection() {
  const [message, setMessage] = useState('')
  return (
    <Section id="forms" eyebrow="Components" title="Form fields" intro="Field wires a label, hint and error to its control with useId, aria-describedby and aria-invalid. Validation is shared with the Worker (src/shared/validation.ts): show errors after the first submit, then on blur.">
      <Specimen name="<Field label hint error optional>{(props) => <Input {...props} />}</Field>" note="Render-prop child receives id, aria-invalid and aria-describedby.">
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Full name">{(p) => <Input {...p} placeholder="Jane Ashby" autoComplete="off" />}</Field>
          <Field label="Email" hint="I reply within one working day.">
            {(p) => <Input {...p} type="email" placeholder="you@example.com" autoComplete="off" />}
          </Field>
          <Field label="Postcode" error="Enter a valid UK postcode, e.g. KP1 2HD.">{(p) => <Input {...p} defaultValue="KP1" />}</Field>
          <Field label="Reference" hint="Filled in for you.">{(p) => <Input {...p} disabled value="VW-4K2Q9" readOnly />}</Field>
          <Field label="Enquiry type">
            {(p) => (
              <Select {...p} defaultValue="Buying">
                <option>Buying</option>
                <option>Selling</option>
                <option>Valuation</option>
              </Select>
            )}
          </Field>
          <Field label="Phone" optional>
            {(p) => <Input {...p} type="tel" placeholder="01632 960 418" autoComplete="off" />}
          </Field>
          <Field label="Message" hint={`${message.length} / 1,000`} optional className="sm:col-span-2">
            {(p) => <Textarea {...p} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Anything I should know?" />}
          </Field>
        </div>
      </Specimen>
      <Specimen name="<FormMessage tone>" note="Form-level summary under the submit button. Error uses role=alert, success role=status.">
        <div className="space-y-3">
          <FormMessage tone="error">Please check the highlighted fields.</FormMessage>
          <FormMessage tone="success">Thank you. Your reference is VW-4K2Q9.</FormMessage>
        </div>
      </Specimen>
    </Section>
  )
}

function SelectionSection() {
  const [beds, setBeds] = useState('2')
  const [view, setView] = useState<'grid' | 'map'>('grid')
  const [floor, setFloor] = useState<'ground' | 'first'>('ground')
  return (
    <Section id="selection" eyebrow="Components" title="Chips & segmented" intro="Chips toggle filters (aria-pressed); Segmented switches between views (a radiogroup with arrow-key navigation and a sliding thumb).">
      <Specimen name="<Chip selected disabled />" note="Use for multi-select filters and single choices inside forms.">
        <div className="flex flex-wrap gap-2">
          {['Any', '1+', '2+', '3+', '4+'].map((b) => (
            <Chip key={b} selected={beds === b} onClick={() => setBeds(b)}>
              {b}
            </Chip>
          ))}
          <Chip disabled>5+ (none)</Chip>
        </div>
      </Specimen>
      <Specimen name="<Segmented value onChange options label />" note="Two to four short options. Try ← → after focusing one.">
        <div className="flex flex-wrap gap-6">
          <Segmented
            label="View"
            value={view}
            onChange={setView}
            options={[
              { value: 'grid', label: 'Grid' },
              { value: 'map', label: 'Map' },
            ]}
          />
          <Segmented
            label="Floor"
            value={floor}
            onChange={setFloor}
            options={[
              { value: 'ground', label: 'Ground floor' },
              { value: 'first', label: 'First floor' },
            ]}
          />
        </div>
      </Specimen>
    </Section>
  )
}

function BadgesSection() {
  const tones: BadgeTone[] = ['neutral', 'brass', 'ink', 'light', 'success']
  return (
    <Section id="badges" eyebrow="Components" title="Badges" intro="Short uppercase status labels. statusTone() maps a listing status to a tone: New → ink, Under offer → brass, For sale → light.">
      <Specimen name="<Badge tone>">
        <div className="flex flex-wrap items-center gap-3">
          {tones.map((t) => (
            <Badge key={t} tone={t} className={t === 'light' ? 'border border-line' : undefined}>
              {t}
            </Badge>
          ))}
        </div>
      </Specimen>
    </Section>
  )
}

function OverlaysSection() {
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [lightbox, setLightbox] = useState<number | null>(null)
  const photos: PhotoKey[] = ['hall', 'dining', 'nook']
  return (
    <Section id="overlays" eyebrow="Components" title="Modal, lightbox, toast" intro="Overlays render in a portal, trap focus, close on Esc and the scrim, and return focus to the button that opened them.">
      <div className="grid gap-8 lg:grid-cols-3">
        <Specimen name="<Modal open onClose title description>" note="Sheet on mobile, centred card on desktop.">
          <Button onClick={() => setOpen(true)}>Open modal</Button>
          <Modal open={open} onClose={() => setOpen(false)} title="Request a call back" description="I will ring you within one working day.">
            <Field label="Phone">{(p) => <Input {...p} type="tel" data-autofocus autoComplete="off" />}</Field>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setOpen(false)
                  toast('Call back requested')
                }}
              >
                Request
              </Button>
            </div>
          </Modal>
        </Specimen>
        <Specimen name="<Lightbox photos index onIndex onClose title>" note="← → keys, thumbnails, captions from PHOTOS alt.">
          <div className="flex gap-2">
            {photos.map((p, i) => (
              <button key={p} type="button" onClick={() => setLightbox(i)} className="group block w-1/3 overflow-hidden rounded-[var(--radius-xs)]" aria-label={`Open photo ${i + 1} of ${photos.length}`}>
                <Photo photo={p} ratio="1/1" zoom alt="" />
              </button>
            ))}
          </div>
          <Lightbox photos={photos} index={lightbox} onIndex={setLightbox} onClose={() => setLightbox(null)} title="Style guide photos" />
        </Specimen>
        <Specimen name="useToast()(message)" note="Brief confirmation after a save, compare or copy. Announced politely.">
          <Button variant="outline" onClick={() => toast('Saved to your homes')}>
            Show a toast
          </Button>
        </Specimen>
      </div>
    </Section>
  )
}

function MediaSection() {
  const l = LISTINGS[0]
  return (
    <Section id="media" eyebrow="Components" title="Photo & facts" intro="All imagery comes from PHOTOS in src/data.ts through Photo, so swapping in real photography is one edit.">
      <div className="grid gap-8 md:grid-cols-2">
        <Specimen name="<Photo photo ratio zoom />" note="Fixed-ratio frame on a sand well. zoom scales the image when a parent .group is hovered or focused.">
          <div className="group">
            <Photo photo="living" ratio="4/3" zoom className="rounded-[var(--radius-sm)]" />
          </div>
          <p className="mt-3 text-[13px] text-muted">Hover the photo.</p>
        </Specimen>
        <Specimen name="<Facts listing showReceptions />" note="Beds, baths, receptions and size with thin icons.">
          <Facts listing={l} />
          <Facts listing={l} showReceptions className="mt-4" />
        </Specimen>
      </div>
    </Section>
  )
}

function ListingsSection() {
  return (
    <Section id="listings" eyebrow="Components" title="Listing card" intro="The main unit of the site. The whole photo and the address link to the home; save and compare are separate buttons that persist in localStorage.">
      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Specimen name="<ListingCard listing priority />" note="priority loads the photo eagerly (above the fold).">
          <ListingCard listing={LISTINGS[2]} />
        </Specimen>
        <div className="space-y-8">
          <Specimen name="<SaveButton listing tone />" note="Heart toggle; glass on photos, default on paper.">
            <div className="flex gap-4">
              <SaveButton listing={LISTINGS[1]} tone="default" />
              <div className="relative overflow-hidden rounded-[var(--radius-xs)]">
                <Photo photo="hall" ratio="16/9" className="w-40" alt="Save button on a photo" />
                <SaveButton listing={LISTINGS[1]} className="absolute top-2 right-2" />
              </div>
            </div>
          </Specimen>
          <Specimen name="<CompareToggle listing />" note="Adds to the compare tray, up to three homes; a fourth shows a toast.">
            <div className="flex flex-wrap gap-2">
              <CompareToggle listing={LISTINGS[1]} />
              <CompareToggle listing={LISTINGS[3]} />
            </div>
          </Specimen>
        </div>
      </div>
    </Section>
  )
}

function HeadingsSection() {
  return (
    <Section id="headings" eyebrow="Components" title="Headings & links">
      <Specimen name="<SectionHeading eyebrow title lead action align as />" note="Opens every section. action sits right on desktop and below on mobile.">
        <SectionHeading eyebrow="For sale" title="Newly listed" lead="Every home is photographed, measured and visited by me before it goes live." action={<ArrowLink to="/homes">All homes</ArrowLink>} as="h3" />
      </Specimen>
      <Specimen name="<PageHeader eyebrow title lead children />" note="The page's single h1, at the top of every inner page, with room for the fixed nav. The title block at the top of this page is a live PageHeader.">
        <p className="eyebrow text-brass">Design system</p>
        <p className="mt-3 font-display text-[2.75rem] sm:text-6xl">Style guide</p>
        <p className="mt-4 max-w-xl text-[17px] text-muted">Eyebrow, serif title up to 4.5rem, and an optional muted lead. Pass children for filters or tabs under it.</p>
      </Specimen>
      <div className="grid gap-8 md:grid-cols-2">
        <Specimen name="<ArrowLink to tone='ink' rule />" note="Secondary navigation. The arrow nudges on hover.">
          <div className="flex flex-wrap gap-8">
            <ArrowLink to="/about">About Mara</ArrowLink>
            <ArrowLink to="/sold" rule={false}>
              Without rule
            </ArrowLink>
          </div>
        </Specimen>
        <Specimen name="<ArrowLink tone='light' />" note="On photos and ink bands, like the hero's featured bar." dark>
          <ArrowLink to="/homes/14-quay-street" tone="light">
            Featured · 14 Quay Street
          </ArrowLink>
        </Specimen>
      </div>
      <Specimen name="<Reveal delay y>" note="Fades and lifts content the first time it scrolls into view. Wrap cards and blocks, not single words.">
        <RevealDemo />
      </Specimen>
    </Section>
  )
}

function RevealDemo() {
  const [k, setK] = useState(0)
  return (
    <div>
      <div key={k} className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Reveal key={i} delay={i * 0.08} className="rounded-[var(--radius-xs)] bg-sand p-5 text-[13px]">
            Block {i + 1}
          </Reveal>
        ))}
      </div>
      <div className="mt-4">
        <ReplayButton onClick={() => setK((v) => v + 1)} label="Replay reveal demo" />
      </div>
    </div>
  )
}

function ContentSection() {
  return (
    <Section id="content" eyebrow="Components" title="Content cards">
      <div className="grid gap-8 md:grid-cols-2">
        <Specimen name="<Stat value label />" note="Counts up once in view; the full value is always in a screen-reader span.">
          <div className="grid grid-cols-2 gap-6">
            <Stat value="412" label="Homes sold since 2014" />
            <Stat value="101.6%" label="Of asking achieved" />
          </div>
        </Specimen>
        <Specimen name="<Testimonial testimonial />" note="Italic serif quote over a hairline, name and detail below.">
          <Testimonial testimonial={TESTIMONIALS[1]} />
        </Specimen>
        <Specimen name="<PostCard post large />" note="Journal teaser; large is the featured first post.">
          <PostCard post={POSTS[1]} />
        </Specimen>
        <Specimen name="<SoldCard sale />" note="Past sale with asking vs achieved; above asking reads green.">
          <SoldCard sale={SOLD[0]} />
        </Specimen>
      </div>
    </Section>
  )
}

function FeedbackSection() {
  return (
    <Section id="feedback" eyebrow="Components" title="Empty & loading" intro="Every list has an empty state with a way out, and slow content gets a skeleton in its final shape.">
      <div className="grid gap-8 md:grid-cols-2">
        <Specimen name="<EmptyState icon title body action />">
          <EmptyState icon={Heart} title="No saved homes yet" body="Tap the heart on any home to keep it here." action={<ButtonLink to="/homes">Browse homes</ButtonLink>} className="py-10" />
        </Specimen>
        <Specimen name=".skeleton" note="Shimmering placeholder (utility class in styles.css).">
          <div role="status" aria-busy="true" aria-label="Loading listing">
            <div className="skeleton aspect-[4/3] rounded-[var(--radius-sm)]" />
            <div className="skeleton mt-4 h-3 w-24 rounded-[var(--radius-xs)]" />
            <div className="skeleton mt-3 h-6 w-3/4 rounded-[var(--radius-xs)]" />
            <div className="skeleton mt-3 h-3 w-1/2 rounded-[var(--radius-xs)]" />
          </div>
        </Specimen>
      </div>
    </Section>
  )
}

function FlowsSection() {
  const steps = ['Address', 'The home', 'Your details', 'Review']
  const [current, setCurrent] = useState(1)
  return (
    <Section id="flows" eyebrow="Components" title="Stepper" intro="Shows progress through the valuation flow. Completed steps are buttons back to that step; the current one has aria-current='step'.">
      <Specimen name="<Stepper steps current onSelect />">
        <Stepper steps={steps} current={current} onSelect={setCurrent} />
        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="outline" size="sm" disabled={current === 0} onClick={() => setCurrent((c) => Math.max(0, c - 1))}>
            Previous step
          </Button>
          <Button size="sm" disabled={current === steps.length - 1} onClick={() => setCurrent((c) => Math.min(steps.length - 1, c + 1))}>
            Next step
          </Button>
        </div>
      </Specimen>
    </Section>
  )
}

function ToolsSection() {
  return (
    <Section id="tools" eyebrow="Components" title="Floor plan & calculator" intro="Both live on the home page for each listing.">
      <Specimen name="<FloorPlan listing />" note="SVG plan generated from listing.plan and size. Illustrative; replace with real plans when you have them.">
        <FloorPlan listing={LISTINGS[2]} />
      </Specimen>
      <Specimen name="<MortgageCalculator price />" note="Repayment, loan, interest and stamp duty (lib/mortgage.ts). A guide, not advice.">
        <MortgageCalculator price={485000} />
      </Specimen>
    </Section>
  )
}

function MapSection() {
  return (
    <Section id="map" eyebrow="Components" title="Area map" intro="Illustrated town map with price pins placed by listing.map (0–100 on each axis). Pins are buttons; the preview card closes with Esc.">
      <Specimen name="<AreaMap listings />" className="p-3 sm:p-4">
        <AreaMap listings={LISTINGS.slice(0, 5)} />
      </Specimen>
    </Section>
  )
}

function ChromeSection() {
  return (
    <Section id="chrome" eyebrow="Components" title="Site chrome" intro="These render once, in App.tsx, so they are described rather than repeated here.">
      <dl className="grid gap-px overflow-hidden rounded-[var(--radius-sm)] border border-line bg-line md:grid-cols-2">
        {[
          ['Nav', 'Transparent and white over the home hero, solid paper with a hairline once you scroll and on every other page. Homes · About · Blog left, serif wordmark centre, saved count and Contact right; a full-screen menu on mobile with focus trapped.'],
          ['Hero', 'Full-bleed Ken Burns crossfade through HERO_SLIDES every 7s, soft dark overlay, masked name reveal, featured-home bar bottom left, pause button for the slideshow.'],
          ['Footer', 'Ink band with the wordmark, NewsletterForm (POST /api/subscribe), link columns including this style guide, office address and licence line.'],
          ['CompareTray', 'Floating ink tray when one to three homes are picked for comparison; remove each, clear, or go to /compare. Hidden on /compare and here.'],
        ].map(([k, v]) => (
          <div key={k} className="bg-surface p-5">
            <dt className="text-[15px] font-medium">{k}</dt>
            <dd className="mt-1 text-sm text-muted">{v}</dd>
          </div>
        ))}
      </dl>
      <Specimen name="<NewsletterForm />" note="Single email field with inline success and error, for ink surfaces." dark>
        <NewsletterForm className="max-w-sm" />
      </Specimen>
    </Section>
  )
}

// ---------------------------------------------------------------------------

function Toc() {
  const id = useId()
  const [active, setActive] = useState<string>(SECTIONS[0][0])
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-20% 0px -70% 0px' },
    )
    SECTIONS.forEach(([s]) => {
      const el = document.getElementById(s)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])
  return (
    <nav aria-labelledby={`${id}-toc`} className="sticky top-[62px] z-20 -mx-5 border-b border-line bg-paper/95 px-5 py-3 backdrop-blur lg:top-28 lg:mx-0 lg:border-b-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
      <h2 id={`${id}-toc`} className="eyebrow mb-4 hidden text-[11px] text-muted lg:block">
        Contents
      </h2>
      <ul className="scrollbar-none flex gap-2 overflow-x-auto lg:flex-col lg:gap-0.5 lg:overflow-visible">
        {SECTIONS.map(([s, label]) => (
          <li key={s} className="shrink-0">
            <a
              href={`#${s}`}
              aria-current={active === s ? 'location' : undefined}
              className={cx(
                'inline-flex h-10 items-center rounded-full border px-4 text-[13px] whitespace-nowrap transition-colors lg:h-8 lg:rounded-none lg:border-0 lg:border-l lg:px-3',
                active === s ? 'border-ink bg-ink text-paper lg:bg-transparent lg:font-medium lg:text-ink' : 'border-line-strong text-muted hover:text-ink lg:border-line',
              )}
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function Styleguide() {
  useDocumentTitle('Style guide')
  return (
    <>
      <PageHeader
        eyebrow="Design system"
        title="Style guide"
        lead="The tokens and components this site is built from, rendered live. Change a token in src/styles.css or a component in src/components and this page updates with it."
      />
      <div className="container-page grid grid-cols-[minmax(0,1fr)] gap-10 pb-24 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-16">
        <aside className="min-w-0">
          <Toc />
        </aside>
        <div className="min-w-0">
          <ColourSection />
          <TypeSection />
          <SpaceSection />
          <ElevationSection />
          <MotionSection />
          <ButtonsSection />
          <FormsSection />
          <SelectionSection />
          <BadgesSection />
          <OverlaysSection />
          <MediaSection />
          <ListingsSection />
          <HeadingsSection />
          <ContentSection />
          <FeedbackSection />
          <FlowsSection />
          <ToolsSection />
          <MapSection />
          <ChromeSection />
        </div>
      </div>
    </>
  )
}
