'use client'

import { type ChangeEvent, type ComponentProps, type FC, type FormEvent, createContext, useContext, useEffect, useId, useMemo, useRef, useState } from 'react'
import { tm, cva, type VariantProps } from '@/core/utils/tw-merge'

/**
 * // core/ui/radio.tsx
 * Figma source: → Radio;
 *
 * A radio picks exactly one option from a set. Radios work as a group: wrap them in a
 * RadioGroup, which gives them one `name` and one value, and passes its look down.
 *
 * A real <input type='radio'> sits invisibly over the circle, so clicks, arrow keys,
 * forms and screen readers all work natively; the circle only draws its state.
 */
const RadioGroup: FC<GroupProps> = ({ name, value, defaultValue, onValueChange, disabled, label, description, error, validate, required, orientation = 'vertical', variant, placement, state, size, radius, className, children, ...rest }) => {
  const autoName = useId()
  const groupName = name ?? autoName
  const shared = useMemo(
    () => ({ name: groupName, value, defaultValue, onValueChange, disabled, required, variant, placement, state, size, radius }),
    [groupName, value, defaultValue, onValueChange, disabled, required, variant, placement, state, size, radius]
  )

  // ─── validation: the browser's `required`, plus `validate`; the message shows after a pick or a submit ───
  const box = useRef<HTMLDivElement>(null)
  const [message, setMessage] = useState<string>()
  const radios = () => [...(box.current?.querySelectorAll<HTMLInputElement>('input[type=radio]') ?? [])]
  const check = () => {
    const all = radios()
    const picked = all.find((r) => r.checked)?.value
    // the rule's message goes on every radio, so the form sees the group as one invalid field
    if (validate) for (const r of all) r.setCustomValidity(validate(picked) ?? '')
    const first = all[0]
    return !first || first.validity.valid ? undefined : first.validationMessage
  }
  useEffect(() => {
    check()
  })
  useEffect(() => {
    const form = radios()[0]?.form
    if (!form) return
    const reset = () => setMessage(undefined)
    form.addEventListener('reset', reset)
    return () => form.removeEventListener('reset', reset)
  }, [])
  // the browser fires `invalid` on every radio of the group: one message, focus on the first
  const onInvalidCapture = (e: FormEvent<HTMLDivElement>) => {
    e.preventDefault()
    const el = e.target as HTMLInputElement
    setMessage(el.validationMessage)
    if (el.form?.querySelector(':invalid') === el) el.focus()
  }
  const onChangeCapture = () => requestAnimationFrame(() => setMessage(check()))

  const shown = error ?? message
  const labelId = `${groupName}-label`
  const descriptionId = `${groupName}-description`
  const messageId = `${groupName}-message`
  const framed = label || description || required || error !== undefined || validate

  const field = (
    <div
      ref={box}
      role='radiogroup'
      aria-orientation={orientation ?? undefined}
      aria-disabled={disabled || undefined}
      aria-required={required || undefined}
      aria-invalid={shown ? true : undefined}
      aria-labelledby={label ? labelId : undefined}
      aria-describedby={
        shown ? messageId
        : description ?
          descriptionId
        : undefined
      }
      data-slot='radio-group'
      onInvalidCapture={onInvalidCapture}
      onChangeCapture={onChangeCapture}
      className={tm(group({ orientation, variant }), className)}
      {...rest}>
      {children}
    </div>
  )

  return (
    <RadioContext.Provider value={shared}>
      {framed ?
        // a label above, a hint or an error under: laid out like Input
        <div data-slot='radio-field' className='flex w-full flex-col gap-1.5'>
          {label && (
            <span id={labelId} className={tm('w-fit font-medium text-foreground-primary first-letter:uppercase', size === 'sm' ? 'text-sm' : 'text-base', disabled && 'opacity-60')}>
              {label}
              {required && (
                <span aria-hidden='true' className='ms-0.5 text-error-alt-foreground'>
                  *
                </span>
              )}
            </span>
          )}
          {field}
          {shown ?
            <p id={messageId} aria-live='polite' className='flex items-start gap-1 text-sm text-error-alt-foreground'>
              <svg viewBox='0 0 16 16' fill='currentColor' aria-hidden='true' className='mt-[0.15em] size-[1.1em] shrink-0'>
                <path d='M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1Zm0 3.25a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0V5A.75.75 0 0 1 8 4.25ZM8 12a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z' />
              </svg>
              {shown}
            </p>
          : description && (
              <p id={descriptionId} className='text-sm text-foreground-muted'>
                {description}
              </p>
            )
          }
        </div>
      : field}
    </RadioContext.Provider>
  )
}
RadioGroup.displayName = 'RadioGroup'

