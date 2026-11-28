import { PHOTOS, SITE, type Listing, type PhotoKey, type Post } from '../data'
import { formatPrice } from './format'

/**
 * One page's search and social metadata. Built here (not in the Worker) so the
 * server-rendered head and the client-side head write exactly the same tags.
 */
export type SeoMeta = {
  /** Full document title. */
  title: string
  description: string
  /** Site-relative path of the canonical page. Omitted for soft 404s. */
  canonicalPath?: string
  /** Absolute image URL for social cards. */
  image?: string
  imageAlt?: string
  type?: 'website' | 'article'
  /** Keep private or not-found pages out of the index. */
  noindex?: boolean
  /** ISO date, emitted as article:published_time. */
  published?: string
  jsonLd?: Record<string, unknown>
}

const OFFICE_POSTCODE = SITE.office.join(' ').match(/\b[A-Z]{1,2}\d[\dA-Z]?\s\d[A-Z]{2}\b/)?.[0] ?? ''

/**
 * Every page the site serves, with the title and description search engines
 * get. `/saved`, `/compare` and `/styleguide` are marked noindex and left out of
 * the sitemap.
 */
export const STATIC_PAGES: Record<string, { title?: string; description: string; noindex?: boolean }> = {
  '/': {
    description: SITE.tagline,
  },
  '/homes': {
    title: 'Homes for sale',
    description:
      'Every home for sale with Mara Lindqvist in Kingsport: filter by price, bedrooms and area, compare up to three side by side, and book a viewing.',
  },
  '/sold': {
    title: 'Recently sold',
    description: 'Recently sold homes in Kingsport, with the asking price, the price achieved and the days it took.',
  },
  '/about': {
    title: 'About',
    description:
      'Mara Lindqvist has sold homes in one small harbour town since 2014 — one agent from the first valuation to the day the keys change hands.',
  },
  '/blog': {
    title: 'Journal',
    description: 'Notes on buying, selling and the Kingsport market from an independent estate agent.',
  },
  '/contact': {
    title: 'Contact',
    description: 'Call, email or visit the office at Ropewalk Yard, Harbourside, or send a message about a home.',
  },
  '/valuation': {
    title: 'Book a valuation',
    description:
      'Tell me about your home in four short steps and request a valuation, with an honest figure based on what has actually sold.',
  },
  '/saved': {
    title: 'Saved homes',
    description: 'The homes you have saved, kept in this browser.',
    noindex: true,
  },
  '/compare': {
    title: 'Compare homes',
    description: 'Up to three homes side by side, with the best figure in each row marked.',
    noindex: true,
  },
  '/styleguide': {
    title: 'Style guide',
    description: 'The design tokens and components this site is built from.',
    noindex: true,
  },
}

/** Site-relative path to an absolute URL on this origin. */
export function absoluteUrl(origin: string, path: string) {
  return `${origin.replace(/\/+$/, '')}${path.startsWith('/') ? path : `/${path}`}`
}

function photoUrl(origin: string, key: PhotoKey) {
  const { src } = PHOTOS[key]
  return /^https?:\/\//i.test(src) ? src : absoluteUrl(origin, src)
}

/**
 * Social cards are drawn by platforms that do not support SVG, so a page whose
 * own photo is an illustration falls back to a raster photo instead of linking
 * an image every preview would drop.
 */
