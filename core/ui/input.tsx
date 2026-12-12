'use client'

import { type ChangeEvent, type ComponentProps, type FC, type FocusEvent, type FormEvent, type PointerEvent, type ReactNode, type Ref, useCallback, useEffect, useId, useRef, useState } from 'react'
import { tm, cva, type VariantProps } from '@/core/utils/tw-merge'

/**
 * // core/ui/input.tsx
 * Figma source: → Input;
 *
 * A text field with a label, a hint, a prefix and a suffix, sized and rounded like a Button so they line up.
 *
 * Validation is the browser's own (`required`, `type='email'`, `min`, `pattern`…) plus an optional `validate`
 * function. The message shows under the field once the person has typed and left it, or tried to submit the form,
 * and clears as soon as the value is fixed. A `type='number'` field gets − and + buttons.
 */
const Input: FC<Props> = ({
  label,
  description,
  error,
  validate,
  prefix,
  suffix,
  loading,
  stepper,
  labels: labelsProp,
  variant,
  state,
  size,
  radius,
  type = 'text',
  id,
  required,
  disabled,
  className,
  ref,
  onChange,
  onBlur,
  onInvalid,
  ...rest
}) => {
  const autoId = useId()
  const t = { ...LABELS, ...labelsProp }
  const inputId = id ?? autoId
  const descriptionId = `${inputId}-description`
  const messageId = `${inputId}-message`

  const inner = useRef<HTMLInputElement>(null)
  const setRefs = useCallback(
    (node: HTMLInputElement | null) => {
      inner.current = node
      assignRef(ref, node)
    },
    [ref]
  )

  // the browser's message (or `validate`'s), shown only once the field was typed in and left, or the form was submitted
  const [message, setMessage] = useState<string>()
  const touched = useRef(false)

  // `validate` runs through setCustomValidity, so the form's own checks (and :invalid) see its result too
  const check = (el: HTMLInputElement) => {
    if (validate) el.setCustomValidity(validate(el.value) ?? '')
    return el.validity.valid ? undefined : el.validationMessage
  }

  // keep the custom check current for values set from outside (a controlled `value`, a default, a reset)
  useEffect(() => {
    if (inner.current) check(inner.current)
  })

  // a form reset clears the message, and the field starts over as untouched
  useEffect(() => {
    const form = inner.current?.form
    if (!form) return
    const reset = () => {
      touched.current = false
      setMessage(undefined)
      // the reset event fires before the values change back
      setTimeout(() => inner.current && updateBounds(inner.current))
    }
    form.addEventListener('reset', reset)
    return () => form.removeEventListener('reset', reset)
  }, [])

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const next = check(e.currentTarget)
    updateBounds(e.currentTarget)
    // once a message shows, it follows every keystroke, so it disappears the moment the value is right
    if (touched.current) setMessage(next)
    onChange?.(e)
  }

  const handleBlur = (e: FocusEvent<HTMLInputElement>) => {
    // leaving an empty field you never typed in isn't a mistake yet
    if (e.currentTarget.value !== '') touched.current = true
    if (touched.current) setMessage(check(e.currentTarget))
    onBlur?.(e)
  }

  const handleInvalid = (e: FormEvent<HTMLInputElement>) => {
    const el = e.currentTarget
    // show our message instead of the browser's bubble, and focus the first field that needs fixing
    e.preventDefault()
    touched.current = true
    setMessage(el.validationMessage)
    if (el.form?.querySelector(':invalid') === el) el.focus()
    onInvalid?.(e)
  }

  // number fields: − and +, disabled at `min` and `max`
  const isNumber = type === 'number'
  const showStepper = isNumber && (stepper ?? true)
  const [bounds, setBounds] = useState({ atMin: false, atMax: false })
  const updateBounds = (el: HTMLInputElement) => {
    if (!showStepper) return
    const value = el.valueAsNumber
    const atMin = el.min !== '' && !Number.isNaN(value) && value <= Number(el.min)
    const atMax = el.max !== '' && !Number.isNaN(value) && value >= Number(el.max)
    setBounds((b) => (b.atMin === atMin && b.atMax === atMax ? b : { atMin, atMax }))
  }
  // after every render for a controlled value, and on every input (below) for an uncontrolled one
  useEffect(() => {
    if (inner.current) updateBounds(inner.current)
  })

  // press and hold repeats: one step at once, then every 60ms after 400ms
  const timer = useRef<number>(undefined)
  const stop = useCallback(() => window.clearTimeout(timer.current), [])
  useEffect(() => stop, [stop])

  const step = (direction: 1 | -1) => {
    const el = inner.current
    if (!el || el.disabled || el.readOnly) return stop()
    const before = el.value
    if (direction > 0) el.stepUp()
    else el.stepDown()
    // at a bound the value doesn't move: stop repeating
    if (el.value === before) return stop()
    // stepUp() doesn't fire events: send one, so React's onChange and form listeners hear it
    el.dispatchEvent(new Event('input', { bubbles: true }))
    el.dispatchEvent(new Event('change', { bubbles: true }))
  }

  const press = (direction: 1 | -1) => (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return
    step(direction)
    stop()
    timer.current = window.setTimeout(function repeat() {
      step(direction)
      timer.current = window.setTimeout(repeat, 60)
    }, 400)
    window.addEventListener('pointerup', stop, { once: true })
    window.addEventListener('pointercancel', stop, { once: true })
  }

  const shown = error ?? message
  const invalid = !!shown || rest['aria-invalid'] === true || rest['aria-invalid'] === 'true'
  const describedBy = [description && descriptionId, shown && messageId, rest['aria-describedby']].filter(Boolean).join(' ') || undefined

  return (
    <div data-slot='input' className={tm('flex w-full flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={inputId} className={tm('w-fit font-medium text-foreground-primary first-letter:uppercase', size === 'sm' ? 'text-sm' : 'text-base', disabled && 'opacity-60')}>
          {label}
          {required && (
            <span aria-hidden='true' className='ms-0.5 text-error-alt-foreground'>
              *
            </span>
          )}
        </label>
      )}

      <div
        data-invalid={invalid || undefined}
        data-disabled={disabled || undefined}
        className={tm(styles({ variant, state, size, radius }), showStepper && 'pe-0')}
        // a click on the prefix, the suffix or the padding puts the cursor in the field
        onMouseDown={(e) => {
          if (e.target === inner.current || (e.target as HTMLElement).closest('button')) return
          e.preventDefault()
          inner.current?.focus()
        }}>
        {prefix && <span className={AFFIX}>{prefix}</span>}

        <input
          ref={setRefs}
          id={inputId}
          type={type}
          required={required}
          disabled={disabled}
          {...rest}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          onChange={handleChange}
          onBlur={handleBlur}
          onInvalid={handleInvalid}
          className={tm(
            'h-full min-w-0 flex-1 bg-transparent text-field-foreground outline-none placeholder:text-field-placeholder disabled:cursor-not-allowed',
            // the browser's own spin buttons are replaced by the stepper
            isNumber && 'tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none'
          )}
        />

        {loading ?
          <span className={AFFIX} role='status' aria-label={t.loading}>
            <Spinner />
          </span>
        : suffix && <span className={AFFIX}>{suffix}</span>}

        {showStepper && (
          // not tab stops: in the field, the arrow keys already step the value
          <span className='flex h-full rounded-e-[inherit]'>
            <StepButton label={t.decrease} disabled={disabled || bounds.atMin} onPointerDown={press(-1)}>
              <path d='M4 8h8' />
            </StepButton>
            <StepButton label={t.increase} disabled={disabled || bounds.atMax} onPointerDown={press(1)}>
              <path d='M4 8h8M8 4v8' />
            </StepButton>
          </span>
        )}
      </div>

      {shown ?
        <p id={messageId} aria-live='polite' className={tm('flex items-start gap-1 text-error-alt-foreground', TEXT)}>
          <svg viewBox='0 0 16 16' fill='currentColor' aria-hidden='true' className='mt-[0.15em] size-[1.1em] shrink-0'>
            <path d='M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1Zm0 3.25a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0V5A.75.75 0 0 1 8 4.25ZM8 12a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z' />
          </svg>
          {shown}
        </p>
      : description && (
          <p id={descriptionId} className={tm('text-foreground-muted', TEXT)}>
            {description}
          </p>
        )
      }
    </div>
  )
}
Input.displayName = 'Input'
export { Input }

