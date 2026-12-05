'use client'

import { type FC, type ComponentProps, useState } from 'react'
import { tm, cva, type VariantProps } from '@/core/utils/tw-merge'

/**
 * // core/ui/avatar.tsx
 * Figma source: → Avatar;
 *
 * Renders a photo when `src` is given, otherwise centered initials on a
 * tinted disc.
 */
const Avatar: FC<Props> = ({ src, fallback, alt, size, radius, className, ...rest }) => {
  // Track which src failed (not a boolean) so a new src gets a fresh attempt.
  const [failedSrc, setFailedSrc] = useState<string>()
  const showImage = !!src && failedSrc !== src

  return (
    <div data-slot='avatar' className={tm(styles({ size, radius }), className)} {...rest}>
      {showImage ?
        <img data-slot='avatar-image' src={src} alt={alt ?? fallback} onError={() => setFailedSrc(src)} className='size-full object-cover' />
      : <div data-slot='avatar-fallback' role='img' aria-label={alt ?? fallback} className='bg-default text-default-foreground flex size-full items-center justify-center'>
          {fallback}
        </div>
      }
    </div>
  )
}
Avatar.displayName = 'Avatar'
export { Avatar }

// #region types
type Props = Omit<ComponentProps<'div'>, 'children'> &
  VariantProps<typeof styles> & {
    src?: string
    alt: string
    fallback: string
  }
// #endregion

// #region consts
const styles = cva(['relative select-none shrink-0 overflow-hidden', 'flex items-center justify-center leading-none'], {
  variants: {
    size: {
      sm: 'size-7  text-sm',
      md: 'size-8',
      lg: 'size-9',
    },
    radius: {
      none: 'rounded-none',
      rounded: 'rounded-full',
      squared: 'rounded-md',
    },
  },
  defaultVariants: {
    size: 'md',
    radius: 'none',
  },
})
// #endregion
