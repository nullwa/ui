'use client'

import { type ComponentProps, type FC, type PointerEvent, type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import { FieldMessage } from '@/core/ui/field-message'
import { Label } from '@/core/ui/label'
import { tm, cva, type VariantProps } from '@/core/utils/tw-merge'
import { type FieldName, type FieldProps, useValidation } from '@/core/utils/validation'

/** #region Component */

/**
 * // core/ui/input.tsx
 * Figma source: → Input;
 *
 * A text field with a label, a hint, a prefix and a suffix, sized and rounded like a Button so they line up.
 *
 * Validation is the browser's own (`required`, `type='email'`, `min`, `pattern`…) plus an optional `validate`
 * function. The message shows under the field once the person has typed and left it, or tried to submit the form,
 * and clears as soon as the value is fixed. A `type='number'` field gets − and + buttons.
 *
 * @param props The label and its texts, the rule, the look, and every attribute of `<input>`.
 * @returns The field, with its label and the line under it.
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
  const t = { ...LABELS, ...labelsProp }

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

  const { inner, fieldId, message, invalid, field } = useValidation<HTMLInputElement>({
    ...rest,
    id,
    description,
    error,
    rule: validate && ((el) => validate(el.value)),
    showOn: 'leave',
    ref,
    onChange: (e) => {
      updateBounds(e.currentTarget)
      onChange?.(e)
    },
    onBlur,
    onInvalid,
    afterReset: updateBounds,
  })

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

  return (
    <div data-slot='input' className={tm('flex w-full flex-col gap-1.5', className)}>
      {label && (
        <Label htmlFor={fieldId} size={size} required={required} disabled={disabled}>
          {label}
        </Label>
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
          type={type}
          required={required}
          disabled={disabled}
          {...rest}
          {...field}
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

      <FieldMessage fieldId={fieldId} description={description} error={message} />
    </div>
  )
}
Input.displayName = 'Input'

export { Input }

/** #endregion */

/** #region Types */

/**
 * The input's props, and every attribute of `<input>`.
 */
type Props = Omit<ComponentProps<'input'>, 'prefix' | 'size' | 'children'> &
  VariantProps<typeof styles> &
  FieldProps<string> & {
    /**
     * An icon or text inside the field, before the value: a search icon, "https://".
     */
    prefix?: ReactNode
    /**
     * An icon, text or small button inside the field, after the value: "kg", a clear button.
     */
    suffix?: ReactNode
    /**
     * A spinner in place of the suffix, while a value is being checked.
     */
    loading?: boolean
    /**
     * − and + buttons on a `type='number'` field; on by default.
     */
    stepper?: boolean
    /**
     * The words shown or read out by screen readers; pass the ones to change, such as a translation.
     */
    labels?: Partial<typeof LABELS>
  } & FieldName

/** #endregion */

/** #region Constants */

/**
 * The words read out by screen readers, in English.
 * Pass `labels` to translate them.
 */
const LABELS = {
  /**
   * The spinner's name, while `loading`.
   */
  loading: 'Loading',
  /**
   * The − button of a number field.
   */
  decrease: 'Decrease',
  /**
   * The + button of a number field.
   */
  increase: 'Increase',
}

/** #endregion */

/** #region Styles */

/**
 * The prefix and the suffix.
 * Muted and never squeezed, with icons sized by the field.
 */
const AFFIX = 'flex shrink-0 items-center text-foreground-muted select-none'

/**
 * The field's frame, which holds the input, its prefix and suffix, and the stepper.
 */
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

/** #endregion */

/** #region Helpers */

/**
 * One end of the number stepper.
 * It isn't a tab stop: in the field, the arrow keys already step the value.
 *
 * @param props Its name, whether it's at its limit, what a press does, and the icon's path as `children`.
 * @returns The button.
 */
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

/**
 * The spinner shown while `loading`.
 *
 * @returns The icon.
 */
const Spinner = () => (
  <svg className='size-[1.15em] animate-spin' viewBox='0 0 24 24' fill='none' aria-hidden='true'>
    <circle cx='12' cy='12' r='9' stroke='currentColor' strokeWidth='3' opacity='.25' />
    <path d='M21 12a9 9 0 0 0-9-9' stroke='currentColor' strokeWidth='3' strokeLinecap='round' />
  </svg>
)

/** #endregion */
