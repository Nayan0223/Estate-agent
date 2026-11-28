import { useId, useState } from 'react'

import { formatPrice } from '../lib/format'
import { monthlyRepayment, stampDuty } from '../lib/mortgage'
import { Chip } from './Chip'
import { Field, Input, Select } from './Field'

const TERMS = [10, 15, 20, 25, 30, 35]

/** Repayment estimate and stamp duty for a listing's price. */
export function MortgageCalculator({ price: initialPrice }: { price: number }) {
  const [price, setPrice] = useState(String(initialPrice))
  const [depositPct, setDepositPct] = useState(20)
  const [rate, setRate] = useState('4.5')
  const [term, setTerm] = useState(25)
  const [ftb, setFtb] = useState(false)
  const sliderId = useId()

  const p = Math.max(0, Number(price.replace(/[^\d.]/g, '')) || 0)
  const r = Math.min(20, Math.max(0, Number(rate) || 0))
  const deposit = Math.round((p * depositPct) / 100)
  const loan = Math.max(0, p - deposit)
  const monthly = monthlyRepayment(loan, r, term)
  const totalInterest = Math.max(0, monthly * term * 12 - loan)
  const duty = stampDuty(p, ftb)
  const rateError = rate !== '' && (Number.isNaN(Number(rate)) || Number(rate) < 0 || Number(rate) > 20) ? 'Enter a rate between 0 and 20%.' : undefined

  return (
    <div className="grid gap-8 rounded-[var(--radius-sm)] border border-line bg-surface p-5 sm:p-8 md:grid-cols-2">
      <div className="flex flex-col gap-5">
        <Field label="Property price" hint="Defaults to the asking price.">
          {(a) => <Input {...a} inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} />}
        </Field>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between text-[13px] font-medium">
            <label htmlFor={sliderId}>Deposit</label>
            <span className="tabular-nums text-muted">
              {depositPct}% · <span className="text-ink">{formatPrice(deposit)}</span>
            </span>
          </div>
          <input
            id={sliderId}
            type="range"
            min={5}
            max={60}
            step={1}
            value={depositPct}
            onChange={(e) => setDepositPct(Number(e.target.value))}
            aria-valuetext={`${depositPct}%, ${formatPrice(deposit)}`}
            className="h-10 w-full cursor-pointer accent-[var(--color-ink)]"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Interest rate (%)" error={rateError}>
            {(a) => <Input {...a} inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} />}
          </Field>
          <Field label="Term">
            {(a) => (
              <Select {...a} value={term} onChange={(e) => setTerm(Number(e.target.value))}>
                {TERMS.map((t) => (
                  <option key={t} value={t}>
                    {t} years
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-6 border-t border-line pt-6 md:border-t-0 md:border-l md:pt-0 md:pl-8">
        <div>
          <p className="eyebrow text-[11px] text-muted">Estimated monthly repayment</p>
          <p className="mt-2 font-display text-6xl tabular-nums" aria-live="polite">
            {formatPrice(Math.round(monthly))}
          </p>
          <dl className="mt-5 grid grid-cols-2 gap-y-2 text-[14px]">
            <dt className="text-muted">Loan amount</dt>
            <dd className="text-right tabular-nums">{formatPrice(loan)}</dd>
            <dt className="text-muted">Total interest</dt>
            <dd className="text-right tabular-nums">{formatPrice(Math.round(totalInterest))}</dd>
            <dt className="text-muted">Stamp duty</dt>
            <dd className="text-right tabular-nums">{formatPrice(Math.round(duty))}</dd>
          </dl>
        </div>
        <div>
          <Chip selected={ftb} onClick={() => setFtb((v) => !v)}>
            First-time buyer
          </Chip>
          <p className="mt-3 text-[12px] leading-relaxed text-muted">
            A guide only, on a capital-and-interest basis with England stamp duty rates. Your lender and solicitor will confirm the figures.
          </p>
        </div>
      </div>
    </div>
  )
}
