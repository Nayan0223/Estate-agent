// Validation shared by the forms (instant feedback) and the Worker (the
// authority). Each validator returns a map of field -> message; empty = valid.

export type FieldErrors = Record<string, string>

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE = /^[+()\d\s-]{7,20}$/
const POSTCODE = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')

function person(input: Record<string, unknown>, errors: FieldErrors) {
  const name = str(input.name)
  const email = str(input.email)
  const phone = str(input.phone)
  if (name.length < 2) errors.name = 'Enter your full name.'
  else if (name.length > 120) errors.name = 'Keep your name under 120 characters.'
  if (!EMAIL.test(email)) errors.email = 'Enter a valid email address.'
  if (phone && !PHONE.test(phone)) errors.phone = 'Enter a valid phone number.'
}

export type ViewingInput = { listing: string; name: string; email: string; phone: string; date: string; time: string; message?: string }
export const VIEWING_TIMES = ['Morning', 'Lunchtime', 'Afternoon', 'Evening'] as const

export function validateViewing(input: Record<string, unknown>, today = new Date()): FieldErrors {
  const errors: FieldErrors = {}
  person(input, errors)
  if (!str(input.listing)) errors.listing = 'Choose a home to view.'
  if (!str(input.phone)) errors.phone = 'Enter a phone number so I can confirm the time.'
  const date = str(input.date)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) errors.date = 'Choose a date.'
  else {
    const d = new Date(date + 'T12:00:00')
    const start = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    if (Number.isNaN(d.getTime()) || d < start) errors.date = 'Choose a date from today onwards.'
    else if (d.getDay() === 0) errors.date = 'Sunday viewings are by appointment; call the office.'
  }
  if (!VIEWING_TIMES.includes(str(input.time) as (typeof VIEWING_TIMES)[number])) errors.time = 'Choose a time of day.'
  if (str(input.message).length > 1000) errors.message = 'Keep your message under 1,000 characters.'
  return errors
}

export function validateContact(input: Record<string, unknown>): FieldErrors {
  const errors: FieldErrors = {}
  person(input, errors)
  const message = str(input.message)
  if (message.length < 10) errors.message = 'Tell me a little more (at least 10 characters).'
  else if (message.length > 2000) errors.message = 'Keep your message under 2,000 characters.'
  return errors
}

export function validateValuationStep(step: number, input: Record<string, unknown>): FieldErrors {
  const errors: FieldErrors = {}
  if (step === 0) {
    if (str(input.address).length < 4) errors.address = 'Enter the first line of the address.'
    if (!POSTCODE.test(str(input.postcode))) errors.postcode = 'Enter a valid UK postcode, e.g. KP1 2HD.'
  }
  if (step === 1) {
    if (!str(input.propertyType)) errors.propertyType = 'Choose a property type.'
    const beds = Number(input.beds)
    if (!Number.isInteger(beds) || beds < 0 || beds > 12) errors.beds = 'Choose the number of bedrooms.'
    if (!str(input.reason)) errors.reason = 'Choose what the valuation is for.'
    if (!str(input.timeline)) errors.timeline = 'Choose a timeline.'
  }
  if (step === 2) person(input, errors)
  return errors
}

export function validateValuation(input: Record<string, unknown>): FieldErrors {
  return { ...validateValuationStep(0, input), ...validateValuationStep(1, input), ...validateValuationStep(2, input) }
}

export function validateSubscribe(input: Record<string, unknown>): FieldErrors {
  return EMAIL.test(str(input.email)) ? {} : { email: 'Enter a valid email address.' }
}

export const MAX_SEARCH_AREAS = 5

/** Saved-search filters from the homes page. The email is the only required field. */
export function validateSearch(input: Record<string, unknown>): FieldErrors {
  const errors: FieldErrors = {}
  if (!EMAIL.test(str(input.email))) errors.email = 'Enter a valid email address.'
  const price = (value: unknown) => (value === undefined || value === null || value === '' ? 0 : Number(value))
  const min = price(input.min)
  const max = price(input.max)
  if (!Number.isFinite(min) || min < 0 || min > 20_000_000) errors.min = 'Choose a minimum price under £20m.'
  if (!Number.isFinite(max) || max < 0 || max > 20_000_000) errors.max = 'Choose a maximum price under £20m.'
  if (!errors.min && !errors.max && min && max && min >= max) errors.max = 'The maximum price must be above the minimum.'
  const beds = price(input.beds)
  if (!Number.isInteger(beds) || beds < 0 || beds > 10) errors.beds = 'Choose between 0 and 10 bedrooms.'
  if (input.areas !== undefined) {
    const areas = input.areas
    if (!Array.isArray(areas) || areas.length > MAX_SEARCH_AREAS || areas.some((a) => typeof a !== 'string' || !a.trim()))
      errors.areas = `Choose up to ${MAX_SEARCH_AREAS} areas.`
  }
  return errors
}