const Radio: FC<Props> = ({ value, label, description, variant, placement, state, size, radius, id, name, checked, defaultChecked, disabled, onChange, className, ...rest }) => {
  // inside a RadioGroup, props left out fall back to the group's (empty everywhere else)
  const ctx = useContext(RadioContext)
  variant ??= ctx.variant
  placement ??= ctx.placement
  state ??= ctx.state
  size ??= ctx.size
  radius ??= ctx.radius

  const autoId = useId()
  const inputId = id ?? autoId
  const descriptionId = description ? `${inputId}-description` : undefined

  // a controlled group decides which radio is checked; an uncontrolled one only sets the first pick
  const isChecked = checked ?? (ctx.value !== undefined ? ctx.value === value : undefined)
  const isDefault = defaultChecked ?? (ctx.defaultValue !== undefined ? ctx.defaultValue === value : undefined)

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event)
    if (event.target.checked) ctx.onValueChange?.(value)
  }

  return (
    <label htmlFor={inputId} data-slot='radio' className={tm(root({ variant, placement, state, size, radius }), className)}>
      {/* one line tall, so the circle stays centred on the first line of the label */}
      <span className='flex h-lh shrink-0 items-center'>
        {/* a card draws the focus ring around itself, so the circle doesn't draw a second one */}
        <span className={tm(circle({ state, size }), variant !== 'card' && FOCUS)}>
          <input
            id={inputId}
            type='radio'
            name={name ?? ctx.name}
            value={value}
            checked={isChecked}
            defaultChecked={isChecked === undefined ? isDefault : undefined}
            disabled={disabled ?? ctx.disabled}
            required={rest.required ?? ctx.required}
            onChange={handleChange}
            aria-describedby={descriptionId}
            className='peer absolute inset-0 m-0 size-full cursor-[inherit] appearance-none rounded-full opacity-0'
            {...rest}
          />
          <Dot />
        </span>
      </span>

      {(label || description) && (
        // takes the free width, so in a card the text fills it and the circle sits at the edge
        <span className='flex min-w-0 flex-1 flex-col'>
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
Radio.displayName = 'Radio'

export { Radio, RadioGroup }

// types
type Look = VariantProps<typeof circle> & Pick<VariantProps<typeof root>, 'variant' | 'placement' | 'radius'>

type Props = Omit<ComponentProps<'input'>, 'type' | 'size' | 'value' | 'children'> &
  Look & {
    /** the value the group reports when this radio is picked */
    value: string
    /** a muted line under the label, read out after it */
    description?: string
  } & ({ label: string } | { 'label'?: undefined; 'aria-label': string }) // without a label it needs aria-label

type GroupProps = Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> &
  Look &
  Pick<VariantProps<typeof group>, 'orientation'> & {
    /** shared by every radio in the group; generated when left out */
    name?: string
    /** the picked value, for a controlled group */
    value?: string
    /** the value picked at first, for an uncontrolled group */
    defaultValue?: string
    /** called with the value of the radio the user picks */
    onValueChange?: (value: string) => void
    /** disables every radio in the group */
    disabled?: boolean
    /** a label above the group, which also names it for screen readers */
    label?: string
    /** a hint under the group; an error message takes its place while there is one */
    description?: string
    /** one radio must be picked before the form submits */
    required?: boolean
    /** an error from outside, such as the server's; shown and announced at once */
    error?: string
    /** your own rule, given the picked value: return a message to block the form, or nothing to accept it */
    validate?: (value: string | undefined) => string | undefined | null
  }

// context
type RadioDefaults = Look & Pick<GroupProps, 'name' | 'value' | 'defaultValue' | 'onValueChange' | 'disabled' | 'required'>
const RadioContext = createContext<RadioDefaults>({})

// functions
/** the dot grows from the centre when picked (160ms) and shrinks back (120ms); with reduced motion it appears at once */
const Dot = () => (
  <span
    aria-hidden='true'
    className={tm(
      'pointer-events-none absolute size-[37.5%] rounded-full bg-current',
      'scale-0 group-has-checked/circle:scale-100',
      'motion-safe:transition-[scale] motion-safe:duration-120 motion-safe:ease-in motion-safe:group-has-checked/circle:duration-160 motion-safe:group-has-checked/circle:ease-out'
    )}
  />
)

// styles
/** focus: a 2px ring 2px off the control, drawn at once */
const FOCUS = 'has-focus-visible:outline-2 has-focus-visible:outline-solid has-focus-visible:outline-offset-2 has-focus-visible:outline-foreground-primary'

const group = cva('flex', {
  variants: {
    orientation: {
      vertical: 'flex-col gap-3',
      horizontal: 'flex-row flex-wrap gap-x-6 gap-y-3',
    },
    variant: { default: null, card: null },
  },
  compoundVariants: [
    // cards sit closer together, and share a row equally
    { orientation: 'vertical', variant: 'card', class: 'gap-2' },
    { orientation: 'horizontal', variant: 'card', class: 'gap-2 *:flex-1' },
  ],
  defaultVariants: { orientation: 'vertical', variant: 'default' },
})

const root = cva(['group/radio inline-flex items-start gap-3 cursor-pointer select-none', 'has-disabled:cursor-not-allowed has-disabled:opacity-60'], {
  variants: {
    variant: {
      default: 'w-fit',
      card: [
        'w-full border border-border bg-surface shadow-xs',
        'transition-[border-color,box-shadow] duration-120 hover:duration-150',
        // unchecked only: a checked card keeps its state border
        'hover:[&:not(:has(:checked))]:border-separator-tertiary',
        FOCUS,
      ],
    },
    // where the circle sits: before the label, or after it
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
    // the card's corners: the circle is always round
    radius: { none: null, sm: null, md: null, lg: null },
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
    { variant: 'card', radius: 'lg', class: 'rounded-xl' },

    // a checked card takes the state colour as a 2px border (1px border plus a 1px inner ring, so nothing moves)
    { variant: 'card', state: 'default', class: 'has-checked:border-eclipse has-checked:shadow-[inset_0_0_0_1px_var(--color-eclipse)] dark:has-checked:border-snow dark:has-checked:shadow-[inset_0_0_0_1px_var(--color-snow)]' },
    { variant: 'card', state: 'brand', class: 'has-checked:border-brand has-checked:shadow-[inset_0_0_0_1px_var(--color-brand)]' },
    { variant: 'card', state: 'error', class: 'has-checked:border-error has-checked:shadow-[inset_0_0_0_1px_var(--color-error)]' },
    { variant: 'card', state: 'success', class: 'has-checked:border-success has-checked:shadow-[inset_0_0_0_1px_var(--color-success)]' },
    { variant: 'card', state: 'warning', class: 'has-checked:border-warning has-checked:shadow-[inset_0_0_0_1px_var(--color-warning)]' },
    { variant: 'card', state: 'info', class: 'has-checked:border-info has-checked:shadow-[inset_0_0_0_1px_var(--color-info)]' },

    // an invalid card shows the error border while unchecked
    { variant: 'card', class: '[&:has([aria-invalid=true]):not(:has(:checked))]:border-error' },
  ],
  defaultVariants: { variant: 'default', placement: 'start', state: 'default', size: 'md', radius: 'none' },
})

const circle = cva(
  [
    'group/circle relative flex shrink-0 items-center justify-center rounded-full',
    'border border-separator-tertiary bg-surface shadow-xs',
    // 150ms in on hover, 120ms out
    'transition-[background-color,border-color,box-shadow] duration-120 group-hover/radio:duration-150',
    // unchecked only: a checked circle keeps the border of its fill
    'group-hover/radio:[&:not(:has(:checked))]:border-foreground-muted',
    // an invalid field shows the error border while unchecked
    '[&:has([aria-invalid=true]):not(:has(:checked))]:border-error',
    // checked: filled like a solid button
    'has-checked:shadow-skeuomorphic',
  ],
  {
    variants: {
      state: { default: null, brand: null, error: null, success: null, warning: null, info: null },
      size: {
        sm: 'size-3.5',
        md: 'size-4',
        lg: 'size-5',
      },
    },
    compoundVariants: [
      // the dot colour (text) is set in every state, not only when checked, so a shrinking dot keeps its colour
      // ─── state: default (dark in light mode, light in dark mode) ──────────────
      {
        state: 'default',
        class: 'has-checked:bg-eclipse has-checked:border-eclipse text-snow dark:has-checked:bg-snow dark:has-checked:border-snow dark:text-eclipse group-hover/radio:has-checked:bg-eclipse/90 dark:group-hover/radio:has-checked:bg-snow/90',
      },
      // ─── state: brand ─────────────────────────────────────────────────────────
      { state: 'brand', class: 'has-checked:bg-brand has-checked:border-brand text-brand-foreground group-hover/radio:has-checked:bg-brand-hover' },
      // ─── state: error ─────────────────────────────────────────────────────────
      { state: 'error', class: 'has-checked:bg-error has-checked:border-error text-error-foreground group-hover/radio:has-checked:bg-error-hover' },
      // ─── state: success ───────────────────────────────────────────────────────
      { state: 'success', class: 'has-checked:bg-success has-checked:border-success text-success-foreground group-hover/radio:has-checked:bg-success-hover' },
      // ─── state: warning ───────────────────────────────────────────────────────
      { state: 'warning', class: 'has-checked:bg-warning has-checked:border-warning text-warning-foreground group-hover/radio:has-checked:bg-warning-hover' },
      // ─── state: info ──────────────────────────────────────────────────────────
      { state: 'info', class: 'has-checked:bg-info has-checked:border-info text-info-foreground group-hover/radio:has-checked:bg-info-hover' },
    ],
    defaultVariants: {
      state: 'default',
      size: 'md',
    },
  }
)