// types
type Props = Omit<ComponentProps<'input'>, 'prefix' | 'size' | 'children'> &
  VariantProps<typeof styles> & {
    /** a hint under the field; an error message takes its place while there is one */
    description?: string
    /** an error from outside, such as the server's "This email is taken"; shown and announced at once */
    error?: string
    /** your own rule: return a message to block the value, or nothing to accept it */
    validate?: (value: string) => string | undefined | null
    /** an icon or text inside the field, before the value: a search icon, "https://" */
    prefix?: ReactNode
    /** an icon, text or small button inside the field, after the value: "kg", a clear button */
    suffix?: ReactNode
    /** a spinner in place of the suffix, while a value is being checked */
    loading?: boolean
    /** − and + buttons on a `type='number'` field; on by default */
    stepper?: boolean
    /** the words shown or read out by screen readers; pass the ones to change, such as a translation */
    labels?: Partial<typeof LABELS>
  } & ({ label: string } | { 'label'?: undefined; 'aria-label': string } | { 'label'?: undefined; 'aria-labelledby': string }) // without a label it needs a name

// consts
/** the words read out by screen readers, in English */
const LABELS = { loading: 'Loading', decrease: 'Decrease', increase: 'Increase' }
/** prefix and suffix: muted, never squeezed, icons sized by the field */
const AFFIX = 'flex shrink-0 items-center text-foreground-muted select-none'

