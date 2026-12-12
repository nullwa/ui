'use client'

import { type ChangeEvent, type ComponentProps, type FC, type FormEvent, type Ref, useCallback, useEffect, useId, useRef, useState } from 'react'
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
const Checkbox: FC<Props> = ({ label, description, error, validate, required, onChange, onInvalid, indeterminate = false, variant, placement, state, size, radius, id, className, ref, ...rest }) => {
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

  // ─── validation: the browser's `required`, plus `validate`; the message shows after a change or a submit ───
  const [message, setMessage] = useState<string>()
  const touched = useRef(false)
  const check = (el: HTMLInputElement) => {
    if (validate) el.setCustomValidity(validate(el.checked) ?? '')
    return el.validity.valid ? undefined : el.validationMessage
  }
  // keeps the custom check current for a value set from outside
  useEffect(() => {
    if (inner.current) check(inner.current)
  })
  // a form reset clears the message
  useEffect(() => {
    const form = inner.current?.form
    if (!form) return
    const reset = () => {
      touched.current = false
      setMessage(undefined)
    }
    form.addEventListener('reset', reset)
    return () => form.removeEventListener('reset', reset)
  }, [])
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    touched.current = true
    setMessage(check(e.currentTarget))
    onChange?.(e)
  }
  const handleInvalid = (e: FormEvent<HTMLInputElement>) => {
    const el = e.currentTarget
    // our message instead of the browser's bubble, and focus on the first field to fix
    e.preventDefault()
    touched.current = true
    setMessage(el.validationMessage)
    if (el.form?.querySelector(':invalid') === el) el.focus()
    onInvalid?.(e)
  }
  const shown = error ?? message
  const labelId = label ? `${inputId}-label` : undefined
  const messageId = `${inputId}-message`
  const describedBy = [shown ? messageId : descriptionId, rest['aria-describedby']].filter(Boolean).join(' ') || undefined

  return (
    <label htmlFor={inputId} data-slot='checkbox' className={tm(root({ variant, placement, state, size, radius }), className)}>
      {/* one line tall, so the box stays centred on the first line of the label */}
      <span className='flex h-lh shrink-0 items-center'>
        {/* a card draws the focus ring around itself, so the box doesn't draw a second one */}
        <span className={tm(styles({ state, size, radius }), variant !== 'card' && BOX_FOCUS)}>
          <input
            ref={setRefs}
            id={inputId}
            type='checkbox'
            required={required}
            className='peer absolute inset-0 m-0 size-full cursor-[inherit] appearance-none opacity-0'
            {...rest}
            aria-labelledby={rest['aria-label'] ? rest['aria-labelledby'] : (labelId ?? rest['aria-labelledby'])}
            aria-describedby={describedBy}
            aria-invalid={shown ? true : rest['aria-invalid']}
            onChange={handleChange}
            onInvalid={handleInvalid}
          />
          <Tick />
          <Dash />
        </span>
      </span>

      {(label || description || shown) && (
        // takes the free width, so in a card the text fills it and the box sits at the edge
        <span className='flex min-w-0 flex-1 flex-col'>
          {label && (
            <span id={labelId} className='font-medium text-foreground-primary first-letter:uppercase'>
              {label}
              {required && (
                <span aria-hidden='true' className='ms-0.5 text-error-alt-foreground'>
                  *
                </span>
              )}
            </span>
          )}
          {shown ?
            <span id={messageId} aria-live='polite' className='flex items-start gap-1 text-error-alt-foreground'>
              <svg viewBox='0 0 16 16' fill='currentColor' aria-hidden='true' className='mt-[0.15em] size-[1.1em] shrink-0'>
                <path d='M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1Zm0 3.25a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0V5A.75.75 0 0 1 8 4.25ZM8 12a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z' />
              </svg>
              {shown}
            </span>
          : description && (
              <span id={descriptionId} className='text-foreground-muted'>
                {description}
              </span>
            )
          }
        </span>
      )}
    </label>
  )
}
Checkbox.displayName = 'Checkbox'
export { Checkbox }

