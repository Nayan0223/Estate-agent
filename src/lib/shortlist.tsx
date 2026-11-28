import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

// Saved homes and the compare list, kept in localStorage so they survive a
// reload. Compare holds at most COMPARE_LIMIT homes.
export const COMPARE_LIMIT = 3
const SAVED_KEY = 'ml.saved.v1'
const COMPARE_KEY = 'ml.compare.v1'

function read(key: string): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []
  } catch {
    return []
  }
}
function write(key: string, value: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage blocked: keep state in memory only */
  }
}

type Shortlist = {
  saved: string[]
  compare: string[]
  isSaved: (slug: string) => boolean
  toggleSaved: (slug: string) => boolean
  clearSaved: () => void
  inCompare: (slug: string) => boolean
  /** Returns false when the compare list is already full. */
  toggleCompare: (slug: string) => boolean
  removeCompare: (slug: string) => void
  clearCompare: () => void
}

const ShortlistContext = createContext<Shortlist | null>(null)

export function ShortlistProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<string[]>(() => read(SAVED_KEY))
  const [compare, setCompare] = useState<string[]>(() => read(COMPARE_KEY))

  useEffect(() => write(SAVED_KEY, saved), [saved])
  useEffect(() => write(COMPARE_KEY, compare), [compare])

  // Keep tabs in sync.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === SAVED_KEY) setSaved(read(SAVED_KEY))
      if (e.key === COMPARE_KEY) setCompare(read(COMPARE_KEY))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const toggleSaved = useCallback(
    (slug: string) => {
      const next = !saved.includes(slug)
      setSaved((s) => (s.includes(slug) ? s.filter((x) => x !== slug) : [...s, slug]))
      return next
    },
    [saved],
  )

  const toggleCompare = useCallback(
    (slug: string) => {
      if (compare.includes(slug)) {
        setCompare((c) => c.filter((x) => x !== slug))
        return true
      }
      if (compare.length >= COMPARE_LIMIT) return false
      setCompare((c) => [...c, slug])
      return true
    },
    [compare],
  )

  const value = useMemo<Shortlist>(
    () => ({
      saved,
      compare,
      isSaved: (slug) => saved.includes(slug),
      toggleSaved,
      clearSaved: () => setSaved([]),
      inCompare: (slug) => compare.includes(slug),
      toggleCompare,
      removeCompare: (slug) => setCompare((c) => c.filter((x) => x !== slug)),
      clearCompare: () => setCompare([]),
    }),
    [saved, compare, toggleSaved, toggleCompare],
  )

  return <ShortlistContext.Provider value={value}>{children}</ShortlistContext.Provider>
}

export function useShortlist() {
  const ctx = useContext(ShortlistContext)
  if (!ctx) throw new Error('useShortlist must be used inside <ShortlistProvider>')
  return ctx
}
