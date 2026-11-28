import type { ImgHTMLAttributes } from 'react'

import { PHOTOS, type PhotoKey } from '../data'
import { cx } from '../lib/cx'

/** A photo from PHOTOS in a fixed-ratio frame. `zoom` scales it on parent hover (add `group`). */
export function Photo({
  photo,
  ratio = '4/3',
  zoom = false,
  className,
  imgClassName,
  alt,
  ...rest
}: { photo: PhotoKey; ratio?: string; zoom?: boolean; imgClassName?: string } & Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'>) {
  const p = PHOTOS[photo]
  return (
    <div className={cx('relative overflow-hidden bg-sand', className)} style={{ aspectRatio: ratio }}>
      <img
        src={p.src}
        alt={alt ?? p.alt}
        loading="lazy"
        decoding="async"
        className={cx(
          'absolute inset-0 size-full object-cover',
          zoom && 'transition-transform duration-[900ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.045] group-focus-visible:scale-[1.045]',
          imgClassName,
        )}
        {...rest}
      />
    </div>
  )
}
