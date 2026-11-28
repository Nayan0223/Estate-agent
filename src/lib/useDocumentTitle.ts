import { useEffect } from 'react'
import { useLocation } from 'react-router'

import { pageSeo } from './seo'
import { applySeo } from './useSeo'

/** Title plus the rest of the page's head metadata, for the static pages. */
export function useDocumentTitle(title?: string) {
  const { pathname } = useLocation()
  useEffect(() => {
    applySeo(pageSeo(pathname, title))
  }, [pathname, title])
}
