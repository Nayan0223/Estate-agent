import { ArrowLeft, ArrowRight, Phone } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'

import { Button, ButtonLink, TextButton } from '../components/Button'
import { Chip } from '../components/Chip'
import { Field, FormMessage, Input } from '../components/Field'
import { Stepper } from '../components/Stepper'
import { Testimonial } from '../components/Testimonial'
import { SITE, TESTIMONIALS, VALUATION } from '../data'
import { postJson } from '../lib/api'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { validateValuationStep, type FieldErrors } from '../shared/validation'

const STEPS = ['Address', 'The home', 'Your details', 'Review']
const DRAFT_KEY = 'ml.valuation.draft.v1'
const BEDS = ['0', '1', '2', '3', '4', '5', '6']

type Draft = {
  address: string
  postcode: string
  propertyType: string
  beds: string
  reason: string
  timeline: string
  name: string
  email: string
  phone: string
  callTime: string
}
const EMPTY: Draft = { address: '', postcode: '', propertyType: '', beds: '', reason: '', timeline: '', name: '', email: '', phone: '', callTime: '' }

function loadDraft(): { step: number; values: Draft } {
  try {
    const raw = JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? 'null')
    if (raw && typeof raw === 'object') return { step: Math.min(Math.max(Number(raw.step) || 0, 0), 3), values: { ...EMPTY, ...raw.values } }
  } catch {
    /* ignore */
  }
  return { step: 0, values: EMPTY }
}

function ChoiceGroup({ label, options, value, onChange, error, render }: { label: string; options: string[]; value: string; onChange: (v: string) => void; error?: string; render?: (o: string) => ReactNode }) {
  return (
    <fieldset aria-invalid={error ? true : undefined}>
      <legend className="mb-3 text-[13px] font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <Chip key={o} selected={value === o} onClick={() => onChange(o)}>
            {render ? render(o) : o}
          </Chip>
        ))}
      </div>
      {error && (
        <p className="mt-2 text-[13px] text-danger" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  )
}

