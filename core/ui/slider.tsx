'use client'

import { type ComponentProps, type FC, type KeyboardEvent, type PointerEvent, useEffect, useId, useRef, useState } from 'react'
import { tm, cva, type VariantProps } from '@/core/utils/tw-merge'

/**
 * // core/ui/slider.tsx
 * Figma source: → Slider;
 *
 * One bar, three jobs, set by `mode`:
 * - `progress`: shows how far a task has come; read-only. Without a value it loops, for work of unknown length.
 * - `slider`: one handle, to pick a value.
 * - `range`: two handles, to pick a span between them.
 *
 * Handles are role='slider' with the full keyboard (arrows, Page Up/Down, Home/End), and send their value
 * with a form through hidden inputs when given a `name`.
 */
const Slider: FC<Props> = (props) => {
  const {
    mode = 'slider',
    label,
    description,
    error,
    showValue,
    format,
    locale = 'en-US',
    min = 0,
    max = 100,
    step = 1,
    minDistance = 0,
    marks,
    value,
    defaultValue,
    onValueChange,
    onValueCommit,
    disabled,
    name,
    state,
    size,
    radius,
    className,
    'aria-label': ariaLabel,
    ...rest
  } = props as AllProps

  const id = useId()
  const labelId = `${id}-label`
  const noteId = `${id}-note`
  // a hint under the slider, or an error in its place
  const note =
    error ?
      <p id={noteId} aria-live='polite' className='flex items-start gap-1 text-sm text-error-alt-foreground'>
        <svg viewBox='0 0 16 16' fill='currentColor' aria-hidden='true' className='mt-[0.15em] size-[1.1em] shrink-0'>
          <path d='M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1Zm0 3.25a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0V5A.75.75 0 0 1 8 4.25ZM8 12a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z' />
        </svg>
        {error}
      </p>
    : description && (
        <p id={noteId} className='text-sm text-foreground-muted'>
          {description}
        </p>
      )
  const describedBy = error || description ? noteId : undefined
  const isProgress = mode === 'progress'
  const isRange = mode === 'range'

  // ─── values: one list for both slider (one value) and range (two) ──────────
  const controlled = value !== undefined
  const [own, setOwn] = useState<number[]>(() => toList(defaultValue, isRange, min, max))
  // always one value for a slider and two for a range, even when `mode` changes after the first render
  const values = isProgress ? [] : toList(controlled ? value : own, isRange, min, max)
  const latest = useRef(values)
  latest.current = values

  // a fixed locale by default, so the server and the browser write the same number
  const nf = new Intl.NumberFormat(locale, format)
  const show = (v: number) => nf.format(v)
  const ratio = (v: number) => (max === min ? 0 : clamp((v - min) / (max - min), 0, 1))

  const snap = (v: number) => {
    const stepped = Math.round((v - min) / step) * step + min
    // drop float noise from steps like 0.1
    const decimals = (String(step).split('.')[1] ?? '').length
    return clamp(Number(stepped.toFixed(decimals)), min, max)
  }

  const emit = (next: number[], callback: ((v: never) => void) | undefined) => (callback as ((v: number | [number, number]) => void) | undefined)?.(isRange ? [next[0], next[1]] : next[0])

  // moves one handle; a range keeps its handles in order and `minDistance` apart
  const move = (index: number, raw: number) => {
    const current = latest.current
    let v = snap(raw)
    if (isRange) v = index === 0 ? Math.min(v, current[1] - minDistance) : Math.max(v, current[0] + minDistance)
    if (v === current[index]) return current
    const next = [...current]
    next[index] = v
    latest.current = next
    if (!controlled) setOwn(next)
    emit(next, onValueChange)
    return next
  }

  // ─── pointer: press anywhere on the track, the nearest handle jumps there and follows ────
  const trackRef = useRef<HTMLDivElement>(null)
  const thumbRefs = useRef<(HTMLSpanElement | null)[]>([])
  const active = useRef<number | null>(null)
  const [dragging, setDragging] = useState(false)

  const valueAt = (clientX: number) => {
    const rect = trackRef.current!.getBoundingClientRect()
    const thumb = thumbRefs.current[0]?.offsetWidth ?? 0
    // handles stay inside the track, so the usable width is one handle narrower
    const p = clamp((clientX - rect.left - thumb / 2) / (rect.width - thumb), 0, 1)
    return min + p * (max - min)
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled || e.button !== 0) return
    e.preventDefault()
    const v = valueAt(e.clientX)
    const [a, b] = latest.current
    // the handle nearest the press; when both sit on one spot, the side pressed decides
    const index =
      !isRange ? 0
      : v < a ? 0
      : v > b ? 1
      : Math.abs(v - a) <= Math.abs(v - b) ? 0
      : 1
    active.current = index
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(true)
    move(index, v)
    thumbRefs.current[index]?.focus({ preventScroll: true })
  }

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (active.current === null) return
    move(active.current, valueAt(e.clientX))
  }

  const onPointerUp = () => {
    if (active.current === null) return
    active.current = null
    setDragging(false)
    emit(latest.current, onValueCommit)
  }

  // ─── keyboard on a handle ────────────────────────────────────────────────────
  const onKeyDown = (index: number) => (e: KeyboardEvent<HTMLSpanElement>) => {
    if (disabled) return
    const big = Math.max(step, (max - min) / 10)
    const now = latest.current[index]
    const target: Record<string, number> = {
      ArrowRight: now + (e.shiftKey ? big : step),
      ArrowUp: now + (e.shiftKey ? big : step),
      ArrowLeft: now - (e.shiftKey ? big : step),
      ArrowDown: now - (e.shiftKey ? big : step),
      PageUp: now + big,
      PageDown: now - big,
      Home: min,
      End: max,
    }
    if (!(e.key in target)) return
    e.preventDefault()
    const next = move(index, target[e.key])
    emit(next, onValueCommit)
  }

  // ─── progress with no value: a bar that sweeps across, from the Web Animations API ────
  const fillRef = useRef<HTMLDivElement>(null)
  const indeterminate = isProgress && (value === undefined || value === null)
  useEffect(() => {
    const el = fillRef.current
    if (!indeterminate || !el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const anim = el.animate([{ transform: 'translateX(-100%)' }, { transform: 'translateX(250%)' }], { duration: 1400, iterations: Infinity, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' })
    return () => anim.cancel()
  }, [indeterminate])

  // ─── the readout: "64%", "40", or "20 – 80" ─────────────────────────────────
  const progressValue = typeof value === 'number' ? value : null
  const readout =
    isProgress ?
      progressValue === null ? null
      : format ? show(progressValue)
      : `${Math.round(ratio(progressValue) * 100)}%`
    : values.map(show).join(' – ')

  const header = (label || showValue) && (
    <div className={tm('flex items-baseline justify-between gap-3', size === 'sm' ? 'text-sm' : 'text-base')}>
      {label && (
        <span id={labelId} className='font-medium text-foreground-primary first-letter:uppercase'>
          {label}
        </span>
      )}
      {showValue && readout !== null && <span className='ms-auto text-foreground-muted tabular-nums'>{readout}</span>}
    </div>
  )

  // ─── progress ────────────────────────────────────────────────────────────────
  if (isProgress) {
    return (
      <div data-slot='slider' data-mode='progress' className={tm('flex w-full flex-col gap-2', className)} {...rest}>
        {header}
        <div
          role='progressbar'
          aria-labelledby={label ? labelId : undefined}
          aria-label={label ? undefined : ariaLabel}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={progressValue ?? undefined}
          aria-valuetext={readout ?? undefined}
          aria-busy={indeterminate || undefined}
          aria-describedby={describedBy}
          className={track({ size, radius })}>
          <div
            ref={fillRef}
            className={tm(fill({ state }), 'inset-y-0 inset-s-0', indeterminate ? 'w-2/5 motion-reduce:w-full motion-reduce:opacity-40' : 'motion-safe:transition-[width] motion-safe:duration-300 motion-safe:ease-out')}
            style={indeterminate ? undefined : { width: `${ratio(progressValue!) * 100}%` }}
          />
        </div>
        {note}
      </div>
    )
  }

  // ─── slider and range ────────────────────────────────────────────────────────
  // a handle's left edge, and the track position under its centre
  const at = (v: number) => `calc((100% - var(--thumb)) * ${ratio(v)})`
  const centre = (v: number) => `calc((100% - var(--thumb)) * ${ratio(v)} + var(--thumb) / 2)`
  const from = isRange ? values[0] : min
  const to = isRange ? values[1] : values[0]
  const markList = (marks ?? []).map((m) => (typeof m === 'number' ? { value: m, label: undefined } : m))

  return (
    <div data-slot='slider' data-mode={mode} data-disabled={disabled || undefined} className={tm('flex w-full flex-col gap-2 data-disabled:opacity-60', className)} {...rest}>
      {header}

      <div ref={trackRef} data-dragging={dragging || undefined} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} className={area({ size, disabled: !!disabled })}>
        <div className={track({ size, radius })}>
          {/* one handle fills from the track's edge, a range from handle to handle; it glides on a click, but sticks to the pointer while dragging */}
          <div
            className={tm(fill({ state }), 'inset-y-0 motion-safe:transition-[left,width] motion-safe:duration-150 motion-safe:ease-out in-data-dragging:transition-none')}
            style={isRange ? { left: centre(from), width: `calc(${centre(to)} - ${centre(from)})` } : { left: 0, width: centre(to) }}
          />
        </div>

        {markList.map((m) => (
          <span key={m.value} aria-hidden='true' className={tm(MARK, m.value >= from && m.value <= to ? 'bg-white/60 dark:bg-eclipse/40' : 'bg-foreground-muted/50')} style={{ left: centre(m.value) }} />
        ))}

        {values.map((v, i) => (
          <span
            key={i}
            ref={(node) => {
              thumbRefs.current[i] = node
            }}
            role='slider'
            aria-describedby={describedBy}
            aria-invalid={error ? true : undefined}
            tabIndex={disabled ? -1 : 0}
            aria-labelledby={
              label ?
                isRange ?
                  `${labelId} ${id}-thumb-${i}`
                : labelId
              : undefined
            }
            aria-label={
              label ? undefined
              : isRange ?
                `${ariaLabel}, ${i === 0 ? 'minimum' : 'maximum'}`
              : ariaLabel
            }
            aria-valuemin={isRange && i === 1 ? values[0] : min}
            aria-valuemax={isRange && i === 0 ? values[1] : max}
            aria-valuenow={v}
            aria-valuetext={show(v)}
            aria-orientation='horizontal'
            aria-disabled={disabled || undefined}
            onKeyDown={onKeyDown(i)}
            className={thumb({ state, radius })}
            style={{ left: at(v) }}>
            {/* names each handle of a range for screen readers: "Price, minimum" */}
            {isRange && label && (
              <span id={`${id}-thumb-${i}`} className='sr-only'>
                {i === 0 ? 'minimum' : 'maximum'}
              </span>
            )}
          </span>
        ))}
      </div>

      {markList.some((m) => m.label) && (
        <div className={tm('relative h-lh text-foreground-muted', size === 'sm' ? 'text-xs' : 'text-sm', SIZE_VAR[size ?? 'md'])}>
          {markList.map(
            (m) =>
              m.label && (
                // the end captions line up with the track's ends instead of hanging past them
                <span
                  key={m.value}
                  className={tm('absolute whitespace-nowrap', m.value > min && m.value < max && '-translate-x-1/2')}
                  style={
                    m.value <= min ? { left: 0 }
                    : m.value >= max ?
                      { right: 0 }
                    : { left: centre(m.value) }
                  }>
                  {m.label}
                </span>
              )
          )}
        </div>
      )}

      {note}
      {name && values.map((v, i) => <input key={i} type='hidden' name={name} value={v} disabled={disabled} />)}
    </div>
  )
}
Slider.displayName = 'Slider'
export { Slider }

// types
type Look = VariantProps<typeof track> & VariantProps<typeof fill>

type Base = Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange' | 'children'> &
  Look & {
    /** a hint under the slider; an error takes its place while there is one */
    description?: string
    /** an error from outside, such as the server's; shown and announced at once */
    error?: string
    /** shows the value at the end of the label row: "64%", "40", "20 – 80" */
    showValue?: boolean
    /** how numbers are written, as Intl.NumberFormat options: { style: 'currency', currency: 'EUR' } */
    format?: Intl.NumberFormatOptions
    /** the locale numbers are written in; fixed, so the server and the browser agree */
    locale?: string
    min?: number
    max?: number
  } & ({ label: string } | { 'label'?: undefined; 'aria-label': string }) // without a label it needs aria-label

type Interactive = {
  step?: number
  disabled?: boolean
  /** sends the value with a form: one field, or two of the same name for a range */
  name?: string
  /** points on the track, with an optional caption under it */
  marks?: (number | { value: number; label?: string })[]
}

type Props = Base &
  (
    | {
        /** read-only progress; leave out `value` for work of unknown length */
        mode: 'progress'
        value?: number | null
      }
    | (Interactive & {
        /** one handle (the default) */
        mode?: 'slider'
        value?: number
        defaultValue?: number
        /** every change while dragging or pressing a key */
        onValueChange?: (value: number) => void
        /** once, when the handle is let go: the moment to save */
        onValueCommit?: (value: number) => void
      })
    | (Interactive & {
        /** two handles, for a span */
        mode: 'range'
        value?: [number, number]
        defaultValue?: [number, number]
        onValueChange?: (value: [number, number]) => void
        onValueCommit?: (value: [number, number]) => void
        /** the smallest gap the two handles keep */
        minDistance?: number
      })
  )

/** every prop of every mode, as optional: what the body reads */
type AllProps = Omit<Base, 'label' | 'aria-label'> &
  Interactive & {
    'mode'?: 'progress' | 'slider' | 'range'
    'label'?: string
    'aria-label'?: string
    'value'?: number | [number, number] | null
    'defaultValue'?: number | [number, number]
    'onValueChange'?: (value: never) => void
    'onValueCommit'?: (value: never) => void
    'minDistance'?: number
  }

// consts
/** the handle's size per slider size, read by the position maths */
const SIZE_VAR = { sm: '[--thumb:--spacing(3.5)]', md: '[--thumb:--spacing(4)]', lg: '[--thumb:--spacing(5)]' }

/** a small notch on the track */
const MARK = 'pointer-events-none absolute top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full'

// functions
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/**
 * Gives a slider one value and a range two, whatever it was handed: a single number becomes a range
 * from it to `max`, and a range given to a slider keeps its first value. Every value is kept within the track.
 */
const toList = (v: number | number[] | null | undefined, range: boolean, min: number, max: number): number[] => {
  const list = (
    Array.isArray(v) ? v
    : typeof v === 'number' ? [v]
    : [])
    .filter((n) => Number.isFinite(n))
    .map((n) => clamp(n, min, max))
  if (!range) return [list[0] ?? min]
  if (list.length >= 2) return [Math.min(list[0], list[1]), Math.max(list[0], list[1])]
  if (list.length === 1) return list[0] < max ? [list[0], max] : [min, list[0]]
  return [min, max]
}

// styles
/** the pressable area: as tall as the handle, so the thin track is easy to hit */
const area = cva('relative flex w-full items-center touch-none select-none', {
  variants: {
    size: { sm: `h-3.5 ${SIZE_VAR.sm}`, md: `h-4 ${SIZE_VAR.md}`, lg: `h-5 ${SIZE_VAR.lg}` },
    disabled: { true: 'cursor-not-allowed', false: 'cursor-pointer' },
  },
  defaultVariants: { size: 'md', disabled: false },
})

const track = cva('relative w-full overflow-hidden bg-separator-secondary', {
  variants: {
    size: { sm: 'h-1', md: 'h-1.5', lg: 'h-2' },
    radius: { none: 'rounded-none', sm: 'rounded-xs', md: 'rounded-sm', lg: 'rounded-md', rounded: 'rounded-full' },
  },
  defaultVariants: { size: 'md', radius: 'none' },
})

const fill = cva('absolute', {
  variants: {
    state: {
      default: 'bg-eclipse dark:bg-snow',
      brand: 'bg-brand',
      error: 'bg-error',
      success: 'bg-success',
      warning: 'bg-warning',
      info: 'bg-info',
    },
  },
  defaultVariants: { state: 'default' },
})

const thumb = cva(
  [
    'absolute top-1/2 size-(--thumb) -translate-y-1/2 border-2 bg-white shadow-sm',
    // hover and press: a soft halo of the state colour; focus: the 2px ring of every control
    'transition-[box-shadow,scale] duration-120 hover:duration-150',
    'motion-safe:in-data-dragging:focus:scale-110',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground-primary',
    'aria-disabled:shadow-none aria-disabled:hover:ring-0',
  ],
  {
    variants: {
      state: {
        default: 'border-eclipse hover:ring-4 ring-eclipse/15 dark:border-snow dark:ring-snow/20',
        brand: 'border-brand hover:ring-4 ring-brand/20',
        error: 'border-error hover:ring-4 ring-error/20',
        success: 'border-success hover:ring-4 ring-success/20',
        warning: 'border-warning hover:ring-4 ring-warning/20',
        info: 'border-info hover:ring-4 ring-info/20',
      },
      radius: { none: 'rounded-none', sm: 'rounded-xs', md: 'rounded-sm', lg: 'rounded-md', rounded: 'rounded-full' },
    },
    defaultVariants: { state: 'default', radius: 'none' },
  }
)
