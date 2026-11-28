import { NotebookPen } from 'lucide-react'
import { useSearchParams } from 'react-router'

import { ButtonLink } from '../components/Button'
import { Chip } from '../components/Chip'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { PostCard } from '../components/PostCard'
import { Reveal } from '../components/Reveal'
import { POSTS, type Post } from '../data'
import { useDocumentTitle } from '../lib/useDocumentTitle'

const CATEGORIES: Post['category'][] = ['Selling', 'Buying', 'Market', 'Town']

export function Blog() {
  useDocumentTitle('Journal')
  const [params, setParams] = useSearchParams()
  const raw = params.get('category')
  const category = CATEGORIES.find((c) => c.toLowerCase() === raw?.toLowerCase()) ?? null
  const posts = [...POSTS].sort((a, b) => b.date.localeCompare(a.date)).filter((p) => !category || p.category === category)
  const [first, ...rest] = posts

  const pick = (c: Post['category'] | null) => setParams(c ? { category: c.toLowerCase() } : {}, { replace: true, preventScrollReset: true })

  return (
    <>
      <PageHeader eyebrow="Journal" title="Notes on buying, selling and living here." lead="Practical guides, an honest read of the local market, and the places I send people when they first move to town." />
      <section className="container-page pb-24" aria-label="Articles">
        <div className="mb-12 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          <Chip selected={!category} onClick={() => pick(null)}>
            All
          </Chip>
          {CATEGORIES.map((c) => (
            <Chip key={c} selected={category === c} onClick={() => pick(c)}>
              {c}
            </Chip>
          ))}
        </div>
        {first ? (
          <>
            <Reveal key={first.slug}>
              <PostCard post={first} large />
            </Reveal>
            {rest.length > 0 && (
              <div className="mt-16 grid gap-x-8 gap-y-14 border-t border-line pt-14 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((p, i) => (
                  <Reveal key={p.slug} delay={i * 0.06}>
                    <PostCard post={p} />
                  </Reveal>
                ))}
              </div>
            )}
          </>
        ) : (
          <EmptyState
            icon={NotebookPen}
            title="Nothing here yet"
            body="There are no articles in this category yet. Try another, or read everything."
            action={
              <ButtonLink to="/blog" variant="outline">
                Show all articles
              </ButtonLink>
            }
          />
        )}
      </section>
    </>
  )
}