function socialImage(origin: string, key: PhotoKey) {
  const chosen: PhotoKey = /\.svg(\?|#|$)/i.test(PHOTOS[key].src) ? 'hall' : key
  return { url: photoUrl(origin, chosen), alt: PHOTOS[chosen].alt }
}

/** Clip to roughly what a search result shows, without cutting mid-word. */
function truncate(text: string, max = 158) {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  return `${clean.slice(0, max - 1).replace(/\s+\S*$/, '')}…`
}

/** Metadata for a static page. Unknown paths are treated as the 404 page. */
export function pageSeo(pathname: string, fallbackTitle?: string): SeoMeta {
  const page = STATIC_PAGES[pathname]
  const title = page?.title ?? fallbackTitle
  return {
    title: title ? `${title} — ${SITE.name}` : `${SITE.name} — ${SITE.role}`,
    description: page?.description ?? SITE.tagline,
    canonicalPath: page ? pathname : undefined,
    type: 'website',
    noindex: page ? (page.noindex ?? false) : true,
  }
}

export function notFoundSeo(title: string): SeoMeta {
  return {
    title: `${title} — ${SITE.name}`,
    description: `${title}.`,
    type: 'website',
    noindex: true,
  }
}

function postalAddress(parts: { street?: string; locality: string; postcode: string }) {
  return {
    '@type': 'PostalAddress',
    streetAddress: parts.street,
    addressLocality: parts.locality,
    postalCode: parts.postcode,
    addressCountry: 'GB',
  }
}

/** schema.org RealEstateListing for one home, with the residence and its offer. */
export function listingJsonLd(listing: Listing, origin: string): Record<string, unknown> {
  const url = absoluteUrl(origin, `/homes/${listing.slug}`)
  const images = listing.photos.slice(0, 6).map((key) => photoUrl(origin, key))
  const residence = listing.type === 'Apartment' || listing.type === 'Penthouse' ? 'Apartment' : 'House'
  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    '@id': `${url}#listing`,
    url,
    name: `${listing.address}, ${listing.area} ${listing.postcode}`,
    description: listing.summary,
    datePosted: listing.listed,
    image: images,
    inLanguage: 'en-GB',
    isPartOf: {
      '@type': 'WebSite',
      '@id': `${absoluteUrl(origin, '/')}#website`,
      url: absoluteUrl(origin, '/'),
      name: SITE.name,
    },
    publisher: {
      '@type': 'RealEstateAgent',
      name: SITE.name,
      url: absoluteUrl(origin, '/'),
      telephone: SITE.phone,
      email: SITE.email,
      address: postalAddress({ street: SITE.office[0], locality: SITE.office[1], postcode: OFFICE_POSTCODE }),
    },
    mainEntity: {
      '@type': residence,
      name: `${listing.beds} bedroom ${listing.type.toLowerCase()}, ${listing.address}`,
      description: listing.description.join(' '),
      numberOfRooms: listing.beds,
      numberOfBathroomsTotal: listing.baths,
      floorSize: { '@type': 'QuantitativeValue', value: listing.sqft, unitCode: 'FTK' },
      address: postalAddress({ street: listing.address, locality: listing.area, postcode: listing.postcode }),
      image: images,
    },
    offers: {
      '@type': 'Offer',
      price: listing.price,
      priceCurrency: 'GBP',
      availability:
        listing.status === 'Under offer' ? 'https://schema.org/LimitedAvailability' : 'https://schema.org/InStock',
      url,
      validFrom: listing.listed,
      seller: { '@type': 'RealEstateAgent', name: SITE.name },
    },
  }
}

/** schema.org BlogPosting for a journal article. */
export function postJsonLd(post: Post, origin: string): Record<string, unknown> {
  const url = absoluteUrl(origin, `/blog/${post.slug}`)
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    url,
    headline: post.title,
    description: post.excerpt,
    image: [photoUrl(origin, post.photo)],
    datePublished: post.date,
    dateModified: post.date,
    articleSection: post.category,
    inLanguage: 'en-GB',
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    author: { '@type': 'Person', name: SITE.name, url: absoluteUrl(origin, '/about') },
    publisher: { '@type': 'RealEstateAgent', name: SITE.name, url: absoluteUrl(origin, '/') },
  }
}

export function listingSeo(listing: Listing, origin: string): SeoMeta {
  const typeLabel = listing.type.toLowerCase()
  const image = socialImage(origin, listing.photos[0])
  return {
    title: `${listing.address}, ${listing.postcode} — ${listing.beds} bed ${typeLabel} for sale`,
    description: truncate(
      `${formatPrice(listing.price)} guide price · ${listing.beds} bed, ${listing.baths} bath, ${listing.sqft} sq ft ${typeLabel} in ${listing.area}, ${listing.postcode}. ${listing.summary}`,
    ),
    canonicalPath: `/homes/${listing.slug}`,
    image: image.url,
    imageAlt: image.alt,
    type: 'website',
    jsonLd: listingJsonLd(listing, origin),
  }
}

export function postSeo(post: Post, origin: string): SeoMeta {
  const image = socialImage(origin, post.photo)
  return {
    title: `${post.title} — ${SITE.name}`,
    description: truncate(post.excerpt),
    canonicalPath: `/blog/${post.slug}`,
    image: image.url,
    imageAlt: image.alt,
    type: 'article',
    published: post.date,
    jsonLd: postJsonLd(post, origin),
  }
}
