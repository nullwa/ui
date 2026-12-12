'use client'

import { type ChangeEvent, type ComponentProps, type FC, type FormEvent, useEffect, useId, useRef, useState } from 'react'
import { tm, cva, type VariantProps } from '@/core/utils/tw-merge'

/**
 * // core/ui/switch.tsx
 * Figma source: → Switch;
 *
 * A switch turns a setting on or off, and the change applies at once.
 *
 * A real <input type='checkbox' role='switch'> sits invisibly over the track, so clicks, the
 * keyboard (Space), forms and screen readers all work natively; screen readers announce it
 * as on or off. The track and the knob only draw its state.
 */
const Switch: FC<Props> = ({ label, description, error, validate, required, onChange, onInvalid, variant, placement, state, size, radius, id, className, ...rest }) => {
  const autoId = useId()
  const inputId = id ?? autoId
  const descriptionId = description ? `${inputId}-description` : undefined
  const inner = useRef<HTMLInputElement>(null)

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
    <label htmlFor={inputId} data-slot='switch' className={tm(root({ variant, placement, state, size, radius }), className)}>
      {/* one line tall, so the track stays centred on the first line of the label */}
      <span className='flex h-lh shrink-0 items-center'>
        {/* a card draws the focus ring around itself, so the track doesn't draw a second one */}
        <span className={tm(track({ state, size, radius }), variant !== 'card' && FOCUS)}>
          <input
            ref={inner}
            id={inputId}
            type='checkbox'
            // oxlint-disable-next-line jsx-a11y/role-has-required-aria-props -- a native checkbox reports its own checked state
            role='switch'
            required={required}
            className='peer absolute inset-0 m-0 size-full cursor-[inherit] appearance-none opacity-0'
            {...rest}
            aria-labelledby={rest['aria-label'] ? rest['aria-labelledby'] : (labelId ?? rest['aria-labelledby'])}
            aria-describedby={describedBy}
            aria-invalid={shown ? true : rest['aria-invalid']}
            onChange={handleChange}
            onInvalid={handleInvalid}
          />
          <span aria-hidden='true' className={knob({ radius })} />
        </span>
      </span>

      {(label || description || shown) && (
        // takes the free width, so in a card the text fills it and the track sits at the edge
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
Switch.displayName = 'Switch'
export { Switch }

// types
type Props = Omit<ComponentProps<'input'>, 'type' | 'role' | 'size' | 'children'> &
  VariantProps<typeof track> &
  Pick<VariantProps<typeof root>, 'variant' | 'placement'> & {
    /** a muted line under the label, read out after it; an error message takes its place while there is one */
    description?: string
    /** an error from outside, such as the server's; shown and announced at once */
    error?: string
    /** your own rule, given whether it is on: return a message to block the form, or nothing to accept it */
    validate?: (checked: boolean) => string | undefined | null
  } & ({ label: string } | { 'label'?: undefined; 'aria-label': string }) // without a label it needs aria-label

// styles
/** focus: a 2px ring 2px off the control, drawn at once */
const FOCUS = 'has-focus-visible:outline-2 has-focus-visible:outline-solid has-focus-visible:outline-offset-2 has-focus-visible:outline-foreground-primary'

const root = cva(['group/switch inline-flex items-start gap-3 cursor-pointer select-none', 'has-disabled:cursor-not-allowed has-disabled:opacity-60'], {
  variants: {
    variant: {
      default: 'w-fit',
      card: [
        'w-full border border-border bg-surface shadow-xs',
        'transition-[border-color,box-shadow] duration-120 hover:duration-150',
        // unchecked only: a card that is on keeps its state border
        'hover:[&:not(:has(:checked))]:border-separator-tertiary',
        FOCUS,
      ],
    },
    // where the track sits: before the label, or after it
    placement: {
      start: null,
      end: 'flex-row-reverse',
    },
    state: { default: null, brand: null, error: null, success: null, warning: null, info: null },
    size: {
      sm: 'text-sm',
      md: 'text-base',
      lg: 'text-base',
    },
    radius: { none: null, sm: null, md: null, lg: null, rounded: null },
  },
  compoundVariants: [
    // a card is padded to its size
    { variant: 'card', size: 'sm', class: 'gap-2.5 p-3' },
    { variant: 'card', size: 'md', class: 'gap-3 p-4' },
    { variant: 'card', size: 'lg', class: 'gap-3 p-5' },

    // the same corners as a Checkbox card of the same radius
    { variant: 'card', radius: 'none', class: 'rounded-none' },
    { variant: 'card', radius: 'sm', class: 'rounded-md' },
    { variant: 'card', radius: 'md', class: 'rounded-lg' },
    { variant: 'card', radius: ['lg', 'rounded'], class: 'rounded-xl' },

    // a card that is on takes the state colour as a 2px border (1px border plus a 1px inner ring, so nothing moves)
    { variant: 'card', state: 'default', class: 'has-checked:border-eclipse has-checked:shadow-[inset_0_0_0_1px_var(--color-eclipse)] dark:has-checked:border-snow dark:has-checked:shadow-[inset_0_0_0_1px_var(--color-snow)]' },
    { variant: 'card', state: 'brand', class: 'has-checked:border-brand has-checked:shadow-[inset_0_0_0_1px_var(--color-brand)]' },
    { variant: 'card', state: 'error', class: 'has-checked:border-error has-checked:shadow-[inset_0_0_0_1px_var(--color-error)]' },
    { variant: 'card', state: 'success', class: 'has-checked:border-success has-checked:shadow-[inset_0_0_0_1px_var(--color-success)]' },
    { variant: 'card', state: 'warning', class: 'has-checked:border-warning has-checked:shadow-[inset_0_0_0_1px_var(--color-warning)]' },
    { variant: 'card', state: 'info', class: 'has-checked:border-info has-checked:shadow-[inset_0_0_0_1px_var(--color-info)]' },

    // an invalid card shows the error border while off
    { variant: 'card', class: '[&:has([aria-invalid=true]):not(:has(:checked))]:border-error' },
  ],
  defaultVariants: { variant: 'default', placement: 'start', state: 'default', size: 'md', radius: 'none' },
})

/**
 * The track. `--travel` is how far the knob slides: the track width, minus the knob, minus 2px each side.
 * The knob colour is the track's text colour when on, set in every state so it never jumps mid-slide.
 */
const track = cva(
  [
    'group/track relative flex shrink-0 items-center p-0.5',
    'border border-transparent bg-separator-secondary shadow-[inset_0_1px_2px_rgb(0_0_0/0.08)]',
    // 150ms in on hover, 120ms out
    'transition-[background-color,border-color,box-shadow] duration-120 group-hover/switch:duration-150',
    // off only: an on track keeps its fill
    'group-hover/switch:[&:not(:has(:checked))]:bg-separator-tertiary',
    // an invalid field shows the error border while off
    '[&:has([aria-invalid=true]):not(:has(:checked))]:border-error',
    // on: filled like a solid button
    'has-checked:shadow-skeuomorphic',
  ],
  {
    variants: {
      state: { default: null, brand: null, error: null, success: null, warning: null, info: null },
      size: {
        sm: 'h-3.5 w-6 [--travel:--spacing(2.5)]',
        md: 'h-4 w-7 [--travel:--spacing(3)]',
        lg: 'h-5 w-9 [--travel:--spacing(4)]',
      },
      radius: {
        none: 'rounded-none',
        sm: 'rounded-xs',
        md: 'rounded-sm',
        lg: 'rounded-md',
        rounded: 'rounded-full',
      },
    },
    compoundVariants: [
      // ─── state: default (dark in light mode, light in dark mode) ──────────────
      {
        state: 'default',
        class:
          'has-checked:bg-eclipse has-checked:border-eclipse text-snow dark:has-checked:bg-snow dark:has-checked:border-snow dark:text-eclipse group-hover/switch:has-checked:bg-eclipse/90 dark:group-hover/switch:has-checked:bg-snow/90',
      },
      // ─── state: brand ─────────────────────────────────────────────────────────
      { state: 'brand', class: 'has-checked:bg-brand has-checked:border-brand text-brand-foreground group-hover/switch:has-checked:bg-brand-hover' },
      // ─── state: error ─────────────────────────────────────────────────────────
      { state: 'error', class: 'has-checked:bg-error has-checked:border-error text-error-foreground group-hover/switch:has-checked:bg-error-hover' },
      // ─── state: success ───────────────────────────────────────────────────────
      { state: 'success', class: 'has-checked:bg-success has-checked:border-success text-success-foreground group-hover/switch:has-checked:bg-success-hover' },
      // ─── state: warning ───────────────────────────────────────────────────────
      { state: 'warning', class: 'has-checked:bg-warning has-checked:border-warning text-warning-foreground group-hover/switch:has-checked:bg-warning-hover' },
      // ─── state: info ──────────────────────────────────────────────────────────
      { state: 'info', class: 'has-checked:bg-info has-checked:border-info text-info-foreground group-hover/switch:has-checked:bg-info-hover' },
    ],
    defaultVariants: {
      state: 'default',
      size: 'md',
      radius: 'none',
    },
  }
)

/**
 * The knob slides by `--travel` (180ms). While pressed it stretches toward the side it will move to,
 * by transform only: from the left edge when off, from the right edge when on.
 * With reduced motion it jumps, and does not stretch.
 */
const knob = cva(
  [
    'pointer-events-none aspect-square h-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.2)]',
    'origin-left group-has-checked/track:origin-right group-has-checked/track:translate-x-(--travel) group-has-checked/track:bg-current',
    'motion-safe:transition-[translate,scale,background-color] motion-safe:duration-180 motion-safe:ease-[cubic-bezier(0.3,0.7,0.4,1)]',
    'motion-safe:group-active/switch:scale-x-125 motion-safe:group-active/switch:duration-90',
    'group-has-disabled/track:scale-x-100',
  ],
  {
    variants: {
      radius: {
        none: 'rounded-none',
        sm: 'rounded-[1px]',
        md: 'rounded-xs',
        lg: 'rounded-sm',
        rounded: 'rounded-full',
      },
    },
    defaultVariants: { radius: 'none' },
  }
)
