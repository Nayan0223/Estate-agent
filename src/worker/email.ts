import type { Env } from './env'

export type Mail = { to: string; subject: string; html: string; text: string }

export const emailConfigured = (env: Env | undefined) => Boolean(env?.EMAIL_API_KEY && env?.EMAIL_FROM)

/**
 * One HTTP POST to a transactional email API. The body is Resend-shaped
 * (`{ from, to[], subject, html, text }`), which is also what several other
 * providers accept; point `EMAIL_API_URL` somewhere else to use a different one.
 * Sending is best-effort: a failure is reported, never thrown at the visitor.
 */
export async function sendMail(env: Env, mail: Mail): Promise<boolean> {
  if (!env.EMAIL_API_KEY || !env.EMAIL_FROM) return false
  try {
    const res = await fetch(env.EMAIL_API_URL ?? 'https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${env.EMAIL_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: env.EMAIL_FROM,
        to: [mail.to],
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
      }),
    })
    if (!res.ok) {
      console.error('email send failed', res.status, (await res.text()).slice(0, 300))
      return false
    }
    return true
  } catch (error) {
    console.error('email send threw', error)
    return false
  }
}
