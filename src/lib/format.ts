const gbp = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 })

export const formatPrice = (n: number) => gbp.format(n)

/** £640k / £1.15m, for map pins and filter labels. */
export function formatPriceShort(n: number) {
  if (n >= 1_000_000) return `£${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 2).replace(/0$/, '')}m`
  return `£${Math.round(n / 1000)}k`
}

export const formatNumber = (n: number) => new Intl.NumberFormat('en-GB').format(n)

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }) {
  return new Intl.DateTimeFormat('en-GB', opts).format(new Date(iso + 'T12:00:00'))
}