export function Valuation() {
  useDocumentTitle('Book a valuation')
  const initial = useRef(loadDraft())
  const [step, setStep] = useState(initial.current.step)
  const [dir, setDir] = useState(1)
  const [values, setValues] = useState<Draft>(initial.current.values)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [state, setState] = useState<'idle' | 'loading' | 'error' | 'done'>('idle')
  const [serverError, setServerError] = useState('')
  const [reference, setReference] = useState('')
  // Move focus to the new step's heading once it mounts (after the exit animation).
  const focusPending = useRef(false)
  const heading = (el: HTMLHeadingElement | null) => {
    if (el && focusPending.current) {
      focusPending.current = false
      el.focus()
    }
  }

  useEffect(() => {
    if (state === 'done') return
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ step, values }))
    } catch {
      /* storage blocked */
    }
  }, [step, values, state])

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => {
    setValues((d) => ({ ...d, [k]: v }))
    if (errors[k]) setErrors(({ [k]: _drop, ...rest }) => rest)
  }

  const goTo = (n: number) => {
    setDir(n > step ? 1 : -1)
    setErrors({})
    focusPending.current = true
    setStep(n)
  }

  async function next(e: FormEvent) {
    e.preventDefault()
    if (step < 3) {
      const found = validateValuationStep(step, values)
      setErrors(found)
      if (Object.keys(found).length) return
      goTo(step + 1)
      return
    }
    setState('loading')
    const res = await postJson<{ reference: string }>('/api/valuations', { ...values, beds: Number(values.beds) })
    if (res.ok) {
      setReference(res.data.reference)
      focusPending.current = true
      setState('done')
      try {
        sessionStorage.removeItem(DRAFT_KEY)
      } catch {
        /* ignore */
      }
    } else {
      setState('error')
      setServerError(res.error)
      if (res.fieldErrors) {
        setErrors(res.fieldErrors)
        const bad = [0, 1, 2].find((s) => Object.keys(validateValuationStep(s, values)).some((k) => res.fieldErrors?.[k]))
        if (bad !== undefined) goTo(bad)
      }
    }
  }

  const review: { step: number; title: string; rows: [string, string][] }[] = [
    { step: 0, title: 'Address', rows: [['Address', values.address], ['Postcode', values.postcode.toUpperCase()]] },
    { step: 1, title: 'The home', rows: [['Type', values.propertyType], ['Bedrooms', values.beds === '6' ? '6+' : values.beds], ['For', values.reason], ['Timeline', values.timeline]] },
    { step: 2, title: 'Your details', rows: [['Name', values.name], ['Email', values.email], ['Phone', values.phone || '—'], ['Best time to call', values.callTime || '—']] },
  ]

  return (
    <div className="container-page grid gap-14 pt-32 pb-24 md:pt-40 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <p className="eyebrow mb-4 text-brass">Valuation</p>
        <h1 className="font-display text-[2.75rem] text-balance sm:text-6xl">{VALUATION.heading}</h1>

        {state === 'done' ? (
          <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mt-10" aria-labelledby="done-title">
            <h2 id="done-title" ref={heading} tabIndex={-1} className="font-display text-4xl focus:outline-none">
              Thank you, {values.name.split(' ')[0]}.
            </h2>
            <p className="mt-3 text-[17px] text-muted">
              Demo complete. Reference <strong className="font-medium text-ink">{reference}</strong>.
            </p>
            <p className="mt-6 text-[15px] text-muted">Your request was validated, but was not saved or sent. No valuation has been booked.</p>
            <ButtonLink to="/homes" variant="outline" className="mt-10" iconRight={<ArrowRight className="size-4" />}>
              Back to homes
            </ButtonLink>
          </motion.section>
        ) : (
          <form onSubmit={next} noValidate className="mt-10">
            <p className="mb-6 text-[13px] text-muted">Demo form. Requests are not sent to an agent or saved on the server.</p>
            <Stepper steps={STEPS} current={step} onSelect={goTo} />
            <div className="relative mt-10 overflow-hidden">
              <AnimatePresence mode="wait" custom={dir} initial={false}>
                <motion.fieldset
                  key={step}
                  custom={dir}
                  initial={{ opacity: 0, x: dir * 36 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: dir * -36 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className="min-w-0"
                >
                  <legend className="contents">
                    <h2 ref={heading} tabIndex={-1} className="mb-7 font-display text-3xl focus:outline-none md:text-4xl">
                      <span className="sr-only">
                        Step {step + 1} of {STEPS.length}:{' '}
                      </span>
                      {['Where is the home?', 'Tell me about it', 'How can I reach you?', 'Check and send'][step]}
                    </h2>
                  </legend>

                  {step === 0 && (
                    <div className="grid gap-5 sm:grid-cols-3">
                      <Field label="First line of the address" error={errors.address} className="sm:col-span-2">
                        {(p) => <Input {...p} autoComplete="address-line1" value={values.address} onChange={(e) => set('address', e.target.value)} placeholder="e.g. 14 Quay Street" />}
                      </Field>
                      <Field label="Postcode" error={errors.postcode}>
                        {(p) => <Input {...p} autoComplete="postal-code" value={values.postcode} onChange={(e) => set('postcode', e.target.value)} placeholder="KP1 2HD" className="uppercase" />}
                      </Field>
                    </div>
                  )}

                  {step === 1 && (
                    <div className="space-y-8">
                      <ChoiceGroup label="Property type" options={VALUATION.propertyTypes} value={values.propertyType} onChange={(v) => set('propertyType', v)} error={errors.propertyType} />
                      <ChoiceGroup label="Bedrooms" options={BEDS} value={values.beds} onChange={(v) => set('beds', v)} error={errors.beds} render={(o) => (o === '0' ? 'Studio' : o === '6' ? '6+' : o)} />
                      <ChoiceGroup label="The valuation is for" options={VALUATION.reasons} value={values.reason} onChange={(v) => set('reason', v)} error={errors.reason} />
                      <ChoiceGroup label="When are you thinking of moving?" options={VALUATION.timelines} value={values.timeline} onChange={(v) => set('timeline', v)} error={errors.timeline} />
                    </div>
                  )}

                  {step === 2 && (
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field label="Full name" error={errors.name}>
                        {(p) => <Input {...p} autoComplete="name" value={values.name} onChange={(e) => set('name', e.target.value)} />}
                      </Field>
                      <Field label="Email" error={errors.email}>
                        {(p) => <Input {...p} type="email" autoComplete="email" value={values.email} onChange={(e) => set('email', e.target.value)} />}
                      </Field>
                      <Field label="Phone" optional error={errors.phone}>
                        {(p) => <Input {...p} type="tel" autoComplete="tel" value={values.phone} onChange={(e) => set('phone', e.target.value)} />}
                      </Field>
                      <Field label="Best time to call" optional>
                        {(p) => <Input {...p} value={values.callTime} onChange={(e) => set('callTime', e.target.value)} placeholder="e.g. weekday mornings" />}
                      </Field>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="space-y-6">
                      {review.map((g) => (
                        <section key={g.title} className="border-t border-line pt-5" aria-label={g.title}>
                          <div className="flex items-center justify-between">
                            <h3 className="eyebrow text-[11px] text-muted">{g.title}</h3>
                            <TextButton onClick={() => goTo(g.step)} className="text-[13px]" aria-label={`Edit ${g.title.toLowerCase()}`}>
                              Edit
                            </TextButton>
                          </div>
                          <dl className="mt-2 grid grid-cols-[8rem_1fr] gap-x-4 gap-y-1.5 text-[15px]">
                            {g.rows.map(([k, v]) => (
                              <div key={k} className="contents">
                                <dt className="text-muted">{k}</dt>
                                <dd className="break-words">{v}</dd>
                              </div>
                            ))}
                          </dl>
                        </section>
                      ))}
                      {state === 'error' && <FormMessage tone="error">{serverError}</FormMessage>}
                    </div>
                  )}
                </motion.fieldset>
              </AnimatePresence>
            </div>

            <div className="mt-10 flex items-center justify-between gap-4 border-t border-line pt-6">
              {step > 0 ? (
                <Button variant="ghost" onClick={() => goTo(step - 1)} icon={<ArrowLeft className="size-4" />}>
                  Back
                </Button>
              ) : (
                <span className="text-[13px] text-muted">Takes about two minutes</span>
              )}
              <Button type="submit" size="lg" loading={state === 'loading'} iconRight={step < 3 ? <ArrowRight className="size-4" /> : undefined}>
                {step < 3 ? 'Continue' : 'Request valuation'}
              </Button>
            </div>
          </form>
        )}
      </div>

      <aside className="lg:col-span-4 lg:col-start-9" aria-label="About valuations">
        <div className="sticky top-28 space-y-10 rounded-[var(--radius-md)] border border-line bg-surface p-6 md:p-8">
          <p className="text-[17px] leading-relaxed text-ink-2">{VALUATION.intro}</p>
          <Testimonial testimonial={TESTIMONIALS[0]} />
          <a href={SITE.phoneHref} className="group flex items-center gap-3 border-t border-line pt-6">
            <span className="inline-flex size-11 items-center justify-center rounded-full bg-ink text-paper">
              <Phone className="size-4" aria-hidden />
            </span>
            <span>
              <span className="block text-[13px] text-muted">Prefer to talk?</span>
              <span className="link-underline font-medium">{SITE.phone}</span>
            </span>
          </a>
        </div>
      </aside>
    </div>
  )
}
