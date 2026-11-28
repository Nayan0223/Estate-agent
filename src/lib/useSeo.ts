import { useEffect } from 'react'

import type { Listing, Post } from '../data'
import { listingSeo, notFoundSeo, postSeo, type SeoMeta } from './seo'

function upsertMeta(key: 'name' | 'property', name: string, content: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${key}="${name}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(key, name)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

function dropMeta(key: 'name' | 'property', name: string) {
  document.head.querySelector(`meta[${key}="${name}"]`)?.remove()
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.rel = 'canonical'
    document.head.appendChild(link)
  }
  link.href = href
}

/**
 * Write one page's metadata into <head>. The Worker already does this for the
 * first load; this keeps the head honest when the page changes client-side, so
 * a listing's tags never stick to the page the visitor moved on to.
 */
export function applySeo(meta: SeoMeta) {
  const origin = window.location.origin
  const url = `${origin}${meta.canonicalPath ?? window.location.pathname}`

  document.title = meta.title
  upsertMeta('name', 'description', meta.description)
  upsertMeta('name', 'robots', meta.noindex ? 'noindex, follow' : 'index, follow')
  if (meta.canonicalPath) upsertCanonical(url)
  else document.head.querySelector('link[rel="canonical"]')?.remove()

  upsertMeta('property', 'og:type', meta.type ?? 'website')
  upsertMeta('property', 'og:title', meta.title)
  upsertMeta('property', 'og:description', meta.description)
  upsertMeta('property', 'og:url', url)
  upsertMeta('name', 'twitter:card', meta.image ? 'summary_large_image' : 'summary')
  upsertMeta('name', 'twitter:title', meta.title)
  upsertMeta('name', 'twitter:description', meta.description)

  if (meta.image) {
    upsertMeta('property', 'og:image', meta.image)
    upsertMeta('name', 'twitter:image', meta.image)
    if (meta.imageAlt) upsertMeta('property', 'og:image:alt', meta.imageAlt)
  } else {
    dropMeta('property', 'og:image')
    dropMeta('property', 'og:image:alt')
    dropMeta('name', 'twitter:image')
  }

  if (meta.published) upsertMeta('property', 'article:published_time', meta.published)
  else dropMeta('property', 'article:published_time')

  document.head.querySelector('script[data-seo="jsonld"]')?.remove()
  if (meta.jsonLd) {
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.dataset.seo = 'jsonld'
    script.textContent = JSON.stringify(meta.jsonLd)
    document.head.appendChild(script)
  }
}

export function useListingSeo(listing?: Listing) {
  useEffect(() => {
    applySeo(listing ? listingSeo(listing, window.location.origin) : notFoundSeo('This home is no longer listed'))
  }, [listing])
}

export function useArticleSeo(post?: Post) {
  useEffect(() => {
    applySeo(post ? postSeo(post, window.location.origin) : notFoundSeo('Article not found'))
  }, [post])
}
