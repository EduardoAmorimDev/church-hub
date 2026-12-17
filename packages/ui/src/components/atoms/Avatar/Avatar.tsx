'use client'

import Image, { ImageProps } from 'next/image'
import { cloneElement, ComponentProps, ReactElement, useState } from 'react'
import { IconProps } from '../Icon'
import { twMerge } from '@church/ui/lib/tailwind-merge'
import { tv, VariantProps } from '@church/ui/lib/tailwind-variants'
import { SKELETON_PULSE } from '@church/ui/utils'

// why: Figma Avatar (47:342) outlines the circle with an inset 1px
// `border/default`; `inset-ring` paints it without taking space. The badge
// overhangs the circle by 2px, so the root does not clip and the photo
// rounds itself.
export const avatar = tv({
  slots: {
    root: [
      'relative inline-flex shrink-0 items-center justify-center',
      'bg-subtle text-neutral-50 inset-ring inset-ring-border-default'
    ],
    photo: 'size-full object-cover',
    badge: [
      'absolute -right-0.5 -bottom-0.5 inline-flex items-center justify-center',
      'rounded-full bg-attention-subtle text-attention'
    ]
  },
  variants: {
    size: {
      xSmall: {
        root: 'size-6 text-size-25 font-medium',
        badge: 'size-4'
      },
      small: {
        root: 'size-8 text-size-25 font-medium',
        badge: 'size-4'
      },
      medium: {
        root: 'size-12 text-size-100 font-medium',
        badge: 'size-5'
      },
      large: {
        root: 'size-14 text-size-200 font-semibold',
        badge: 'size-5'
      },
      // why: the Upload avatar (14171:208) is 64px with h3 initials; its
      // badge repeats `large`, which the Figma does not draw at 64.
      largePlus: {
        root: 'size-16 text-size-200 font-semibold',
        badge: 'size-5'
      },
      xLarge: {
        root: 'size-20 text-size-400 font-semibold',
        badge: 'size-6'
      }
    },
    // why: a person is a circle; a group (a GC) is a square, photo included.
    shape: {
      circle: { root: 'rounded-full', photo: 'rounded-full' },
      square: { root: 'rounded-10', photo: 'rounded-10' }
    },
    loading: {
      true: { root: [SKELETON_PULSE, 'bg-hover'] }
    }
  },
  defaultVariants: {
    shape: 'circle',
    size: 'xSmall'
  }
})

// invariant: Figma badge glyphs are 12/14/14/16px for 24-32/48/56/80px
// avatars; 14 has no named `Icon` size, so xSmall is overridden.
const BADGE_ICON = {
  xSmall: { size: 'xSmall', className: '' },
  small: { size: 'xSmall', className: '' },
  medium: { size: 'xSmall', className: 'text-icon-14!' },
  large: { size: 'xSmall', className: 'text-icon-14!' },
  largePlus: { size: 'xSmall', className: 'text-icon-14!' },
  xLarge: { size: 'small', className: '' }
} as const

type AvatarImageProps = Pick<
  ImageProps,
  | 'blurDataURL'
  | 'loader'
  | 'placeholder'
  | 'priority'
  | 'quality'
  | 'sizes'
  | 'src'
  | 'unoptimized'
>

export type AvatarProps = Omit<
  ComponentProps<'div'>,
  'children' | keyof AvatarImageProps
> &
  AvatarImageProps &
  VariantProps<typeof avatar> & {
    /** invariant: the person's name, used as accessible name and initials. */
    alt: string
    /** why: when something beside it already names the person, the avatar
     * leaves the accessibility tree; initials and photo stay visible. */
    decorative?: boolean
    /** invariant: decorative (`aria-hidden`); the name beside the avatar
     * carries the meaning (user decision, 19/11/2026). */
    badge?: ReactElement<IconProps>
    loading?: boolean
    /** why: the Upload passes ready initials ("PE"); `alt` then only names
     * the avatar instead of being split into initials. */
    initials?: string
  }

const getInitials = (name: string) => {
  const words = name.split(' ').filter(word => word.length > 0)
  const first = words.at(0)
  const last = words.length > 1 ? words.at(-1) : undefined
  return [first, last].map(word => word?.charAt(0).toUpperCase() ?? '').join('')
}

export const Avatar = ({
  alt,
  badge,
  blurDataURL,
  className,
  decorative = false,
  initials,
  loader,
  loading = false,
  placeholder,
  priority,
  quality,
  shape,
  size,
  sizes,
  src,
  unoptimized,
  ...props
}: AvatarProps) => {
  const [failedSrc, setFailedSrc] = useState<AvatarImageProps['src']>()
  const slots = avatar({ loading, shape, size })
  const badgeIcon = BADGE_ICON[size ?? 'xSmall']
  const showPhoto = Boolean(src) && failedSrc !== src

  return (
    <div
      {...props}
      {...(decorative
        ? { 'aria-hidden': true }
        : { 'aria-label': alt, role: 'img' })}
      aria-busy={loading || undefined}
      className={slots.root({ className })}
    >
      {loading ? null : showPhoto ? (
        <Image
          alt=""
          blurDataURL={blurDataURL}
          className={slots.photo()}
          height={80}
          loader={loader}
          onError={() => setFailedSrc(src)}
          placeholder={placeholder}
          priority={priority}
          quality={quality}
          sizes={sizes}
          src={src}
          unoptimized={unoptimized}
          width={80}
        />
      ) : (
        <span aria-hidden="true">{initials ?? getInitials(alt)}</span>
      )}
      {badge && !loading && (
        <span aria-hidden="true" className={slots.badge()}>
          {cloneElement(badge, {
            className: twMerge(
              'text-current',
              badgeIcon.className,
              badge.props.className
            ),
            size: badgeIcon.size
          })}
        </span>
      )}
    </div>
  )
}
