import { LISTINGS, POSTS, SITE } from '../data'
import { absoluteUrl, STATIC_PAGES, type SeoMeta } from '../lib/seo'

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Keep a `</script>` inside page copy from closing the JSON-LD block. */
const serializeJsonLd = (value: unknown) =>
  JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')

/** The tags written into <head> for one page, ready to inject. */
export function headTags(meta: SeoMeta, origin: string): string {
  const url = absoluteUrl(origin, meta.canonicalPath ?? '/')
  return [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}">`,
    meta.canonicalPath ? `<link rel="canonical" href="${escapeHtml(url)}">` : '',
    `<meta name="robots" content="${meta.noindex ? 'noindex, follow' : 'index, follow'}">`,
    `<meta property="og:type" content="${meta.type ?? 'website'}">`,
    `<meta property="og:site_name" content="${escapeHtml(SITE.name)}">`,
    `<meta property="og:locale" content="en_GB">`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}">`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}">`,
    `<meta property="og:url" content="${escapeHtml(url)}">`,
    meta.image ? `<meta property="og:image" content="${escapeHtml(meta.image)}">` : '',
    meta.image && meta.imageAlt ? `<meta property="og:image:alt" content="${escapeHtml(meta.imageAlt)}">` : '',
    `<meta name="twitter:card" content="${meta.image ? 'summary_large_image' : 'summary'}">`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}">`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}">`,
    meta.image ? `<meta name="twitter:image" content="${escapeHtml(meta.image)}">` : '',
    meta.published ? `<meta property="article:published_time" content="${escapeHtml(meta.published)}">` : '',
    meta.jsonLd ? `<script type="application/ld+json" data-seo="jsonld">${serializeJsonLd(meta.jsonLd)}</script>` : '',
  ]
    .filter(Boolean)
    .join('\n    ')
}

/**
 * Swap the shell's default title/description for one page's tags. Anything that
 * could compete with them (the template's own description, a stale canonical or
 * OG tag from a prerender) is removed first so there are no duplicates.
 */
export function injectHead(html: string, tags: string): string {
  const stripped = html
    .replace(/<title>[\s\S]*?<\/title>\s*/i, '')
    .replace(/<meta\s+name="description"[^>]*>\s*/gi, '')
    .replace(/<meta\s+name="robots"[^>]*>\s*/gi, '')
    .replace(/<link\s+rel="canonical"[^>]*>\s*/gi, '')
    .replace(/<meta\s+property="(?:og|article):[^"]*"[^>]*>\s*/gi, '')
    .replace(/<meta\s+name="twitter:[^"]*"[^>]*>\s*/gi, '')
    .replace(/<script\s+type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>\s*/gi, '')
  return stripped.replace(/<\/head>/i, `    ${tags}\n  </head>`)
}

/** Every indexable page: static pages, then homes, then journal articles. */
export function sitemapXml(origin: string): string {
  const urls: { loc: string; lastmod?: string }[] = [
    ...Object.entries(STATIC_PAGES)
      .filter(([, page]) => !page.noindex)
      .map(([path]) => ({ loc: absoluteUrl(origin, path) })),
    ...LISTINGS.map((listing) => ({ loc: absoluteUrl(origin, `/homes/${listing.slug}`), lastmod: listing.listed })),
    ...POSTS.map((post) => ({ loc: absoluteUrl(origin, `/blog/${post.slug}`), lastmod: post.date })),
  ]
  const entries = urls
    .map(({ loc, lastmod }) => `  <url>\n    <loc>${escapeHtml(loc)}</loc>${lastmod ? `\n    <lastmod>${escapeHtml(lastmod)}</lastmod>` : ''}\n  </url>`)
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`
}

export function robotsTxt(origin: string): string {
  const disallow = ['/api/', ...Object.entries(STATIC_PAGES).filter(([, page]) => page.noindex).map(([path]) => path)]
  return [
    'User-agent: *',
    'Allow: /',
    ...disallow.map((path) => `Disallow: ${path}`),
    '',
    `Sitemap: ${absoluteUrl(origin, '/sitemap.xml')}`,
    '',
  ].join('\n')
}