/** hint and error lines: always 12px, a step under the field */
const TEXT = 'text-sm'

// functions
const assignRef = <T,>(ref: Ref<T> | undefined, value: T | null) => {
  if (typeof ref === 'function') ref(value)
  else if (ref) ref.current = value
}

const StepButton = ({ label, disabled, onPointerDown, children }: { label: string; disabled?: boolean; onPointerDown: (e: PointerEvent<HTMLButtonElement>) => void; children: ReactNode }) => (
  <button
    type='button'
    tabIndex={-1}
    aria-label={label}
    disabled={disabled}
    onPointerDown={onPointerDown}
    // keep focus (and the cursor) in the field
    onMouseDown={(e) => e.preventDefault()}
    className={tm(
      'flex aspect-square h-full cursor-pointer items-center justify-center border-s border-separator-secondary text-foreground-muted',
      'transition-[color,background-color] duration-120 hover:bg-field-hover hover:text-foreground-primary hover:duration-150 active:duration-90',
      'disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent',
      // the last button takes the field's outer corners
      'last:rounded-e-[inherit]'
    )}>
    <svg viewBox='0 0 16 16' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' aria-hidden='true' className='size-[1em]'>
      {children}
    </svg>
  </button>
)

const Spinner = () => (
  <svg className='size-[1.15em] animate-spin' viewBox='0 0 24 24' fill='none' aria-hidden='true'>
    <circle cx='12' cy='12' r='9' stroke='currentColor' strokeWidth='3' opacity='.25' />
    <path d='M21 12a9 9 0 0 0-9-9' stroke='currentColor' strokeWidth='3' strokeLinecap='round' />
  </svg>
)

// styles
const styles = cva(
  [
    'relative flex w-full items-center gap-2 cursor-text border [&_svg]:shrink-0',
    // 150ms in on hover, 120ms out; the focus ring comes in with the border
    'transition-[background-color,border-color,box-shadow] duration-120 hover:duration-150',
    // focus: the border takes the state colour and a soft 3px ring grows around it
    'has-[input:focus-visible]:ring-3',
    // invalid wins over every state
    'data-invalid:border-error data-invalid:ring-error/20 data-invalid:has-[input:focus-visible]:border-error',
    'data-disabled:cursor-not-allowed data-disabled:opacity-60',
  ],
  {
    variants: {
      variant: {
        outline: 'bg-field-background shadow-xs',
        filled: 'bg-surface-secondary hover:bg-field-hover has-[input:focus-visible]:bg-field-focus',
      },
      // `state` colours the border while focused; `success`, `warning` and `info` also colour it at rest
      state: { default: null, brand: null, error: null, success: null, warning: null, info: null },
      size: {
        sm: 'h-7 px-2 text-sm [&_svg]:size-3.5',
        md: 'h-8 px-2.5 text-base [&_svg]:size-4',
        lg: 'h-9 px-3 text-base [&_svg]:size-4.5',
      },
      radius: {
        none: 'rounded-none',
        sm: 'rounded-sm',
        md: 'rounded-md',
        lg: 'rounded-lg',
        rounded: 'rounded-full',
      },
    },
    compoundVariants: [
      // a neutral field: a grey border that darkens on hover (outline), or none at all (filled)
      { variant: 'outline', state: ['default', 'brand'], class: 'border-separator-tertiary hover:not-data-invalid:not-has-[input:focus-visible]:border-foreground-muted' },
      { variant: 'filled', state: ['default', 'brand'], class: 'border-transparent' },

      // ─── state: default (dark in light mode, light in dark mode) ──────────────
      { state: 'default', class: 'has-[input:focus-visible]:border-eclipse ring-eclipse/15 dark:has-[input:focus-visible]:border-snow dark:ring-snow/20' },
      // ─── state: brand ─────────────────────────────────────────────────────────
      { state: 'brand', class: 'has-[input:focus-visible]:border-brand ring-brand/20' },
      // ─── states that also colour the resting border ───────────────────────────
      { state: 'error', class: 'border-error hover:not-has-[input:focus-visible]:border-error-hover ring-error/20' },
      { state: 'success', class: 'border-success hover:not-data-invalid:not-has-[input:focus-visible]:border-success-hover ring-success/20' },
      { state: 'warning', class: 'border-warning hover:not-data-invalid:not-has-[input:focus-visible]:border-warning-hover ring-warning/20' },
      { state: 'info', class: 'border-info hover:not-data-invalid:not-has-[input:focus-visible]:border-info-hover ring-info/20' },
    ],
    defaultVariants: {
      variant: 'outline',
      state: 'default',
      size: 'md',
      radius: 'none',
    },
  }
)
