import { type ChangeEvent, type FormEvent, type InputHTMLAttributes, type Ref, useCallback, useEffect, useId, useRef, useState } from 'react'

/** #region Types */

/**
 * The text and the rule of a control that is on or off.
 */
export type ChoiceProps = {
  /**
   * A muted line under the label, read out after it.
   * An error message takes its place while there is one.
   */
  description?: string
  /**
   * An error from outside, such as the server's.
   * Shown and announced at once.
   */
  error?: string
  /**
   * Your own rule, given whether it is on.
   * Return a message to block the form, or nothing to accept it.
   */
  validate?: (checked: boolean) => string | undefined | null
}

/**
 * The control's name: a `label`, or an `aria-label` when none is shown.
 */
export type ChoiceName = { label: string } | { 'label'?: undefined; 'aria-label': string }

/**
 * What {@link useChoice} reads from the control's props.
 */
type ChoiceOptions = ChoiceProps &
  Pick<InputHTMLAttributes<HTMLInputElement>, 'id' | 'onChange' | 'onInvalid' | 'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'aria-invalid'> & {
    /**
     * The text beside the control.
     */
    label?: string
    /**
     * Whether a checkbox is mixed: neither on nor off.
     */
    indeterminate?: boolean
    /**
     * The ref passed to the control, set along with its own.
     */
    ref?: Ref<HTMLInputElement>
  }

/**
 * The props of {@link ChoiceText}.
 */
type ChoiceTextProps = {
  /**
   * The text beside the control.
   */
  label?: string
  /**
   * The label's id, for the control's `aria-labelledby`.
   */
  labelId?: string
  /**
   * The muted line under the label.
   */
  description?: string
  /**
   * The description's id, for the control's `aria-describedby`.
   */
  descriptionId?: string
  /**
   * The error shown in place of the description.
   */
  message?: string
  /**
   * The error's id, for the control's `aria-describedby`.
   */
  messageId?: string
  /**
   * Puts a star after the label.
   */
  required?: boolean
}

/** #endregion */

/** #region Styles */

/**
 * The focus ring: 2px, 2px off the control, drawn at once.
 */
export const FOCUS = 'has-focus-visible:outline-2 has-focus-visible:outline-solid has-focus-visible:outline-offset-2 has-focus-visible:outline-foreground-primary'

/**
 * The real input, invisible over the drawn control.
 * Clicks, the keyboard, forms and screen readers all reach it natively.
 */
export const INPUT = 'peer absolute inset-0 m-0 size-full cursor-[inherit] appearance-none opacity-0'

/**
 * The row that holds the control and its text.
 */
export const ROW = 'inline-flex items-start gap-3 cursor-pointer select-none has-disabled:cursor-not-allowed has-disabled:opacity-60'

/**
 * The row as a card, with the focus ring around it.
 * Each control adds its own hover border, which shows only while it's off.
 */
export const CARD = ['w-full border border-border bg-surface shadow-xs', 'transition-[border-color,box-shadow] duration-120 hover:duration-150', FOCUS]

/**
 * A card's padding, corners and picked border, for `compoundVariants`.
 * The corners are one step rounder than the control's. Picked, it takes the state colour as a 2px border: 1px of border
 * plus a 1px inner ring, so nothing moves.
 *
 * Nothing here uses `:indeterminate`: it also matches every radio of a group with none picked.
 */
export const CARD_VARIANTS = [
  { variant: 'card', size: 'sm', class: 'gap-2.5 p-3' },
  { variant: 'card', size: 'md', class: 'gap-3 p-4' },
  { variant: 'card', size: 'lg', class: 'gap-3 p-5' },
  { variant: 'card', radius: 'none', class: 'rounded-none' },
  { variant: 'card', radius: 'sm', class: 'rounded-md' },
  { variant: 'card', radius: 'md', class: 'rounded-lg' },
  { variant: 'card', radius: 'lg', class: 'rounded-xl' },
  { variant: 'card', state: 'default', class: 'has-checked:border-eclipse has-checked:shadow-[inset_0_0_0_1px_var(--color-eclipse)] dark:has-checked:border-snow dark:has-checked:shadow-[inset_0_0_0_1px_var(--color-snow)]' },
  { variant: 'card', state: 'brand', class: 'has-checked:border-brand has-checked:shadow-[inset_0_0_0_1px_var(--color-brand)]' },
  { variant: 'card', state: 'error', class: 'has-checked:border-error has-checked:shadow-[inset_0_0_0_1px_var(--color-error)]' },
  { variant: 'card', state: 'success', class: 'has-checked:border-success has-checked:shadow-[inset_0_0_0_1px_var(--color-success)]' },
  { variant: 'card', state: 'warning', class: 'has-checked:border-warning has-checked:shadow-[inset_0_0_0_1px_var(--color-warning)]' },
  { variant: 'card', state: 'info', class: 'has-checked:border-info has-checked:shadow-[inset_0_0_0_1px_var(--color-info)]' },
] as const

