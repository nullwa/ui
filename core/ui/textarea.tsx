'use client'

import { type ChangeEvent, type ComponentProps, type FC, type FocusEvent, type FormEvent, type Ref, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { tm, cva, type VariantProps } from '@/core/utils/tw-merge'

/**
 * // core/ui/textarea.tsx
 * Figma source: → Textarea;
 *
 * A field for more than one line of text, built like Input: a label, the field, and a hint or an error under it,
 * with the same variants, colour states, sizes, corners and validation.
 *
 * It grows with its text, from `rows` lines up to `maxRows`, then scrolls; turn that off with `autoResize={false}`
 * to get a drag handle instead. With `maxLength`, a counter sits under the field, turns amber near the limit,
 * and is read out as the last characters run out.
 */
const Textarea: FC<Props> = ({
  label,
  description,
  error,
  validate,
  autoResize = true,
  rows = 3,
  maxRows = 12,
  showCount,
  labels: labelsProp,
  variant,
  state,
  size,
  radius,
  id,
  required,
  disabled,
  maxLength,
  value,
  defaultValue,
  className,
  ref,
  onChange,
  onBlur,
  onInvalid,
  ...rest
}) => {
  const t = { ...LABELS, ...labelsProp }
  const autoId = useId()
  const fieldId = id ?? autoId
  const descriptionId = `${fieldId}-description`
  const messageId = `${fieldId}-message`
  const countId = `${fieldId}-count`

  const inner = useRef<HTMLTextAreaElement>(null)
  const setRefs = useCallback(
    (node: HTMLTextAreaElement | null) => {
      inner.current = node
      assignRef(ref, node)
    },
    [ref]
  )

  // ─── validation, as on Input: shown once the field was typed in and left, or the form was submitted ──
  const [message, setMessage] = useState<string>()
  const touched = useRef(false)

  // `validate` runs through setCustomValidity, so the form's own checks (and :invalid) see its result too
  const check = (el: HTMLTextAreaElement) => {
    if (validate) el.setCustomValidity(validate(el.value) ?? '')
    return el.validity.valid ? undefined : el.validationMessage
  }

  // keep the custom check current for values set from outside (a controlled `value`, a default, a reset)
  useEffect(() => {
    if (inner.current) check(inner.current)
  })

  // ─── the count: from the controlled value, or kept here ───────────────────────
  const [typed, setTyped] = useState(() => String(defaultValue ?? '').length)
  const count = value !== undefined ? String(value ?? '').length : typed
  const counting = !!maxLength && (showCount ?? true)
  const left = maxLength ? maxLength - count : 0
  // amber in the last tenth (at least the last 10 characters), red at the limit
  const near = counting && left <= Math.max(10, Math.round(maxLength! * 0.1))

  // ─── the height: the text's own, between `rows` and `maxRows` lines ───────────
  const fit = useCallback(() => {
    const el = inner.current
    if (!el || !autoResize) return
    const cs = getComputedStyle(el)
    const line = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.5
    const frame = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth)
    const lo = line * rows + frame
    const hi = maxRows ? line * Math.max(rows, maxRows) + frame : Infinity
    // measured from nothing, so it shrinks when lines go too
    el.style.height = '0px'
    const needed = el.scrollHeight + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth)
    el.style.height = `${Math.min(Math.max(needed, lo), hi)}px`
    // past `maxRows` it scrolls; under it, no scrollbar flickers in
    el.style.overflowY = needed > hi ? 'auto' : 'hidden'
  }, [autoResize, rows, maxRows])

  // on every value from outside, and when the width changes (the same text wraps onto other lines)
  useLayoutEffect(fit, [fit, value])
  useEffect(() => {
    const el = inner.current
    if (!el || !autoResize || typeof ResizeObserver === 'undefined') return
    let width = el.offsetWidth
    const observer = new ResizeObserver(() => {
      if (el.offsetWidth === width) return
      width = el.offsetWidth
      fit()
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [fit, autoResize])

  // a form reset clears the message, and the field starts over as untouched
  useEffect(() => {
    const form = inner.current?.form
    if (!form) return
    const reset = () => {
      touched.current = false
      setMessage(undefined)
      // the reset event fires before the value changes back
      setTimeout(() => {
        setTyped(inner.current?.value.length ?? 0)
        fit()
      })
    }
    form.addEventListener('reset', reset)
    return () => form.removeEventListener('reset', reset)
  }, [fit])

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const next = check(e.currentTarget)
    setTyped(e.currentTarget.value.length)
    fit()
    // once a message shows, it follows every keystroke, so it disappears the moment the value is right
    if (touched.current) setMessage(next)
    onChange?.(e)
  }

  const handleBlur = (e: FocusEvent<HTMLTextAreaElement>) => {
    // leaving an empty field you never typed in isn't a mistake yet
    if (e.currentTarget.value !== '') touched.current = true
    if (touched.current) setMessage(check(e.currentTarget))
    onBlur?.(e)
  }

  const handleInvalid = (e: FormEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget
    // show our message instead of the browser's bubble, and focus the first field that needs fixing
    e.preventDefault()
    touched.current = true
    setMessage(el.validationMessage)
    if (el.form?.querySelector(':invalid') === el) el.focus()
    onInvalid?.(e)
  }

  const shown = error ?? message
  const invalid = !!shown || rest['aria-invalid'] === true || rest['aria-invalid'] === 'true'
  const describedBy = [shown ? messageId : description && descriptionId, counting && countId, rest['aria-describedby']].filter(Boolean).join(' ') || undefined

  return (
    <div data-slot='textarea' className={tm('flex w-full flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={fieldId} className={tm('w-fit font-medium text-foreground-primary first-letter:uppercase', size === 'sm' ? 'text-sm' : 'text-base', disabled && 'opacity-60')}>
          {label}
          {required && (
            <span aria-hidden='true' className='ms-0.5 text-error-alt-foreground'>
              *
            </span>
          )}
        </label>
      )}

      <textarea
        ref={setRefs}
        id={fieldId}
        rows={rows}
        required={required}
        disabled={disabled}
        maxLength={maxLength}
        value={value}
        defaultValue={defaultValue}
        {...rest}
        data-invalid={invalid || undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onChange={handleChange}
        onBlur={handleBlur}
        onInvalid={handleInvalid}
        className={tm(
          styles({ variant, state, size, radius }),
          // growing on its own needs no handle; a fixed one can be dragged taller
          autoResize ? 'resize-none' : 'resize-y'
        )}
      />

      {(shown || description || counting) && (
        // the hint (or the error) on the left, the count on the right
        <div className='flex items-start justify-between gap-3'>
          {shown ?
            <p id={messageId} aria-live='polite' className={tm('flex items-start gap-1 text-error-alt-foreground', TEXT)}>
              <svg viewBox='0 0 16 16' fill='currentColor' aria-hidden='true' className='mt-[0.15em] size-[1.1em] shrink-0'>
                <path d='M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1Zm0 3.25a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0V5A.75.75 0 0 1 8 4.25ZM8 12a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z' />
              </svg>
              {shown}
            </p>
          : description ?
            <p id={descriptionId} className={tm('text-foreground-muted', TEXT)}>
              {description}
            </p>
          : <span />}

          {counting && (
            <span id={countId} className={tm('shrink-0 text-foreground-muted tabular-nums transition-colors duration-150', TEXT, near && 'text-warning-alt-foreground', left <= 0 && 'text-error-alt-foreground', disabled && 'opacity-60')}>
              {count}/{maxLength}
            </span>
          )}
        </div>
      )}

      {/* read out, never shown: how many characters are left, once they start running out */}
      {counting && (
        <span aria-live='polite' className='sr-only'>
          {near ?
            left <= 0 ?
              t.limitReached
            : t.charactersLeft(left)
          : ''}
        </span>
      )}
    </div>
  )
}
Textarea.displayName = 'Textarea'
export { Textarea }

// types
type Props = Omit<ComponentProps<'textarea'>, 'children'> &
  VariantProps<typeof styles> & {
    /** a hint under the field; an error message takes its place while there is one */
    description?: string
    /** an error from outside, such as the server's "Links aren't allowed"; shown and announced at once */
    error?: string
    /** your own rule: return a message to block the value, or nothing to accept it */
    validate?: (value: string) => string | undefined | null
    /** grows with the text, from `rows` to `maxRows` lines, then scrolls. Default `true`; `false` gives a drag handle */
    autoResize?: boolean
    /** the lines it shows at the least. Default 3 */
    rows?: number
    /** the lines it grows to before it scrolls, with `autoResize`. Default 12 */
    maxRows?: number
    /** the "42/500" count under the field; on by default when there's a `maxLength` */
    showCount?: boolean
    /** the words it reads out, for other languages */
    labels?: Partial<typeof LABELS>
  } & ({ label: string } | { 'label'?: undefined; 'aria-label': string } | { 'label'?: undefined; 'aria-labelledby': string }) // without a label it needs a name

// consts
/** the words read out as the limit nears, in English */
const LABELS = {
  limitReached: 'Character limit reached.',
  charactersLeft: (left: number) => `${left} character${left === 1 ? '' : 's'} left.`,
}
/** hint, error and count: a step under the field, as on Input */
const TEXT = 'text-sm'

// functions
const assignRef = <T,>(ref: Ref<T> | undefined, value: T | null) => {
  if (typeof ref === 'function') ref(value)
  else if (ref) ref.current = value
}

// styles
/** Input's field, taller: the same look, colours, focus ring and corners */
const styles = cva(
  [
    'block w-full min-w-0 border text-field-foreground outline-none placeholder:text-field-placeholder',
    // 150ms in on hover, 120ms out; the focus ring comes in with the border
    'transition-[background-color,border-color,box-shadow] duration-120 hover:duration-150',
    // focus: the border takes the state colour and a soft 3px ring grows around it
    'focus-visible:ring-3',
    // invalid wins over every state
    'data-invalid:border-error data-invalid:ring-error/20 data-invalid:focus-visible:border-error',
    'disabled:cursor-not-allowed disabled:opacity-60',
  ],
  {
    variants: {
      variant: {
        outline: 'bg-field-background shadow-xs',
        filled: 'bg-surface-secondary hover:bg-field-hover focus-visible:bg-field-focus',
      },
      // `state` colours the border while focused; `success`, `warning` and `info` also colour it at rest
      state: { default: null, brand: null, error: null, success: null, warning: null, info: null },
      size: {
        sm: 'px-2 py-1.5 text-sm',
        md: 'px-2.5 py-2 text-base',
        lg: 'px-3 py-2.5 text-base',
      },
      radius: {
        none: 'rounded-none',
        sm: 'rounded-sm',
        md: 'rounded-md',
        lg: 'rounded-lg',
      },
    },
    compoundVariants: [
      // a neutral field: a grey border that darkens on hover (outline), or none at all (filled)
      { variant: 'outline', state: ['default', 'brand'], class: 'border-separator-tertiary hover:not-data-invalid:not-focus-visible:border-foreground-muted' },
      { variant: 'filled', state: ['default', 'brand'], class: 'border-transparent' },
      // ─── state: default (dark in light mode, light in dark mode) ──────────────
      { state: 'default', class: 'focus-visible:border-eclipse ring-eclipse/15 dark:focus-visible:border-snow dark:ring-snow/20' },
      // ─── state: brand ─────────────────────────────────────────────────────────
      { state: 'brand', class: 'focus-visible:border-brand ring-brand/20' },
      // ─── states that also colour the resting border ───────────────────────────
      { state: 'error', class: 'border-error hover:not-focus-visible:border-error-hover ring-error/20' },
      { state: 'success', class: 'border-success hover:not-data-invalid:not-focus-visible:border-success-hover ring-success/20' },
      { state: 'warning', class: 'border-warning hover:not-data-invalid:not-focus-visible:border-warning-hover ring-warning/20' },
      { state: 'info', class: 'border-info hover:not-data-invalid:not-focus-visible:border-info-hover ring-info/20' },
    ],
    defaultVariants: {
      variant: 'outline',
      state: 'default',
      size: 'md',
      radius: 'none',
    },
  }
)
