import { Link } from 'react-router'

import type { Post } from '../data'
import { cx } from '../lib/cx'
import { formatDate } from '../lib/format'
import { Photo } from './Photo'

/** Journal teaser: photo, category, serif title, excerpt and date. */
export function PostCard({ post, large = false, className }: { post: Post; large?: boolean; className?: string }) {
  return (
    <article className={cx('group', large && 'grid gap-8 md:grid-cols-12 md:items-end', className)}>
      <Link to={`/blog/${post.slug}`} tabIndex={-1} aria-hidden className={cx('block overflow-hidden rounded-[var(--radius-sm)]', large && 'md:col-span-7')}>
        <Photo photo={post.photo} ratio={large ? '16/9' : '4/3'} zoom alt="" />
      </Link>
      <div className={cx(large ? 'md:col-span-5 md:pb-2' : 'mt-5')}>
        <p className="eyebrow text-[11px] text-brass">{post.category}</p>
        <h3 className={cx('mt-2 font-display text-balance', large ? 'text-4xl md:text-5xl' : 'text-[1.75rem] leading-tight')}>
          <Link to={`/blog/${post.slug}`} className="link-underline inline-block py-1">
            {post.title}
          </Link>
        </h3>
        <p className={cx('mt-3 text-pretty text-muted', large ? 'text-[17px]' : 'text-[15px]')}>{post.excerpt}</p>
        <p className="mt-4 text-[13px] text-muted">
          <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.minutes} min read
        </p>
      </div>
    </article>
  )
}
