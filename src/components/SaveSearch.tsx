import { BellRing, Check } from 'lucide-react'
import { useState, type FormEvent } from 'react'

import { postJson } from '../lib/api'
import { describeFilters, type SearchFilters } from '../lib/search'
import { validateSearch } from '../shared/validation'
import { Button } from './Button'
import { Field, FormMessage, Input } from './Field'
import { Modal } from './Modal'

type Saved = { duplicate: boolean; alerts: boolean }

/** Save the filters currently on the homes page and subscribe to new matches. */
export function SaveSearch({ filters }: { filters: SearchFilters }) {
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const [saved, setSaved] = useState<Saved | null>(null)

  const label = describeFilters(filters)

  function close() {
    setOpen(false)
    setStatus('idle')
    setFormError('')
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    const errs = validateSearch({ email, ...filters })
    setError(errs.email ?? '')
    if (errs.email) {
      setStatus('error')
      setFormError('Add an email address so I can send the alert.')
      return
    }
    setStatus('loading')
    const res = await postJson<Saved>('/api/searches', { email, ...filters })
    if (!res.ok) {
      setStatus('error')
      setFormError(res.error)
      if (res.fieldErrors?.email) setError(res.fieldErrors.email)
      return
    }
    setSaved(res.data)
    setStatus('idle')
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <BellRing className="size-4" strokeWidth={1.6} aria-hidden />
        {saved ? 'Search saved' : 'Save this search'}
      </Button>

      <Modal
        open={open}
        onClose={close}
        title={saved ? 'Search saved' : 'Get new homes by email'}
        description={saved ? undefined : 'Save these filters and I will email you when a matching home is listed.'}
      >
        <div className="flex flex-col gap-5">
          <div className="rounded-[var(--radius-xs)] border border-line bg-surface px-4 py-3">
            <p className="text-[13px] text-muted">Your search</p>
            <p className="mt-0.5 font-medium">{label}</p>
          </div>

          {saved ? (
            <div className="flex flex-col items-start gap-4" role="status">
              <span className="inline-flex size-11 items-center justify-center rounded-full bg-success/10 text-success">
                <Check className="size-5" strokeWidth={1.8} aria-hidden />
              </span>
              <p className="text-[15px] text-ink-2">
                {saved.duplicate
                  ? 'You had already saved this search — it is still on.'
                  : `Done. I will email ${email} when a home matching this search is listed.`}
              </p>
              {!saved.alerts && (
                <p className="text-[13px] text-muted">
                  Email delivery is not connected in this copy of the site yet, so nothing will be sent until it is.
                </p>
              )}
              <Button variant="outline" size="sm" onClick={close}>
                Close
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="flex flex-col gap-4">
              <Field label="Email" error={error} hint="One email per new match. Unsubscribe in one click.">
                {(a) => (
                  <Input
                    {...a}
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (error) setError('')
                    }}
                  />
                )}
              </Field>
              {status === 'error' && <FormMessage tone="error">{formError}</FormMessage>}
              <Button type="submit" size="lg" loading={status === 'loading'} className="w-full">
                {status === 'loading' ? 'Saving…' : 'Save this search'}
              </Button>
              <p className="text-[12px] text-muted">
                Only this search and your email are stored. Every alert has a one-click unsubscribe.
              </p>
            </form>
          )}
        </div>
      </Modal>
    </>
  )
}
