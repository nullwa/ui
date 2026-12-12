'use client'

import { type ChangeEvent, type FC, type FormEvent, type KeyboardEvent, Fragment, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { tm, cva, type VariantProps } from '@/core/utils/tw-merge'

/**
 * // core/ui/date-picker.tsx
 * Figma source: → Date picker;
 *
 * A date field, built like Input: a label, the field, and a hint or an error under it. Type the date
 * (as the placeholder shows: MM/DD/YYYY in `en-US`), or open the calendar with the button or Alt+↓.
 * `mode='range'` picks an interval: two typed dates in one field, two months side by side, and a band
 * between the start and the end that follows the pointer while the end is being picked.
 *
 * Values are ISO date strings, `'2026-12-31'` (a range is `{ start, end }`), so they pass from a server component
 * and send as is with the form. Typed text is read when the field is left or Enter is pressed; text that isn't
 * a date, falls outside `min` and `max`, or ends before it starts, gets a message under the field, and the form
 * won't submit until it's fixed. The calendar follows the ARIA date picker pattern: the arrow keys move a day or
 * a week, Page Up and Page Down a month (with Shift, a year), Home and End the week, Enter picks, Escape closes.
 */
const DatePicker: FC<Props> = (props) => {
  const {
    mode = 'single',
    label,
    description,
    error,
    placeholder,
    variant,
    state,
    size,
    radius,
    id,
    name,
    value,
    defaultValue,
    onValueChange,
    min,
    max,
    locale = 'en-US',
    weekStartsOn,
    required,
    disabled,
    className,
    ...aria
  } = props as AllProps
  const isRange = mode === 'range'
  // one text field, or two (start and end); one month, or two side by side
  const fields = isRange ? [0, 1] : [0]
  const months = isRange ? 2 : 1

  const autoId = useId()
  const inputId = id ?? autoId
  const descriptionId = `${inputId}-description`
  const messageId = `${inputId}-message`
  const dialogId = `${inputId}-dialog`
  const titleId = (k: number) => `${inputId}-title-${k}`

  const root = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLDivElement>(null)
  const startRef = useRef<HTMLInputElement>(null)
  const endRef = useRef<HTMLInputElement>(null)
  const inputs = [startRef, endRef]
  const buttonRef = useRef<HTMLButtonElement>(null)
  const pop = useRef<HTMLDivElement>(null)

  const fmt = useMemo(() => formats(locale), [locale])
  const firstDay = weekStartsOn ?? fmt.weekStart
  const show = useCallback((iso: string | null) => (iso ? fmt.short(iso) : ''), [fmt])

  // ─── value: [start, end] inside (a single date leaves the end empty); the texts are what's typed ──
  const toPair = (v: AllProps['value']): Pair => (isRange ? [(v as DateRange | null | undefined)?.start ?? null, (v as DateRange | null | undefined)?.end ?? null] : [(v as string | null | undefined) ?? null, null])
  const controlled = value !== undefined
  const [own, setOwn] = useState<Pair>(() => toPair(defaultValue))
  const current = controlled ? toPair(value) : own
  const [texts, setTexts] = useState<[string, string]>(() => [show(current[0]), show(current[1])])
  const setTextAt = (i: number, t: string) => setTexts((ts) => (i === 0 ? [t, ts[1]] : [ts[0], t]))

  // a new date, from a pick or from outside, rewrites its own field in the field's format (and leaves the other alone)
  const shownFor = useRef<Pair>(current)
  useEffect(() => {
    const before = shownFor.current
    if (before[0] === current[0] && before[1] === current[1]) return
    shownFor.current = current
    setTexts((ts) => [before[0] === current[0] ? ts[0] : show(current[0]), before[1] === current[1] ? ts[1] : show(current[1])])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current[0], current[1], show])

  /** `at`: the field the change came from, so an unchanged date still gets its text tidied */
  const commit = (next: Pair, at?: number) => {
    if (next[0] === current[0] && next[1] === current[1]) {
      if (at !== undefined) setTextAt(at, show(next[at]))
      return
    }
    if (!controlled) setOwn(next)
    ;(onValueChange as ((v: unknown) => void) | undefined)?.(isRange ? { start: next[0], end: next[1] } : next[0])
  }

  // ─── validation, as on Input: shown once a field was typed in and left, or the form was submitted ──
  const [messages, setMessages] = useState<(string | undefined)[]>([])
  const touched = useRef([false, false])

  const problem = (values: string[], i: number) => {
    const t = values[i]?.trim() ?? ''
    if (t === '') return ''
    const iso = fmt.parse(t)
    if (!iso) return `Enter a date as ${fmt.pattern}.`
    if (min && iso < min) return `Pick a date on or after ${fmt.long(min)}.`
    if (max && iso > max) return `Pick a date on or before ${fmt.long(max)}.`
    if (i === 1) {
      const start = fmt.parse(values[0] ?? '')
      if (start && iso < start) return 'The end date can’t be before the start date.'
    }
    return ''
  }
  const domValues = () => inputs.map((r) => r.current?.value ?? '')
  // through setCustomValidity, so the form's own check (and :invalid) sees it too
  const check = (i: number) => {
    const el = inputs[i].current
    if (!el) return undefined
    el.setCustomValidity(problem(domValues(), i))
    return el.validity.valid ? undefined : el.validationMessage
  }
  useEffect(() => {
    fields.forEach(check)
  })
  // every touched field's message follows every keystroke, so it goes the moment the date is right
  const refresh = () => setMessages(fields.map((i) => (touched.current[i] ? check(i) : undefined)))

  // what the form sends and the calendar starts from: each typed date once it reads as one
  const drafts = [0, 1].map((i) => (problem(texts, i) === '' ? (fmt.parse(texts[i]) ?? null) : null))

  // a form reset clears the messages, and puts the default back
  useEffect(() => {
    const form = startRef.current?.form
    if (!form) return
    const reset = () => {
      touched.current = [false, false]
      setMessages([])
      setOpen(false)
      // the reset event fires before the values change back
      setTimeout(() => {
        const back = toPair(defaultValue)
        if (!controlled) setOwn(back)
        setTexts([show(back[0]), show(back[1])])
      })
    }
    form.addEventListener('reset', reset)
    return () => form.removeEventListener('reset', reset)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [controlled, defaultValue, show])

  // a field's text becomes its date when it reads as one; an emptied field clears it
  const read = (i: number) => {
    const values = domValues()
    const next: Pair = [...current]
    if (values[i].trim() === '') next[i] = null
    else if (problem(values, i) === '') next[i] = fmt.parse(values[i])!
    else return
    commit(next, i)
  }

  const handleChange = (i: number) => (e: ChangeEvent<HTMLInputElement>) => {
    setTextAt(i, e.target.value)
    refresh()
  }

  const handleBlur = (i: number) => () => {
    // leaving an empty field you never typed in isn't a mistake yet
    if (inputs[i].current?.value) touched.current[i] = true
    refresh()
    read(i)
  }

  const handleInvalid = (e: FormEvent<HTMLInputElement>) => {
    const el = e.currentTarget
    // our message instead of the browser's bubble, and focus on the first field to fix
    e.preventDefault()
    fields.forEach((i) => inputs[i].current === el && (touched.current[i] = true))
    refresh()
    if (el.form?.querySelector(':invalid') === el) el.focus()
  }

  const handleInputKeyDown = (i: number) => (e: KeyboardEvent<HTMLInputElement>) => {
    // Enter reads the date (and still submits the form); Alt+↓ opens the calendar, on this field's end of a range
    if (e.key === 'Enter') read(i)
    if (e.key === 'ArrowDown' && e.altKey) {
      e.preventDefault()
      openCalendar(i)
    }
  }

  // ─── the calendar ─────────────────────────────────────────────────────────────
  const [open, setOpen] = useState(false)
  // the first month shown
  const [view, setView] = useState('')
  // the day the keyboard is on
  const [focused, setFocused] = useState('')
  const [today, setToday] = useState('')
  // which way the months moved, so the days slide in from that side
  const [direction, setDirection] = useState(0)
  // a range: is the next pick its start (0) or its end (1)?
  const [picking, setPicking] = useState(0)
  // the day under the pointer, while the end is being picked
  const [hovered, setHovered] = useState<string | null>(null)
  const moveFocus = useRef(false)

  const start = drafts[0] ?? current[0]
  const end = drafts[1] ?? current[1]

  const openCalendar = (from = 0) => {
    if (disabled || open) return
    const now = todayISO()
    // a range with only a start, or opened from its end field, goes on to the end
    const pick = isRange && start && (from === 1 || !end) ? 1 : 0
    const at = (pick === 1 ? (end ?? start) : start) ?? clampISO(now, min, max)
    setToday(now)
    setPicking(pick)
    setFocused(at)
    setView(monthOf(at))
    setDirection(0)
    setHovered(null)
    moveFocus.current = true
    setOpen(true)
  }

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false)
    if (returnFocus) buttonRef.current?.focus({ preventScroll: true })
  }, [])

  // the months shown move only when the day leaves them
  const go = (to: string, focus = true) => {
    const m = monthOf(to)
    const last = addMonths(view, months - 1)
    const next =
      m < view ? m
      : m > last ? addMonths(m, -(months - 1))
      : view
    setDirection(Math.sign(next.localeCompare(view)))
    setView(next)
    setFocused(to)
    moveFocus.current = focus
  }

  // the month arrows: the view and the keyboard's day move together, without taking focus
  const shift = (by: number) => {
    setDirection(by)
    setView(addMonths(view, by))
    setFocused(addMonths(focused, by))
  }

  const inRange = (iso: string) => (!min || iso >= min) && (!max || iso <= max)

  const choose = (iso: string) => {
    if (!inRange(iso)) return
    setMessages([])
    if (!isRange) {
      commit([iso, null])
      return close(true)
    }
    // the start: picked first, or again when the day comes before it; the calendar stays open for the end
    if (picking === 0 || !start || iso < start) {
      commit([iso, null])
      setPicking(1)
      return
    }
    commit([start, iso])
    close(true)
  }

  const clear = () => {
    commit([null, null])
    setMessages([])
    if (!isRange) return close(true)
    setPicking(0)
  }

  const handleGridKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    // in a right-to-left page, ← goes forward
    const rtl = root.current && getComputedStyle(root.current).direction === 'rtl'
    const offset = (weekday(focused) - firstDay + 7) % 7
    const steps: Record<string, number> = { ArrowLeft: rtl ? 1 : -1, ArrowRight: rtl ? -1 : 1, ArrowUp: -7, ArrowDown: 7, Home: -offset, End: 6 - offset }
    let next: string
    if (e.key in steps) next = addDays(focused, steps[e.key])
    else if (e.key === 'PageUp' || e.key === 'PageDown') next = addMonths(focused, (e.key === 'PageUp' ? -1 : 1) * (e.shiftKey ? 12 : 1))
    else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      return choose(focused)
    } else return
    e.preventDefault()
    setHovered(null)
    go(next)
  }

  // ─── the popover: in the top layer, under the field, flipped up when there's no room ────
  const place = useCallback(() => {
    const el = pop.current
    const anchor = field.current
    if (!el || !anchor) return
    const a = anchor.getBoundingClientRect()
    const w = el.offsetWidth
    const h = el.offsetHeight
    const below = window.innerHeight - a.bottom - GAP - EDGE
    const up = below < h && a.top - GAP - EDGE > below
    el.style.left = `${Math.round(clamp(a.left, EDGE, window.innerWidth - w - EDGE))}px`
    el.style.top = `${Math.round(up ? a.top - GAP - h : a.bottom + GAP)}px`
    el.dataset.side = up ? 'top' : 'bottom'
  }, [])

  useLayoutEffect(() => {
    const el = pop.current
    if (!el) return
    if (open && !el.matches(':popover-open')) {
      el.showPopover()
      place()
    } else if (!open && el.matches(':popover-open')) el.hidePopover()
  }, [open, place])

  // the keyboard's day takes focus when it moves (not when a month arrow is clicked)
  useEffect(() => {
    if (!open || !moveFocus.current) return
    moveFocus.current = false
    pop.current?.querySelector<HTMLElement>(`[data-date="${focused}"]`)?.focus({ preventScroll: true })
  }, [open, focused])

  // while open: follow scrolling and resizing; a press outside closes it
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (!root.current?.contains(t) && !pop.current?.contains(t)) close(false)
    }
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    document.addEventListener('pointerdown', onDown)
    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [open, place, close])

  // ─── what the calendar shows ─────────────────────────────────────────────────
  const shown = view ? Array.from({ length: months }, (_, k) => addMonths(view, k)) : []
  // a range's end: the one picked, or, while the end is being picked, the day under the pointer (or the keyboard)
  const candidate = hovered ?? focused
  const tail =
    !isRange ? null
    : picking === 1 && start ?
      candidate >= start ?
        candidate
      : start
    : end

  // ─── the field ──────────────────────────────────────────────────────────────
  const message = error ?? messages.find(Boolean)
  const invalid = !!message
  const describedBy = [message ? messageId : description && descriptionId, aria['aria-describedby']].filter(Boolean).join(' ') || undefined
  const part = PARTS[size ?? 'md']
  const named = label ?? aria['aria-label'] ?? 'Dates'

  const trigger =
    isRange ?
      current[0] && current[1] ?
        `Change dates, ${fmt.long(current[0])} to ${fmt.long(current[1])}`
      : 'Choose dates'
    : current[0] ? `Change date, ${fmt.long(current[0])}`
    : 'Choose date'

  return (
    <div ref={root} data-slot='date-picker' data-mode={mode} className={tm('flex w-full flex-col gap-1.5', className)}>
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
        ref={field}
        data-open={open || undefined}
        data-invalid={invalid || undefined}
        data-disabled={disabled || undefined}
        className={tm(styles({ variant, state, size, radius }), 'pe-1')}
        // a click on the padding puts the cursor in the (first) field
        onMouseDown={(e) => {
          const t = e.target as HTMLElement
          if (t.tagName === 'INPUT' || t.closest('button')) return
          e.preventDefault()
          startRef.current?.focus()
        }}>
        {fields.map((i) => (
          <Fragment key={i}>
            {i === 1 && (
              <span aria-hidden='true' className='shrink-0 text-foreground-muted'>
                –
              </span>
            )}
            <input
              ref={inputs[i]}
              id={i === 0 ? inputId : `${inputId}-end`}
              type='text'
              inputMode='numeric'
              autoComplete='off'
              spellCheck={false}
              placeholder={placeholder ?? fmt.pattern}
              value={texts[i]}
              required={required}
              disabled={disabled}
              // a range's two fields say which end they are
              aria-label={
                isRange ? `${named}, ${i === 0 ? 'start' : 'end'}`
                : label ?
                  undefined
                : aria['aria-label']
              }
              aria-labelledby={label || isRange ? undefined : aria['aria-labelledby']}
              aria-invalid={!!messages[i] || !!error || undefined}
              aria-describedby={describedBy}
              onChange={handleChange(i)}
              onBlur={handleBlur(i)}
              onInvalid={handleInvalid}
              onKeyDown={handleInputKeyDown(i)}
              className={tm(
                'h-full min-w-0 flex-1 bg-transparent text-field-foreground tabular-nums outline-none placeholder:text-field-placeholder disabled:cursor-not-allowed',
                // two dates side by side: each as wide as its text (or 11ch where the browser can't size to it), so the dash sits between them
                isRange && 'w-[11ch] flex-none field-sizing-content supports-[field-sizing:content]:w-auto'
              )}
            />
          </Fragment>
        ))}

        <button
          ref={buttonRef}
          type='button'
          aria-label={trigger}
          aria-haspopup='dialog'
          aria-expanded={open}
          aria-controls={dialogId}
          disabled={disabled}
          onClick={() => (open ? close(true) : openCalendar())}
          className={tm(TRIGGER, part.trigger, corner({ radius }), 'ms-auto')}>
          <CalendarIcon />
        </button>
      </div>

      {message ?
        <p id={messageId} aria-live='polite' className='flex items-start gap-1 text-sm text-error-alt-foreground'>
          <svg viewBox='0 0 16 16' fill='currentColor' aria-hidden='true' className='mt-[0.15em] size-[1.1em] shrink-0'>
            <path d='M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1Zm0 3.25a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0V5A.75.75 0 0 1 8 4.25ZM8 12a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z' />
          </svg>
          {message}
        </p>
      : description && (
          <p id={descriptionId} className='text-sm text-foreground-muted'>
            {description}
          </p>
        )
      }

      {/* what the form sends: ISO dates, whatever the field's format; a range sends two values under one name */}
      {name && fields.map((i) => <input key={i} type='hidden' name={name} value={drafts[i] ?? ''} disabled={disabled} />)}

      <div
        ref={pop}
        id={dialogId}
        popover='manual'
        role='dialog'
        aria-label={isRange ? 'Choose dates' : 'Choose date'}
        data-slot='date-picker-popover'
        onKeyDown={(e) => {
          if (e.key !== 'Escape') return
          e.preventDefault()
          e.stopPropagation()
          close(true)
        }}
        // Tab out of the calendar closes it
        onBlur={(e) => {
          const to = e.relatedTarget as Node | null
          if (to && !pop.current?.contains(to) && !root.current?.contains(to)) close(false)
        }}
        className={popover({ radius, size })}>
        {open && focused && (
          <>
            <div onKeyDown={handleGridKeyDown} onPointerLeave={() => setHovered(null)} className={tm('flex flex-col', isRange && 'gap-4 sm:flex-row')}>
              {shown.map((month, k) => {
                const weeks = weeksOf(month, firstDay)
                return (
                  <div key={k} className='flex flex-col'>
                    <div className='flex items-center justify-between gap-2 pb-2'>
                      {/* the arrows sit on the outer edges: ‹ on the first month, › on the last */}
                      {k === 0 ?
                        <button type='button' aria-label='Previous month' disabled={!!min && addMonths(view, -1) < monthOf(min)} onClick={() => shift(-1)} className={tm(NAV, part.nav, corner({ radius }))}>
                          <ChevronIcon flip />
                        </button>
                      : <span aria-hidden='true' className={part.nav} />}
                      <div id={titleId(k)} aria-live='polite' className={tm('font-medium text-foreground-primary first-letter:uppercase', part.title)}>
                        {fmt.title(month)}
                      </div>
                      {k === months - 1 ?
                        <button type='button' aria-label='Next month' disabled={!!max && addMonths(view, months) > monthOf(max)} onClick={() => shift(1)} className={tm(NAV, part.nav, corner({ radius }))}>
                          <ChevronIcon />
                        </button>
                      : <span aria-hidden='true' className={part.nav} />}
                    </div>

                    <div role='grid' aria-labelledby={titleId(k)} aria-multiselectable={isRange || undefined} className='flex flex-col gap-0.5'>
                      <div role='row' className='grid grid-cols-7 gap-0.5'>
                        {weeks[0].map((d) => (
                          <div key={d} role='columnheader' aria-label={fmt.weekdayLong(d)} className={tm('flex items-center justify-center text-foreground-muted', part.weekday)}>
                            {fmt.weekdayShort(d)}
                          </div>
                        ))}
                      </div>

                      {/* the key remounts the weeks with each move, so they slide in from the side the months came from */}
                      <div
                        key={month}
                        role='rowgroup'
                        className={tm(
                          'flex flex-col gap-0.5 motion-safe:transition-[opacity,translate] motion-safe:duration-200 motion-safe:ease-out',
                          direction > 0 && 'motion-safe:starting:translate-x-2 motion-safe:starting:opacity-0',
                          direction < 0 && 'motion-safe:starting:-translate-x-2 motion-safe:starting:opacity-0'
                        )}>
                        {weeks.map((week) => (
                          // a range's band runs on unbroken: no gap between its days
                          <div key={week[0]} role='row' className={tm('grid grid-cols-7', isRange ? 'gap-x-0' : 'gap-0.5')}>
                            {week.map((d) => {
                              const outside = monthOf(d) !== month
                              // two months side by side: the days around each are left out, so no day shows twice
                              if (outside && isRange) return <div key={d} role='gridcell' />
                              const ends = isRange ? d === start || d === tail : d === (drafts[0] ?? current[0])
                              const band = !!(isRange && start && tail && d > start && d < tail)
                              const joined = !!(isRange && start && tail && tail > start)
                              return (
                                <div key={d} role='gridcell' aria-selected={isRange ? d === start || d === end || band : ends}>
                                  <button
                                    type='button'
                                    data-date={d}
                                    data-outside={outside || undefined}
                                    data-selected={ends || undefined}
                                    data-in-range={band || undefined}
                                    tabIndex={d === focused ? 0 : -1}
                                    aria-label={fmt.full(d)}
                                    aria-current={d === today ? 'date' : undefined}
                                    aria-disabled={!inRange(d) || undefined}
                                    onClick={() => choose(d)}
                                    onFocus={() => d !== focused && setFocused(d)}
                                    onPointerEnter={() => isRange && picking === 1 && setHovered(d)}
                                    className={tm(
                                      day({ state, size, radius }),
                                      // the band's ends join it: square on the inside
                                      joined && band && 'rounded-none',
                                      joined && d === start && 'rounded-e-none',
                                      joined && d === tail && 'rounded-s-none'
                                    )}>
                                    {Number(d.slice(8))}
                                  </button>
                                </div>
                              )
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className='mt-2 flex items-center justify-between gap-2 border-t border-border pt-2'>
              {isRange ?
                // what the next pick does, said where the eyes are (and read out)
                <span aria-live='polite' className={tm('text-foreground-muted', part.status)}>
                  {picking === 0 ? 'Pick the start date' : 'Pick the end date'}
                </span>
              : <button type='button' disabled={!inRange(today)} onClick={() => choose(today)} className={tm(TEXT_BUTTON, part.text, corner({ radius }))}>
                  Today
                </button>
              }
              {(current[0] || current[1]) && (
                <button type='button' onClick={clear} className={tm(TEXT_BUTTON, part.text, corner({ radius }))}>
                  Clear
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
DatePicker.displayName = 'DatePicker'
export { DatePicker }

// types
/** a range's two ends, as ISO dates; either is `null` until it's picked */
export type DateRange = { start: string | null; end: string | null }

type Pair = [string | null, string | null]

type Common = VariantProps<typeof styles> & {
  /** a hint under the field; an error message takes its place while there is one */
  'description'?: string
  /** an error from outside, such as the server's "No tables left that day"; shown and announced at once */
  'error'?: string
  /** the field's format by default: "MM/DD/YYYY" in `en-US` (both fields of a range) */
  'placeholder'?: string
  /** the (first) text field's id, which the label points at */
  'id'?: string
  /** sends the date with the form, as `2026-12-31`; a range sends two values under it, start then end */
  'name'?: string
  /** the earliest date that can be picked: `'2026-01-01'` */
  'min'?: string
  /** the latest date that can be picked */
  'max'?: string
  /** the field's format and the calendar's words: `'en-GB'` reads 31/12/2026. Default `'en-US'` */
  'locale'?: string
  /** the calendar's first column: 0 for Sunday, 1 for Monday. Default: the locale's */
  'weekStartsOn'?: number
  'required'?: boolean
  'disabled'?: boolean
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  'className'?: string
} & ({ label: string } | { 'label'?: undefined; 'aria-label': string } | { 'label'?: undefined; 'aria-labelledby': string }) // without a label it needs a name

type Props = Common &
  (
    | {
        /** one date (the default), or an interval with a start and an end */
        mode?: 'single'
        /** the date, controlled: `'2026-12-31'`, or `null` for none */
        value?: string | null
        /** the date to start with, uncontrolled */
        defaultValue?: string | null
        /** the new date, or `null` when the field is emptied */
        onValueChange?: (value: string | null) => void
      }
    | {
        mode: 'range'
        /** the interval, controlled: `{ start: '2026-12-18', end: '2026-12-22' }` */
        value?: DateRange | null
        /** the interval to start with, uncontrolled */
        defaultValue?: DateRange | null
        /** the new interval, on every change: after the start is picked, `end` is `null` until the end is */
        onValueChange?: (value: DateRange) => void
      }
  )

/** every prop of both modes, as optional: what the body reads */
type AllProps = Omit<Common, 'label' | 'aria-label'> & {
  'mode'?: 'single' | 'range'
  'label'?: string
  'aria-label'?: string
  'value'?: string | DateRange | null
  'defaultValue'?: string | DateRange | null
  'onValueChange'?: (value: never) => void
}

// consts
/** px between the field and the calendar */
const GAP = 4
/** px kept free between the calendar and the window edge */
const EDGE = 8

const PARTS = {
  sm: { trigger: 'size-5 [&_svg]:size-3.5', nav: 'size-7 [&_svg]:size-3.5', title: 'text-sm', weekday: 'h-6 text-xs', text: 'h-6 px-1.5 text-sm', status: 'px-1.5 text-xs' },
  md: { trigger: 'size-6 [&_svg]:size-4', nav: 'size-8 [&_svg]:size-4', title: 'text-base', weekday: 'h-7 text-sm', text: 'h-7 px-2 text-sm', status: 'px-2 text-sm' },
  lg: { trigger: 'size-7 [&_svg]:size-4.5', nav: 'size-9 [&_svg]:size-4.5', title: 'text-base', weekday: 'h-8 text-sm', text: 'h-8 px-2.5 text-base', status: 'px-2.5 text-sm' },
}

/** shared by the field's calendar button, the month buttons and Today/Clear: Button's ghost hover, press and focus ring */
const GHOST = [
  'cursor-pointer text-foreground-muted',
  'transition-[color,background-color,scale] duration-120 hover:bg-eclipse/10 hover:text-foreground-primary hover:duration-150 active:duration-90 dark:hover:bg-snow/10',
  'motion-safe:active:scale-95 motion-reduce:active:brightness-90',
  'focus-visible:text-foreground-primary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-current',
  'disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:active:scale-100',
].join(' ')
const TRIGGER = tm('flex shrink-0 items-center justify-center', GHOST, 'focus-visible:outline-offset-0')
const NAV = tm('flex shrink-0 items-center justify-center', GHOST)
const TEXT_BUTTON = tm('inline-flex items-center font-medium', GHOST, 'text-foreground-primary')

// functions
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/** dates are worked out in UTC, so no time zone or daylight-saving change can shift a day */
const toDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}
const toISO = (date: Date) => date.toISOString().slice(0, 10)
const weekday = (iso: string) => toDate(iso).getUTCDay()
const addDays = (iso: string, n: number) => {
  const d = toDate(iso)
  d.setUTCDate(d.getUTCDate() + n)
  return toISO(d)
}
/** keeps the day where it can: Jan 31 + 1 month is Feb 28 */
const addMonths = (iso: string, n: number) => {
  const d = toDate(iso)
  const dayOfMonth = d.getUTCDate()
  d.setUTCDate(1)
  d.setUTCMonth(d.getUTCMonth() + n)
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()
  d.setUTCDate(Math.min(dayOfMonth, last))
  return toISO(d)
}
/** today where the person is */
const todayISO = () => {
  const n = new Date()
  return toISO(new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())))
}
const monthOf = (iso: string) => `${iso.slice(0, 7)}-01`
/** six weeks from the first column on or before the 1st, so the calendar's height never jumps */
const weeksOf = (month: string, firstDay: number) => {
  const from = addDays(month, -((weekday(month) - firstDay + 7) % 7))
  return Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(from, w * 7 + d)))
}
const clampISO = (iso: string, min?: string, max?: string) =>
  min && iso < min ? min
  : max && iso > max ? max
  : iso

/** the locale's formats, its typed pattern and a reader for it */
function formats(locale: string) {
  const at = (options: Intl.DateTimeFormatOptions) => {
    const f = new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' })
    return (iso: string) => f.format(toDate(iso))
  }
  const numeric = new Intl.DateTimeFormat(locale, { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'UTC', numberingSystem: 'latn' })
  const parts = numeric.formatToParts(new Date(Date.UTC(2026, 11, 31)))
  const order = parts.filter((p) => p.type === 'year' || p.type === 'month' || p.type === 'day').map((p) => p.type)
  const pattern = parts
    .map((p) =>
      p.type === 'year' ? 'YYYY'
      : p.type === 'month' ? 'MM'
      : p.type === 'day' ? 'DD'
      : p.value
    )
    .join('')

  /** three numbers in the locale's order (any separators), or an ISO date; a two-digit year is 20xx */
  const parse = (text: string) => {
    const t = text.trim()
    const iso = /^\d{4}-\d{1,2}-\d{1,2}$/.test(t)
    const nums = t.match(/\d+/g)
    if (!nums || nums.length !== 3) return undefined
    const get = (k: string) => nums[(iso ? ['year', 'month', 'day'] : order).indexOf(k)]
    const ys = get('year')
    if (ys.length !== 4 && ys.length !== 2) return undefined
    const y = ys.length === 2 ? 2000 + Number(ys) : Number(ys)
    const m = Number(get('month'))
    const d = Number(get('day'))
    if (y < 1000 || m < 1 || m > 12 || d < 1 || d > new Date(Date.UTC(y, m, 0)).getUTCDate()) return undefined
    return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
  }

  return {
    pattern,
    parse,
    short: (iso: string) => numeric.format(toDate(iso)),
    long: at({ dateStyle: 'long' }),
    full: at({ weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
    title: at({ month: 'long', year: 'numeric' }),
    weekdayShort: at({ weekday: 'short' }),
    weekdayLong: at({ weekday: 'long' }),
    weekStart: firstDayOf(locale),
  }
}

/** the locale's first day of the week, where the browser knows it; else Sunday */
function firstDayOf(locale: string) {
  try {
    const l = new Intl.Locale(locale) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } }
    const info = l.getWeekInfo?.() ?? l.weekInfo
    if (info) return info.firstDay % 7
  } catch {}
  return 0
}

const CalendarIcon = () => (
  <svg viewBox='0 0 16 16' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
    <rect x='2.25' y='3.25' width='11.5' height='10.5' rx='1.5' />
    <path d='M2.25 6.75h11.5M5.25 1.75v3M10.75 1.75v3' />
  </svg>
)

const ChevronIcon = ({ flip }: { flip?: boolean }) => (
  <svg viewBox='0 0 16 16' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true' className={tm(flip && 'rotate-180', 'rtl:-scale-x-100')}>
    <path d='m6 4 4 4-4 4' />
  </svg>
)

// styles
/** the field: the same look, sizes and focus as Input */
const styles = cva(
  [
    'relative flex w-full items-center gap-2 border [&_svg]:shrink-0',
    // 150ms in on hover, 120ms out; the focus ring comes in with the border
    'transition-[background-color,border-color,box-shadow] duration-120 hover:duration-150',
    // focus (or an open calendar): the border takes the state colour and a soft 3px ring grows around it
    'has-focus-visible:ring-3 has-[input:focus]:ring-3 data-open:ring-3',
    // invalid wins over every state
    'data-invalid:border-error data-invalid:ring-error/20 data-invalid:has-[input:focus]:border-error',
    'data-disabled:cursor-not-allowed data-disabled:opacity-60',
  ],
  {
    variants: {
      variant: {
        outline: 'bg-field-background shadow-xs',
        filled: 'bg-surface-secondary hover:bg-field-hover has-[input:focus]:bg-field-focus data-open:bg-field-focus',
      },
      // `state` colours the border while focused; `success`, `warning` and `info` also colour it at rest
      state: { default: null, brand: null, error: null, success: null, warning: null, info: null },
      size: {
        sm: 'h-7 ps-2 text-sm',
        md: 'h-8 ps-2.5 text-base',
        lg: 'h-9 ps-3 text-base',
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
      { variant: 'outline', state: ['default', 'brand'], class: 'border-separator-tertiary hover:not-data-invalid:not-has-[input:focus]:not-data-open:border-foreground-muted' },
      { variant: 'filled', state: ['default', 'brand'], class: 'border-transparent' },
      // ─── state: default (dark in light mode, light in dark mode) ──────────────
      { state: 'default', class: 'has-[input:focus]:border-eclipse data-open:border-eclipse ring-eclipse/15 dark:has-[input:focus]:border-snow dark:data-open:border-snow dark:ring-snow/20' },
      // ─── state: brand ─────────────────────────────────────────────────────────
      { state: 'brand', class: 'has-[input:focus]:border-brand data-open:border-brand ring-brand/20' },
      // ─── states that also colour the resting border ───────────────────────────
      { state: 'error', class: 'border-error hover:not-has-[input:focus]:border-error-hover ring-error/20' },
      { state: 'success', class: 'border-success hover:not-data-invalid:not-has-[input:focus]:border-success-hover ring-success/20' },
      { state: 'warning', class: 'border-warning hover:not-data-invalid:not-has-[input:focus]:border-warning-hover ring-warning/20' },
      { state: 'info', class: 'border-info hover:not-data-invalid:not-has-[input:focus]:border-info-hover ring-info/20' },
    ],
    defaultVariants: { variant: 'outline', state: 'default', size: 'md', radius: 'none' },
  }
)

/** the calendar: Select's popover, sized by the field */
const popover = cva(
  [
    'fixed inset-auto m-0 border border-border bg-surface text-foreground-primary shadow-lg',
    // in: a 4px slide toward its place and a fade, 150ms; out: a fade, 100ms
    'opacity-100 transition-[opacity,translate,display,overlay] transition-discrete duration-100 open:duration-150',
    'starting:open:opacity-0 starting:open:data-[side=bottom]:-translate-y-1 starting:open:data-[side=top]:translate-y-1 not-open:opacity-0',
    'motion-reduce:transition-none',
  ],
  {
    variants: {
      size: { sm: 'p-2', md: 'p-2.5', lg: 'p-3' },
      // one step rounder than the days inside it
      radius: { none: 'rounded-none', sm: 'rounded-md', md: 'rounded-lg', lg: 'rounded-xl', rounded: 'rounded-xl' },
    },
    defaultVariants: { size: 'md', radius: 'none' },
  }
)

/** one day: ghost until hovered; the picked day (a range's two ends) is filled in the state colour, the days between tinted; today has a dot */
const day = cva(
  [
    'relative flex items-center justify-center text-foreground-primary tabular-nums select-none outline-none cursor-pointer',
    'transition-[background-color,color,scale] duration-120 not-data-selected:not-data-in-range:hover:bg-surface-secondary hover:duration-150 motion-safe:active:scale-95',
    'focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-eclipse dark:focus-visible:outline-snow',
    // the days around the month: there, but quiet
    'data-outside:not-data-selected:text-foreground-muted',
    'aria-[current=date]:font-semibold aria-[current=date]:after:absolute aria-[current=date]:after:bottom-[15%] aria-[current=date]:after:size-1 aria-[current=date]:after:rounded-full aria-[current=date]:after:bg-current',
    'aria-disabled:cursor-not-allowed aria-disabled:opacity-35 aria-disabled:hover:bg-transparent aria-disabled:active:scale-100',
  ],
  {
    variants: {
      state: {
        default: 'data-selected:bg-eclipse data-selected:text-snow data-in-range:bg-eclipse/8 dark:data-selected:bg-snow dark:data-selected:text-eclipse dark:data-in-range:bg-snow/12',
        brand: 'data-selected:bg-brand data-selected:text-brand-foreground data-in-range:bg-brand-alt data-in-range:text-brand-alt-foreground',
        error: 'data-selected:bg-error data-selected:text-error-foreground data-in-range:bg-error-alt data-in-range:text-error-alt-foreground',
        success: 'data-selected:bg-success data-selected:text-success-foreground data-in-range:bg-success-alt data-in-range:text-success-alt-foreground',
        warning: 'data-selected:bg-warning data-selected:text-warning-foreground data-in-range:bg-warning-alt data-in-range:text-warning-alt-foreground',
        info: 'data-selected:bg-info data-selected:text-info-foreground data-in-range:bg-info-alt data-in-range:text-info-alt-foreground',
      },
      size: { sm: 'size-7 text-sm', md: 'size-8 text-sm', lg: 'size-9 text-base' },
      radius: { none: 'rounded-none', sm: 'rounded-xs', md: 'rounded-sm', lg: 'rounded-md', rounded: 'rounded-full' },
    },
    defaultVariants: { state: 'default', size: 'md', radius: 'none' },
  }
)

/** inner corners: a step tighter than the field's, so they nest */
const corner = cva('', {
  variants: { radius: { none: 'rounded-none', sm: 'rounded-xs', md: 'rounded-sm', lg: 'rounded-md', rounded: 'rounded-full' } },
  defaultVariants: { radius: 'none' },
})