// types
type Props = Omit<ComponentProps<'input'>, 'type' | 'size' | 'children'> &
  VariantProps<typeof styles> &
  Pick<VariantProps<typeof root>, 'variant' | 'placement'> & {
    /** a muted line under the label, read out after it; an error message takes its place while there is one */
    description?: string
    /** an error from outside, such as the server's; shown and announced at once */
    error?: string
    /** your own rule, given whether it is checked: return a message to block the form, or nothing to accept it */
    validate?: (checked: boolean) => string | undefined | null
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

/** focus: a 2px ring 2px off the control, drawn at once */
const BOX_FOCUS = 'has-focus-visible:outline-2 has-focus-visible:outline-solid has-focus-visible:outline-offset-2 has-focus-visible:outline-foreground-primary'

const root = cva(['group/checkbox inline-flex items-start gap-3 cursor-pointer select-none', 'has-disabled:cursor-not-allowed has-disabled:opacity-60'], {
  variants: {
    variant: {
      default: 'w-fit',
      card: [
        'w-full border border-border bg-surface shadow-xs',
        'transition-[border-color,box-shadow] duration-120 hover:duration-150',
        // unchecked only: a checked card keeps its state border
        'hover:[&:not(:has(:checked,:indeterminate))]:border-separator-tertiary',
        BOX_FOCUS,
      ],
    },
    // where the box sits: before the label, or after it
    placement: {
      start: null,
      end: 'flex-row-reverse',
    },
    state: { default: null, brand: null, error: null, success: null, warning: null, info: null },
    size: {
      sm: 'text-sm',
      md: 'text-base',
      lg: 'text-base gap-2.5',
    },
    radius: { none: null, sm: null, md: null, lg: null },
  },
  compoundVariants: [
    // a card is padded to its size
    { variant: 'card', size: 'sm', class: 'gap-2.5 p-3' },
    { variant: 'card', size: 'md', class: 'gap-3 p-4' },
    { variant: 'card', size: 'lg', class: 'gap-3 p-5' },

    // a card's corners follow the box's radius, one step rounder
    { variant: 'card', radius: 'none', class: 'rounded-none' },
    { variant: 'card', radius: 'sm', class: 'rounded-md' },
    { variant: 'card', radius: 'md', class: 'rounded-lg' },
    { variant: 'card', radius: 'lg', class: 'rounded-xl' },

    // a checked card takes the state colour as a 2px border (1px border plus a 1px inner ring, so nothing moves)
    {
      variant: 'card',
      state: 'default',
      class:
        'has-checked:border-eclipse has-checked:shadow-[inset_0_0_0_1px_var(--color-eclipse)] dark:has-checked:border-snow dark:has-checked:shadow-[inset_0_0_0_1px_var(--color-snow)] has-indeterminate:border-eclipse has-indeterminate:shadow-[inset_0_0_0_1px_var(--color-eclipse)] dark:has-indeterminate:border-snow dark:has-indeterminate:shadow-[inset_0_0_0_1px_var(--color-snow)]',
    },
    { variant: 'card', state: 'brand', class: 'has-checked:border-brand has-checked:shadow-[inset_0_0_0_1px_var(--color-brand)] has-indeterminate:border-brand has-indeterminate:shadow-[inset_0_0_0_1px_var(--color-brand)]' },
    { variant: 'card', state: 'error', class: 'has-checked:border-error has-checked:shadow-[inset_0_0_0_1px_var(--color-error)] has-indeterminate:border-error has-indeterminate:shadow-[inset_0_0_0_1px_var(--color-error)]' },
    { variant: 'card', state: 'success', class: 'has-checked:border-success has-checked:shadow-[inset_0_0_0_1px_var(--color-success)] has-indeterminate:border-success has-indeterminate:shadow-[inset_0_0_0_1px_var(--color-success)]' },
    { variant: 'card', state: 'warning', class: 'has-checked:border-warning has-checked:shadow-[inset_0_0_0_1px_var(--color-warning)] has-indeterminate:border-warning has-indeterminate:shadow-[inset_0_0_0_1px_var(--color-warning)]' },
    { variant: 'card', state: 'info', class: 'has-checked:border-info has-checked:shadow-[inset_0_0_0_1px_var(--color-info)] has-indeterminate:border-info has-indeterminate:shadow-[inset_0_0_0_1px_var(--color-info)]' },

    // an invalid card shows the error border while unchecked
    { variant: 'card', class: '[&:has([aria-invalid=true]):not(:has(:checked,:indeterminate))]:border-error' },
  ],
  defaultVariants: { variant: 'default', placement: 'start', state: 'default', size: 'md', radius: 'none' },
})

const styles = cva(
  [
    'group/box relative flex shrink-0 items-center justify-center',
    'border border-separator-tertiary bg-surface shadow-xs',
    // 150ms in on hover, 120ms out
    'transition-[background-color,border-color,box-shadow] duration-120 group-hover/checkbox:duration-150',
    // unchecked only: a checked box keeps the border of its fill
    'group-hover/checkbox:[&:not(:has(:checked,:indeterminate))]:border-foreground-muted',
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
      // the mark colour (text) is set in every state, not only when checked, so a mark wiping back keeps its colour
      // ─── state: default (dark in light mode, light in dark mode) ──────────────
      {
        state: 'default',
        class: [
          'has-checked:bg-eclipse has-checked:border-eclipse text-snow dark:has-checked:bg-snow dark:has-checked:border-snow dark:text-eclipse',
          'has-indeterminate:bg-eclipse has-indeterminate:border-eclipse dark:has-indeterminate:bg-snow dark:has-indeterminate:border-snow',
          'group-hover/checkbox:has-checked:bg-eclipse/90 dark:group-hover/checkbox:has-checked:bg-snow/90 group-hover/checkbox:has-indeterminate:bg-eclipse/90 dark:group-hover/checkbox:has-indeterminate:bg-snow/90',
        ],
      },
      // ─── state: brand ─────────────────────────────────────────────────────────
      {
        state: 'brand',
        class: [
          'has-checked:bg-brand has-checked:border-brand text-brand-foreground',
          'has-indeterminate:bg-brand has-indeterminate:border-brand',
          'group-hover/checkbox:has-checked:bg-brand-hover group-hover/checkbox:has-indeterminate:bg-brand-hover',
        ],
      },
      // ─── state: error ─────────────────────────────────────────────────────────
      {
        state: 'error',
        class: [
          'has-checked:bg-error has-checked:border-error text-error-foreground',
          'has-indeterminate:bg-error has-indeterminate:border-error',
          'group-hover/checkbox:has-checked:bg-error-hover group-hover/checkbox:has-indeterminate:bg-error-hover',
        ],
      },
      // ─── state: success ───────────────────────────────────────────────────────
      {
        state: 'success',
        class: [
          'has-checked:bg-success has-checked:border-success text-success-foreground',
          'has-indeterminate:bg-success has-indeterminate:border-success',
          'group-hover/checkbox:has-checked:bg-success-hover group-hover/checkbox:has-indeterminate:bg-success-hover',
        ],
      },
      // ─── state: warning ───────────────────────────────────────────────────────
      {
        state: 'warning',
        class: [
          'has-checked:bg-warning has-checked:border-warning text-warning-foreground',
          'has-indeterminate:bg-warning has-indeterminate:border-warning',
          'group-hover/checkbox:has-checked:bg-warning-hover group-hover/checkbox:has-indeterminate:bg-warning-hover',
        ],
      },
      // ─── state: info ──────────────────────────────────────────────────────────
      {
        state: 'info',
        class: [
          'has-checked:bg-info has-checked:border-info text-info-foreground',
          'has-indeterminate:bg-info has-indeterminate:border-info',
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
