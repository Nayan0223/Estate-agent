import { ArrowLeft, ArrowRight, NotebookPen } from 'lucide-react'
import { motion, useScroll, useSpring } from 'motion/react'
import { Link, useParams } from 'react-router'

import { ArrowLink } from '../components/ArrowLink'
import { ButtonLink } from '../components/Button'
import { EmptyState } from '../components/EmptyState'
import { Photo } from '../components/Photo'
import { PostCard } from '../components/PostCard'
import { BIO, POSTS, SITE, type Block } from '../data'
import { formatDate } from '../lib/format'
import { useDocumentTitle } from '../lib/useDocumentTitle'

function Body({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-6 text-[18px] leading-[1.75] text-ink-2">
      {blocks.map((b, i) => {
        if (b.type === 'list')
          return (
            <ul key={i} className="space-y-2 pl-0">
              {b.items.map((it) => (
                <li key={it} className="relative pl-6 before:absolute before:top-[0.8em] before:left-0 before:h-px before:w-3 before:bg-brass">
                  {it}
                </li>
              ))}
            </ul>
          )
        if (b.type === 'h2')
          return (
            <h2 key={i} className="pt-6 font-display text-4xl text-ink">
              {b.text}
            </h2>
          )
        if (b.type === 'quote')
          return (
            <blockquote key={i} className="my-10 border-l-2 border-brass pl-6 font-serif text-[2rem] leading-snug text-ink italic md:-ml-8 md:pl-8">
              {b.text}
            </blockquote>
          )
        return <p key={i}>{b.text}</p>
      })}
    </div>
  )
}

function ReadingProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 })
  return <motion.div aria-hidden className="fixed inset-x-0 top-0 z-[55] h-0.5 origin-left bg-brass" style={{ scaleX }} />
}

export function Article() {
  const { slug } = useParams()
  const sorted = [...POSTS].sort((a, b) => b.date.localeCompare(a.date))
  const index = sorted.findIndex((p) => p.slug === slug)
  const post = sorted[index]
  useDocumentTitle(post ? post.title : 'Article not found')

  if (!post) {
    return (
      <div className="container-page pt-36 pb-24">
        <EmptyState
          icon={NotebookPen}
          title="Article not found"
          body="That article may have moved or been retired."
          action={
            <ButtonLink to="/blog" variant="outline">
              Back to the journal
            </ButtonLink>
          }
        />
      </div>
    )
  }

  const newer = sorted[index - 1]
  const older = sorted[index + 1]
  const more = sorted.filter((p) => p.slug !== post.slug).slice(0, 2)

  return (
    <article>
      <ReadingProgress />
      <header className="container-page pt-32 md:pt-40">
        <div className="mx-auto max-w-3xl text-center">
          <Link to={`/blog?category=${post.category.toLowerCase()}`} className="eyebrow link-underline inline-flex min-h-10 items-center text-brass">
            {post.category}
          </Link>
          <h1 className="mt-5 font-display text-[2.75rem] text-balance sm:text-6xl md:text-[4.25rem]">{post.title}</h1>
          <p className="mt-5 text-[15px] text-muted">
            By {SITE.name} · <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.minutes} min read
          </p>
        </div>
        <motion.div className="mt-12 overflow-hidden rounded-[var(--radius-sm)]" initial={{ opacity: 0, scale: 1.02 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}>
          <Photo photo={post.photo} ratio="16/9" loading="eager" />
        </motion.div>
      </header>

      <div className="container-page py-16 md:py-20">
        <div className="mx-auto max-w-2xl">
          <p className="mb-8 font-serif text-[1.65rem] leading-snug text-pretty">{post.excerpt}</p>
          <Body blocks={post.body} />

          <aside className="mt-16 flex items-center gap-5 border-y border-line py-8" aria-label="About the author">
            <Photo photo="portrait" ratio="1/1" className="size-20 shrink-0 rounded-full" />
            <div>
              <p className="font-display text-2xl">{SITE.name}</p>
              <p className="mt-1 text-[15px] text-muted">{BIO.paragraphs[0].split('.')[0]}.</p>
              <ArrowLink to="/about" rule={false} className="mt-1 text-sm">
                More about Mara
              </ArrowLink>
            </div>
          </aside>

          <nav aria-label="More articles" className="mt-10 grid grid-cols-2 gap-6">
            {older ? (
              <Link to={`/blog/${older.slug}`} className="group flex flex-col gap-1">
                <span className="inline-flex items-center gap-1.5 text-[13px] text-muted">
                  <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-1" aria-hidden /> Previous
                </span>
                <span className="font-display text-xl leading-tight">{older.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {newer && (
              <Link to={`/blog/${newer.slug}`} className="group flex flex-col items-end gap-1 text-right">
                <span className="inline-flex items-center gap-1.5 text-[13px] text-muted">
                  Next <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" aria-hidden />
                </span>
                <span className="font-display text-xl leading-tight">{newer.title}</span>
              </Link>
            )}
          </nav>
        </div>
      </div>

      <section className="border-t border-line bg-surface py-16 md:py-20" aria-labelledby="more-title">
        <div className="container-page">
          <div className="mb-10 flex items-end justify-between gap-4">
            <h2 id="more-title" className="font-display text-4xl md:text-5xl">
              More from the journal
            </h2>
            <ArrowLink to="/blog" className="hidden sm:inline-flex">
              All articles
            </ArrowLink>
          </div>
          <div className="grid gap-10 sm:grid-cols-2">
            {more.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </div>
      </section>
    </article>
  )
}
