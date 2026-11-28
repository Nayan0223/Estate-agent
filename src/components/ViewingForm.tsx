import { CalendarCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'

import type { Listing } from '../data'
import { postJson } from '../lib/api'
import { VIEWING_TIMES, validateViewing, type FieldErrors } from '../shared/validation'
import { Button } from './Button'
import { Chip } from './Chip'
import { Field, FormMessage, Input, Textarea } from './Field'

const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const EMPTY = { name: '', email: '', phone: '', date: '', time: '', message: '' }

/** Request-a-viewing form: validates in the browser, then POSTs to /api/viewings. */
export function ViewingForm({ listing }: { listing: Listing }) {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitted, setSubmitted] = useState(false)
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const [formError, setFormError] = useState('')
  const [reference, setReference] = useState<string | null>(null)

  const payload = (v = values) => ({ ...v, listing: listing.slug })
  const set = (key: keyof typeof EMPTY, value: string) => {
    const next = { ...values, [key]: value }
    setValues(next)
    if (submitted) setErrors(validateViewing(payload(next)))
  }
  const blur = () => submitted && setErrors(validateViewing(payload()))

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSubmitted(true)
    const errs = validateViewing(payload())
    setErrors(errs)
    if (Object.keys(errs).length) {
      setStatus('error')
      setFormError('Please check the highlighted fields.')
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[data-viewing-form] [aria-invalid="true"]')?.focus())
      return
    }
    setStatus('loading')
    const res = await postJson<{ reference: string }>('/api/viewings', payload())
    if (res.ok) {
      setReference(res.data.reference)
      setStatus('idle')
    } else {
      setStatus('error')
      setFormError(res.error)
      if (res.fieldErrors) setErrors(res.fieldErrors)
    }
  }

  function reset() {
    setValues(EMPTY)
    setErrors({})
    setSubmitted(false)
    setStatus('idle')
    setReference(null)
  }

  if (reference) {
    return (
      <div className="flex flex-col items-start gap-4" role="status">
        <span className="inline-flex size-12 items-center justify-center rounded-full bg-success/10 text-success">
          <CalendarCheck className="size-5" strokeWidth={1.6} aria-hidden />
        </span>
        <h3 className="font-display text-3xl">Demo complete</h3>
        <p className="text-[15px] text-muted">
          Your request was validated. No viewing has been booked and no message was sent.
        </p>
        <p className="text-[13px] text-muted">
          Reference <span className="font-medium text-ink tabular-nums">{reference}</span>
        </p>
        <Button variant="outline" size="sm" onClick={reset}>
          Book another
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate data-viewing-form className="flex flex-col gap-4">
      <p className="text-[13px] text-muted">Demo form. Viewings are not booked or sent to an agent.</p>
      <Field label="Full name" error={errors.name}>
        {(a) => <Input {...a} autoComplete="name" value={values.name} onChange={(e) => set('name', e.target.value)} onBlur={blur} />}
      </Field>
      <Field label="Email" error={errors.email}>
        {(a) => <Input {...a} type="email" autoComplete="email" value={values.email} onChange={(e) => set('email', e.target.value)} onBlur={blur} />}
      </Field>
      <Field label="Phone" error={errors.phone}>
        {(a) => <Input {...a} type="tel" autoComplete="tel" value={values.phone} onChange={(e) => set('phone', e.target.value)} onBlur={blur} />}
      </Field>
      <Field label="Preferred date" error={errors.date} hint="Monday to Saturday.">
        {(a) => <Input {...a} type="date" min={todayIso()} value={values.date} onChange={(e) => set('date', e.target.value)} onBlur={blur} />}
      </Field>
      <fieldset aria-describedby={errors.time ? 'viewing-time-error' : undefined}>
        <legend className="mb-1.5 text-[13px] font-medium">Time of day</legend>
        <div className="flex flex-wrap gap-2">
          {VIEWING_TIMES.map((t) => (
            <Chip key={t} selected={values.time === t} onClick={() => set('time', t)}>
              {t}
            </Chip>
          ))}
        </div>
        {errors.time && (
          <p id="viewing-time-error" className="mt-1.5 text-[13px] text-danger" role="alert">
            {errors.time}
          </p>
        )}
      </fieldset>
      <Field label="Message" optional error={errors.message}>
        {(a) => (
          <Textarea {...a} rows={3} className="min-h-24" placeholder="Anything I should know?" value={values.message} onChange={(e) => set('message', e.target.value)} onBlur={blur} />
        )}
      </Field>
      {status === 'error' && <FormMessage tone="error">{formError}</FormMessage>}
      <Button type="submit" size="lg" loading={status === 'loading'} className="w-full">
        {status === 'loading' ? 'Sending…' : 'Request a viewing'}
      </Button>
    </form>
  )
}
