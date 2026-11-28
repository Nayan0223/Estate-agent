import { useState, type FormEvent } from 'react'

import { postJson } from '../lib/api'
import { validateContact, type FieldErrors } from '../shared/validation'
import { Button } from './Button'
import { Field, FormMessage, Input, Select, Textarea } from './Field'

const TYPES = ['Buying', 'Selling', 'Valuation', 'Something else']
const MAX = 2000
const empty = { name: '', email: '', phone: '', type: 'Buying', message: '' }

export function ContactForm() {
  const [values, setValues] = useState(empty)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [state, setState] = useState<'idle' | 'loading' | 'error' | 'done'>('idle')
  const [message, setMessage] = useState('')
  const [reference, setReference] = useState('')

  const set = (k: keyof typeof empty) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [k]: e.target.value }))
    if (errors[k]) setErrors(({ [k]: _drop, ...rest }) => rest)
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const found = validateContact(values)
    setErrors(found)
    if (Object.keys(found).length) {
      setState('error')
      setMessage('Please check the highlighted fields.')
      const first = e.currentTarget.querySelector<HTMLElement>('[aria-invalid="true"]')
      first?.focus()
      return
    }
    setState('loading')
    const res = await postJson<{ reference: string }>('/api/contact', values)
    if (res.ok) {
      setReference(res.data.reference)
      setState('done')
      setValues(empty)
    } else {
      setErrors(res.fieldErrors ?? {})
      setMessage(res.error)
      setState('error')
    }
  }

  if (state === 'done') {
    return (
      <div className="flex flex-col items-start gap-5">
        <FormMessage tone="success">Demo complete. Reference {reference}.</FormMessage>
        <p className="text-[15px] text-muted">Your message was validated, but was not saved or sent.</p>
        <Button variant="outline" onClick={() => setState('idle')}>
          Send another message
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
      <Field label="Full name" error={errors.name}>
        {(p) => <Input {...p} autoComplete="name" value={values.name} onChange={set('name')} />}
      </Field>
      <Field label="Email" error={errors.email}>
        {(p) => <Input {...p} type="email" autoComplete="email" value={values.email} onChange={set('email')} />}
      </Field>
      <Field label="Phone" optional error={errors.phone}>
        {(p) => <Input {...p} type="tel" autoComplete="tel" value={values.phone} onChange={set('phone')} />}
      </Field>
      <Field label="I am enquiring about">
        {(p) => (
          <Select {...p} value={values.type} onChange={set('type')}>
            {TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </Select>
        )}
      </Field>
      <Field label="Message" error={errors.message} hint={`${values.message.length} / ${MAX}`} className="sm:col-span-2">
        {(p) => <Textarea {...p} rows={6} maxLength={MAX} value={values.message} onChange={set('message')} placeholder="The home you are interested in, or what you would like to sell…" />}
      </Field>
      {state === 'error' && message && (
        <div className="sm:col-span-2">
          <FormMessage tone="error">{message}</FormMessage>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <Button type="submit" size="lg" loading={state === 'loading'}>
          Send message
        </Button>
        <p className="text-[13px] text-muted">Demo form. Messages are not saved or sent.</p>
      </div>
    </form>
  )
}
