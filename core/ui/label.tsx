'use client'

import { type ComponentProps, type FC, type ReactNode } from 'react'
import { tm, cva, type VariantProps } from '@/core/utils/tw-merge'

/**
 * // core/ui/label.tsx
 * Figma source: → Label;
 *
 * The name of a field, drawn as Input, Select and Textarea draw theirs: for a field of your own, or a group of them.
 * It is a real <label>, so clicking it focuses the field `htmlFor` points at; `as='legend'` names a <fieldset> instead.
 *
 * `required` adds a red asterisk and `optional` a muted "(optional)": mark one or the other in a form, not both.
 * The asterisk is hidden from screen readers, which hear the field's own `required`.
 * `suffix` sits at the end of the row, outside the label, for a link such as "Forgot password?" or a hint icon.
 */
const Label: FC<Props> = ({ as = 'label', required = false, optional = false, suffix, size, disabled = false, className, children, ...rest }) => {
  // one type for the three tags: they take the same props here
  const Tag = as as 'label'
  const text = (
    <Tag data-slot='label' data-disabled={disabled || undefined} className={tm(styles({ size }), !suffix && className)} {...rest}>
      {children}
      {required && (
        <span aria-hidden='true' className='ms-0.5 text-error-alt-foreground'>
          *
        </span>
      )}
      {optional && !required && <span className='ms-1 font-normal text-foreground-muted'>{typeof optional === 'string' ? optional : '(optional)'}</span>}
    </Tag>
  )

  if (!suffix) return text

  // the row: the label at the start, the suffix at the end, on the label's line
  return (
    <div data-slot='label-row' className={tm('flex w-full items-baseline justify-between gap-2', className)}>
      {text}
      <span className={tm('shrink-0', size === 'sm' ? 'text-xs' : 'text-sm')}>{suffix}</span>
    </div>
  )
}
Label.displayName = 'Label'

export { Label }

// types
type Props = Omit<ComponentProps<'label'>, 'prefix'> &
  VariantProps<typeof styles> & {
    /** a <label> for one field (the default), a <legend> to name a fieldset, or a <span> for a name read through aria-labelledby */
    as?: 'label' | 'legend' | 'span'
    /** adds a red asterisk; put `required` on the field too, so screen readers hear it */
    required?: boolean
    /** adds a muted "(optional)", or the text you give, such as "(if any)" */
    optional?: boolean | string
    /** at the end of the row, outside the label: a link or a hint icon */
    suffix?: ReactNode
    /** dims the label, to match a disabled field */
    disabled?: boolean
    children?: ReactNode
  }

// styles
// as wide as its text, so clicking the empty space beside it doesn't focus the field
const styles = cva('w-fit font-medium text-foreground-primary first-letter:uppercase data-disabled:opacity-60 [legend&]:mb-1.5', {
  variants: {
    size: {
      sm: 'text-sm',
      md: 'text-base',
      lg: 'text-base',
    },
  },
  defaultVariants: { size: 'md' },
})
