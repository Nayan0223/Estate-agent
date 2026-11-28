/** Bindings and secrets the Worker can see. */
export type Env = {
  ASSETS: Fetcher
  /** D1 database for saved searches (and enquiries, when those are stored). */
  DB?: D1Database
  /** Transactional email: API key, verified sender, and an optional endpoint. */
  EMAIL_API_KEY?: string
  EMAIL_FROM?: string
  EMAIL_API_URL?: string
  /** Bearer token for POST /api/alerts/run. */
  ALERTS_TOKEN?: string
  /** Public origin used in email links when the run comes from a cron trigger. */
  PUBLIC_ORIGIN?: string
}
