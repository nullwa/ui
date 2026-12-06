'use client'

import { type ComponentProps, type FC, type Ref, useCallback, useEffect, useId, useRef } from 'react'
import { tm, cva, type VariantProps } from '@/core/utils/tw-merge'

/**
 * // core/ui/checkbox.tsx
 * Figma source: → Checkbox;
 *
 * A checkbox is a binary control that can be either checked or unchecked.
 * It can also be disabled, which prevents the user from interacting with it.
 *
 * A real <input type='checkbox'> sits invisibly over the box, so clicks, the keyboard,
 * forms and screen readers all work natively; the box only draws its state.
 */
const Checkbox: FC<Props> = ({ label, description, indeterminate = false, state, size, radius, id, className, ref, ...rest }) => {
  const autoId = useId()
  const inputId = id ?? autoId
  const descriptionId = description ? `${inputId}-description` : undefined

  // `indeterminate` has no HTML attribute: it can only be set on the element
  const inner = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (inner.current) inner.current.indeterminate = indeterminate
  }, [indeterminate])
  const setRefs = useCallback(
    (node: HTMLInputElement | null) => {
      inner.current = node
      assignRef(ref, node)
    },
    [ref]
  )

  return (
    <label htmlFor={inputId} data-slot='checkbox' className={tm(root({ size }), className)}>
      {/* one line tall, so the box stays centred on the first line of the label */}
      <span className='flex h-lh shrink-0 items-center'>
        <span className={styles({ state, size, radius })}>
          <input ref={setRefs} id={inputId} type='checkbox' aria-describedby={descriptionId} className='peer absolute inset-0 m-0 size-full cursor-[inherit] appearance-none opacity-0' {...rest} />
          <Tick />
          <Dash />
        </span>
      </span>

      {(label || description) && (
        <span className='flex min-w-0 flex-col'>
          {label && <span className='font-medium text-foreground-primary first-letter:uppercase'>{label}</span>}
          {description && (
            <span id={descriptionId} className='text-foreground-muted'>
              {description}
            </span>
          )}
        </span>
      )}
    </label>
  )
}
Checkbox.displayName = 'Checkbox'
export { Checkbox }

// types
type Props = Omit<ComponentProps<'input'>, 'type' | 'size' | 'children'> &
  VariantProps<typeof styles> & {
    /** a muted line under the label, read out after it */
    description?: string
    /** a partly selected set: shows a dash and is announced as "mixed" */
    indeterminate?: boolean
  } & ({ label: string } | { 'label'?: undefined; 'aria-label': string }) // without a label it needs aria-label

// functions
const assignRef = <T,>(ref: Ref<T> | undefined, value: T | null) => {
  if (typeof ref === 'function') ref(value)
  else if (ref) ref.current = value
}

// pathLength={1} lets one dash length draw the whole stroke, whatever its real length
const Tick = () => (
  <svg viewBox='0 0 16 16' fill='none' aria-hidden='true' className='pointer-events-none absolute size-full'>
    <path
      d='M3.5 8.5 6.5 11.5 12.5 4.75'
      pathLength={1}
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      strokeLinejoin='round'
      // checked but not mixed: a mixed box shows the dash, never the tick
      className={tm(
        STROKE,
        'group-has-[:checked:not(:indeterminate)]/box:opacity-100 group-has-[:checked:not(:indeterminate)]/box:[stroke-dashoffset:0]',
        'motion-safe:group-has-[:checked:not(:indeterminate)]/box:[transition:stroke-dashoffset_220ms_cubic-bezier(0.65,0,0.35,1),opacity_0s]'
      )}
    />
  </svg>
)

const Dash = () => (
  <svg viewBox='0 0 16 16' fill='none' aria-hidden='true' className='pointer-events-none absolute size-full'>
    <path
      d='M4 8h8'
      pathLength={1}
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      className={tm(STROKE, 'group-has-indeterminate/box:opacity-100 group-has-indeterminate/box:[stroke-dashoffset:0] motion-safe:group-has-indeterminate/box:[transition:stroke-dashoffset_180ms_cubic-bezier(0.65,0,0.35,1),opacity_0s]')}
    />
  </svg>
)

// styles
/**
 * The tick draws itself from the short leg to the long one (220ms), the dash from left to right (180ms);
 * unchecking wipes the stroke back (120ms), then hides it so the round cap leaves no dot.
 * With reduced motion both appear and disappear at once.
 */
const STROKE = 'opacity-0 [stroke-dasharray:1] [stroke-dashoffset:1] motion-safe:[transition:stroke-dashoffset_120ms_ease-in,opacity_0s_linear_120ms]'

