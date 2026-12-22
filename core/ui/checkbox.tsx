'use client'

import { type ComponentProps, type FC } from 'react'
import { CARD, CARD_VARIANTS, type ChoiceName, type ChoiceProps, ChoiceText, FOCUS, INPUT, ROW, useChoice } from '@/core/utils/choice'
import { tm, cva, type VariantProps } from '@/core/utils/tw-merge'

/** #region Component */

/**
 * // core/ui/checkbox.tsx
 * Figma source: → Checkbox;
 *
 * A checkbox is a binary control that can be either checked or unchecked.
 * It can also be disabled, which prevents the user from interacting with it.
 *
 * A real <input type='checkbox'> sits invisibly over the box, so clicks, the keyboard,
 * forms and screen readers all work natively; the box only draws its state.
 *
 * @param props The label and its texts, the rule, the look, and every attribute of `<input>`.
 * @returns The control and its label.
 */
const Checkbox: FC<Props> = ({ label, description, error, validate, required, onChange, onInvalid, indeterminate = false, variant, placement, state, size, radius, id, className, ref, ...rest }) => {
  const { inputId, field, text } = useChoice({ ...rest, id, label, description, error, validate, onChange, onInvalid, indeterminate, ref })

  return (
    <label htmlFor={inputId} data-slot='checkbox' className={tm(root({ variant, placement, state, size, radius }), className)}>
      {/* one line tall, so the box stays centred on the first line of the label */}
      <span className='flex h-lh shrink-0 items-center'>
        {/* a card draws the focus ring around itself, so the box doesn't draw a second one */}
        <span className={tm(styles({ state, size, radius }), variant !== 'card' && FOCUS)}>
          <input
            type='checkbox'
            required={required}
            className={INPUT}
            {...rest}
            {...field}
          />
          <Tick />
          <Dash />
        </span>
      </span>

      <ChoiceText {...text} required={required} />
    </label>
  )
}
Checkbox.displayName = 'Checkbox'

export { Checkbox }

/** #endregion */

/** #region Types */

/**
 * The checkbox's props, and every attribute of `<input>`.
 */
type Props = Omit<ComponentProps<'input'>, 'type' | 'size' | 'children'> &
  VariantProps<typeof styles> &
  Pick<VariantProps<typeof root>, 'variant' | 'placement'> &
  ChoiceProps & {
    /**
     * A partly selected set.
     * Shows a dash and is announced as "mixed".
     */
    indeterminate?: boolean
  } & ChoiceName

/** #endregion */

/** #region Styles */

/**
 * The stroke of the tick and the dash.
 * The tick draws itself from the short leg to the long one (220ms), the dash from left to right (180ms). Unchecking wipes
 * the stroke back (120ms), then hides it so the round cap leaves no dot. With reduced motion both appear and disappear at once.
 */
const STROKE = 'opacity-0 [stroke-dasharray:1] [stroke-dashoffset:1] motion-safe:[transition:stroke-dashoffset_120ms_ease-in,opacity_0s_linear_120ms]'

/**
 * The row, plain or as a card.
 * `group/checkbox` lets the parts inside follow its hover.
 */
const root = cva(['group/checkbox', ROW], {
  variants: {
    variant: {
      default: 'w-fit',
      card: [
        ...CARD,
        // unchecked only: a checked card keeps its state border
        'hover:[&:not(:has(:checked,:indeterminate))]:border-separator-tertiary',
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
    ...CARD_VARIANTS,
    // a mixed card keeps the border of a checked one
    { variant: 'card', state: 'default', class: 'has-indeterminate:border-eclipse has-indeterminate:shadow-[inset_0_0_0_1px_var(--color-eclipse)] dark:has-indeterminate:border-snow dark:has-indeterminate:shadow-[inset_0_0_0_1px_var(--color-snow)]' },
    { variant: 'card', state: 'brand', class: 'has-indeterminate:border-brand has-indeterminate:shadow-[inset_0_0_0_1px_var(--color-brand)]' },
    { variant: 'card', state: 'error', class: 'has-indeterminate:border-error has-indeterminate:shadow-[inset_0_0_0_1px_var(--color-error)]' },
    { variant: 'card', state: 'success', class: 'has-indeterminate:border-success has-indeterminate:shadow-[inset_0_0_0_1px_var(--color-success)]' },
    { variant: 'card', state: 'warning', class: 'has-indeterminate:border-warning has-indeterminate:shadow-[inset_0_0_0_1px_var(--color-warning)]' },
    { variant: 'card', state: 'info', class: 'has-indeterminate:border-info has-indeterminate:shadow-[inset_0_0_0_1px_var(--color-info)]' },
    // an invalid card shows the error border while unchecked
    { variant: 'card', class: '[&:has([aria-invalid=true]):not(:has(:checked,:indeterminate))]:border-error' },
  ],
  defaultVariants: { variant: 'default', placement: 'start', state: 'default', size: 'md', radius: 'none' },
})

/**
 * The box.
 * Its mark's colour is set in every state, so a mark wiping back keeps it.
 */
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

/** #endregion */

/** #region Helpers */

/**
 * The tick of a checked box.
 * `pathLength={1}` lets one dash length draw the whole stroke, whatever its real length.
 *
 * @returns The icon.
 */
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

/**
 * The dash of a mixed box.
 *
 * @returns The icon.
 */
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

/** #endregion */