/** #endregion */

/** #region Validation */

/**
 * Runs a checkbox or a switch: its ids, its names for screen readers, and its validation.
 * The browser's `required` and your `validate` rule both count. The message shows after a change or a submit, and a form
 * reset clears it.
 *
 * @param options The control's props that it reads.
 * @returns The parts of the control:
 * - `inputId`: the id the `<label>` points at.
 * - `field`: props for the input, to spread after its own.
 * - `text`: props for {@link ChoiceText}.
 */
export function useChoice(options: ChoiceOptions) {
  const { id, label, description, error, validate, onChange, onInvalid, indeterminate = false, ref } = options
  const autoId = useId()
  const inputId = id ?? autoId
  const inner = useRef<HTMLInputElement>(null)
  const setRefs = useCallback(
    (node: HTMLInputElement | null) => {
      inner.current = node
      assignRef(ref, node)
    },
    [ref]
  )

  // `indeterminate` has no HTML attribute: it can only be set on the element
  useEffect(() => {
    if (inner.current) inner.current.indeterminate = indeterminate
  }, [indeterminate])

  const [message, setMessage] = useState<string>()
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
    const reset = () => setMessage(undefined)
    form.addEventListener('reset', reset)
    return () => form.removeEventListener('reset', reset)
  }, [])
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setMessage(check(e.currentTarget))
    onChange?.(e)
  }
  const handleInvalid = (e: FormEvent<HTMLInputElement>) => {
    const el = e.currentTarget
    // our message instead of the browser's bubble, and focus on the first field to fix
    e.preventDefault()
    setMessage(el.validationMessage)
    if (el.form?.querySelector(':invalid') === el) el.focus()
    onInvalid?.(e)
  }

  const shown = error ?? message
  const labelId = label ? `${inputId}-label` : undefined
  const descriptionId = description ? `${inputId}-description` : undefined
  const messageId = `${inputId}-message`

  return {
    inputId,
    field: {
      'ref': setRefs,
      'id': inputId,
      'aria-labelledby': options['aria-label'] ? options['aria-labelledby'] : (labelId ?? options['aria-labelledby']),
      'aria-describedby': [shown ? messageId : descriptionId, options['aria-describedby']].filter(Boolean).join(' ') || undefined,
      'aria-invalid': shown ? true : options['aria-invalid'],
      'onChange': handleChange,
      'onInvalid': handleInvalid,
    },
    text: { label, labelId, description, descriptionId, message: shown, messageId },
  }
}

/** #endregion */

/** #region Text */

/**
 * The text beside a control: its label, and a description or an error under it.
 * It takes the free width, so in a card the text fills it and the control sits at the edge.
 *
 * @param props The texts and their ids.
 * @returns The text, or `null` when there is none.
 */
export const ChoiceText = ({ label, labelId, description, descriptionId, message, messageId, required }: ChoiceTextProps) => {
  if (!label && !description && !message) return null
  return (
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
      {message ?
        <span id={messageId} aria-live='polite' className='flex items-start gap-1 text-error-alt-foreground'>
          <ErrorIcon />
          {message}
        </span>
      : description && (
          <span id={descriptionId} className='text-foreground-muted'>
            {description}
          </span>
        )
      }
    </span>
  )
}

/**
 * The exclamation mark before an error.
 *
 * @returns The icon.
 */
export const ErrorIcon = () => (
  <svg viewBox='0 0 16 16' fill='currentColor' aria-hidden='true' className='mt-[0.15em] size-[1.1em] shrink-0'>
    <path d='M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1Zm0 3.25a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0V5A.75.75 0 0 1 8 4.25ZM8 12a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z' />
  </svg>
)

/** #endregion */

/** #region Helpers */

/**
 * Sets a ref of either kind.
 *
 * @param ref The ref: a function, an object, or none.
 * @param value The element, or `null` when it leaves the page.
 */
const assignRef = <T,>(ref: Ref<T> | undefined, value: T | null) => {
  if (typeof ref === 'function') ref(value)
  else if (ref) ref.current = value
}

/** #endregion */