const root = cva(['group/checkbox inline-flex w-fit items-start gap-2 cursor-pointer select-none', 'has-disabled:cursor-not-allowed has-disabled:opacity-60'], {
  variants: {
    size: {
      sm: 'text-sm',
      md: 'text-base',
      lg: 'text-base gap-2.5',
    },
  },
  defaultVariants: { size: 'md' },
})

const styles = cva(
  [
    'group/box relative flex shrink-0 items-center justify-center',
    'border border-separator-tertiary bg-surface shadow-xs',
    // 150ms in on hover, 120ms out
    'transition-[background-color,border-color,box-shadow] duration-120 group-hover/checkbox:duration-150',
    // unchecked only: a checked box keeps the border of its fill
    'group-hover/checkbox:[&:not(:has(:checked,:indeterminate))]:border-foreground-muted',
    // focus: a 2px ring 2px off the box, drawn at once
    'has-focus-visible:outline-2 has-focus-visible:outline-solid has-focus-visible:outline-offset-2 has-focus-visible:outline-foreground-primary',
    // an invalid field shows the error border while unchecked
    '[&:has([aria-invalid=true]):not(:has(:checked,:indeterminate))]:border-error',
    // checked or mixed: filled like a solid button
    'has-checked:shadow-skeuomorphic has-indeterminate:shadow-skeuomorphic',
  ],
  {
    variants: {
      state: { default: null, brand: null, error: null, success: null, warning: null, info: null },
      size: {
        sm: 'size-3.5',
        md: 'size-4',
        lg: 'size-5',
      },
      radius: {
        none: 'rounded-none',
        sm: 'rounded-xs',
        md: 'rounded-sm',
        lg: 'rounded-md',
      },
    },
    compoundVariants: [
      // ─── state: default (dark in light mode, light in dark mode) ──────────────
      {
        state: 'default',
        class: [
          'has-checked:bg-eclipse has-checked:border-eclipse has-checked:text-snow dark:has-checked:bg-snow dark:has-checked:border-snow dark:has-checked:text-eclipse',
          'has-indeterminate:bg-eclipse has-indeterminate:border-eclipse has-indeterminate:text-snow dark:has-indeterminate:bg-snow dark:has-indeterminate:border-snow dark:has-indeterminate:text-eclipse',
          'group-hover/checkbox:has-checked:bg-eclipse/90 dark:group-hover/checkbox:has-checked:bg-snow/90 group-hover/checkbox:has-indeterminate:bg-eclipse/90 dark:group-hover/checkbox:has-indeterminate:bg-snow/90',
        ],
      },
      // ─── state: brand ─────────────────────────────────────────────────────────
      {
        state: 'brand',
        class: [
          'has-checked:bg-brand has-checked:border-brand has-checked:text-brand-foreground',
          'has-indeterminate:bg-brand has-indeterminate:border-brand has-indeterminate:text-brand-foreground',
          'group-hover/checkbox:has-checked:bg-brand-hover group-hover/checkbox:has-indeterminate:bg-brand-hover',
        ],
      },
      // ─── state: error ─────────────────────────────────────────────────────────
      {
        state: 'error',
        class: [
          'has-checked:bg-error has-checked:border-error has-checked:text-error-foreground',
          'has-indeterminate:bg-error has-indeterminate:border-error has-indeterminate:text-error-foreground',
          'group-hover/checkbox:has-checked:bg-error-hover group-hover/checkbox:has-indeterminate:bg-error-hover',
        ],
      },
      // ─── state: success ───────────────────────────────────────────────────────
      {
        state: 'success',
        class: [
          'has-checked:bg-success has-checked:border-success has-checked:text-success-foreground',
          'has-indeterminate:bg-success has-indeterminate:border-success has-indeterminate:text-success-foreground',
          'group-hover/checkbox:has-checked:bg-success-hover group-hover/checkbox:has-indeterminate:bg-success-hover',
        ],
      },
      // ─── state: warning ───────────────────────────────────────────────────────
      {
        state: 'warning',
        class: [
          'has-checked:bg-warning has-checked:border-warning has-checked:text-warning-foreground',
          'has-indeterminate:bg-warning has-indeterminate:border-warning has-indeterminate:text-warning-foreground',
          'group-hover/checkbox:has-checked:bg-warning-hover group-hover/checkbox:has-indeterminate:bg-warning-hover',
        ],
      },
      // ─── state: info ──────────────────────────────────────────────────────────
      {
        state: 'info',
        class: [
          'has-checked:bg-info has-checked:border-info has-checked:text-info-foreground',
          'has-indeterminate:bg-info has-indeterminate:border-info has-indeterminate:text-info-foreground',
          'group-hover/checkbox:has-checked:bg-info-hover group-hover/checkbox:has-indeterminate:bg-info-hover',
        ],
      },
    ],
    defaultVariants: {
      state: 'default',
      size: 'md',
      radius: 'none',
    },
  }
)
