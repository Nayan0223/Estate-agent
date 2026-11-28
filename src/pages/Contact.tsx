import { Mail, MapPin, Phone } from 'lucide-react'

import { ArrowLink } from '../components/ArrowLink'
import { ContactForm } from '../components/ContactForm'
import { PageHeader } from '../components/PageHeader'
import { Reveal } from '../components/Reveal'
import { SITE } from '../data'
import { useDocumentTitle } from '../lib/useDocumentTitle'

function OfficeMap() {
  return (
    <svg viewBox="0 0 400 220" role="img" aria-label="Map of Ropewalk Yard, between Quay Street and the harbour" className="h-auto w-full rounded-[var(--radius-sm)]">
      <rect width="400" height="220" fill="#ebe4d9" />
      <path d="M0 165 C 90 150 160 190 260 170 S 380 150 400 158 L 400 220 L 0 220 Z" fill="#c9d6dc" />
      <path d="M0 175 C 90 160 160 200 260 180 S 380 160 400 168" fill="none" stroke="#b3c4cc" strokeWidth="2" />
      <g stroke="#fbf9f5" strokeWidth="12" strokeLinecap="round">
        <path d="M-10 70 L 410 92" />
        <path d="M150 -10 L 175 160" />
        <path d="M290 -10 L 300 155" />
      </g>
      <g fill="#e0d8cc">
        <rect x="30" y="100" width="100" height="45" />
        <rect x="195" y="105" width="80" height="40" />
        <rect x="320" y="110" width="70" height="35" />
        <rect x="30" y="10" width="100" height="45" />
        <rect x="195" y="15" width="80" height="45" />
        <rect x="320" y="15" width="70" height="55" />
      </g>
      <text x="40" y="66" fontSize="10" fill="#665f56" fontFamily="DM Sans, sans-serif" letterSpacing="1.5">QUAY STREET</text>
      <text x="300" y="200" fontSize="10" fill="#4f6370" fontFamily="DM Sans, sans-serif" letterSpacing="1.5">HARBOUR</text>
      <text x="182" y="137" fontSize="9" fill="#665f56" fontFamily="DM Sans, sans-serif" transform="rotate(-82 182 137)" letterSpacing="1.2">ROPEWALK</text>
      <circle cx="236" cy="96" r="18" fill="#1b1916" opacity="0.12" />
      <circle cx="236" cy="96" r="7" fill="#1b1916" />
      <circle cx="236" cy="96" r="2.5" fill="#f5f1eb" />
    </svg>
  )
}

export function Contact() {
  useDocumentTitle('Contact')
  return (
    <>
      <PageHeader eyebrow="Contact" title="Come and see me at Ropewalk Yard." lead="Ask about a home, book a viewing or a valuation, or just say hello. I reply to every message within one working day." />
      <div className="container-page grid gap-14 pb-24 lg:grid-cols-12">
        <Reveal className="lg:col-span-7">
          <h2 className="sr-only">Send a message</h2>
          <ContactForm />
        </Reveal>
        <Reveal delay={0.1} className="lg:col-span-5">
          <aside className="rounded-[var(--radius-md)] border border-line bg-surface p-6 md:p-8" aria-labelledby="office-title">
            <h2 id="office-title" className="font-display text-3xl">
              The office
            </h2>
            <OfficeMap />
            <ul className="mt-6 space-y-3 text-[15px]">
              <li className="flex gap-3">
                <MapPin className="mt-1 size-4 shrink-0 text-brass" strokeWidth={1.6} aria-hidden />
                <address className="not-italic">{SITE.office.join(', ')}</address>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-1 size-4 shrink-0 text-brass" strokeWidth={1.6} aria-hidden />
                <a href={SITE.phoneHref} className="link-underline inline-block py-2">
                  {SITE.phone}
                </a>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-1 size-4 shrink-0 text-brass" strokeWidth={1.6} aria-hidden />
                <a href={`mailto:${SITE.email}`} className="link-underline inline-block py-2 break-all">
                  {SITE.email}
                </a>
              </li>
            </ul>
            <h3 className="eyebrow mt-8 text-[11px] text-muted">Opening hours</h3>
            <table className="mt-3 w-full text-[15px]">
              <tbody>
                {SITE.hours.map(([day, time]) => (
                  <tr key={day} className="border-t border-line">
                    <th scope="row" className="py-2.5 text-left font-normal text-muted">
                      {day}
                    </th>
                    <td className="py-2.5 text-right">{time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ArrowLink to="/valuation" className="mt-8">
              Book a valuation
            </ArrowLink>
          </aside>
        </Reveal>
      </div>
    </>
  )
}
