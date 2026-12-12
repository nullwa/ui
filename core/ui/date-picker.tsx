'use client'

import { type ChangeEvent, type FC, type FormEvent, type KeyboardEvent, Fragment, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { tm, cva, type VariantProps } from '@/core/utils/tw-merge'

/**
 * // core/ui/date-picker.tsx
 * Figma source: → Date picker;
 *
 * A date and time field, built like Input: a label, the field, and a hint or an error under it. Type the value
 * (as the placeholder shows: MM/DD/YYYY and hh:mm AM in `en-US`), or open the picker with the button or Alt+↓.
 *
 * `type` sets what it holds, with the same values as the native inputs:
 * - `date` (the default): `'2026-12-31'`, picked from a calendar.
 * - `time`: `'14:30'`, picked from a list of times every `timeStep` minutes (any minute can be typed).
 * - `datetime`: `'2026-12-31T14:30'`: a date field and a time field side by side, a calendar and the times beside it.
 * `mode='range'` picks an interval of dates: two fields, two months side by side, and a band between the start
 * and the end that follows the pointer while the end is being picked.
 *
 * Values are ISO strings, so they pass from a server component and send as is with the form. Typed text is read
 * when a field is left or Enter is pressed; text that can't be read, falls outside `min` and `max`, or ends before
 * it starts, gets a message under the field, and the form won't submit until it's fixed. The calendar follows the
 * ARIA date picker pattern: the arrow keys move a day or a week, Page Up and Page Down a month (with Shift, a year),
 * Home and End the week, Enter picks, Escape closes. In the times, ↑ and ↓ move, Home and End go to the ends.
 */
const DatePicker: FC<Props> = (props) => {
  const {
    mode = 'single',
    type = 'date',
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
    timeStep = 30,
    locale = 'en-US',
    labels: labelsProp,
    weekStartsOn,
    required,
    disabled,
    className,
    ...aria
  } = props as AllProps
  const isRange = mode === 'range'
  // a range is always of dates
  const kind = isRange ? 'date' : type
  const hasDate = kind !== 'time'
  const hasTime = kind !== 'date'
  // what each text field holds: one date or time, a range's start and end, or a date and its time
  const kinds: Kind[] =
    isRange ? ['date', 'date']
    : kind === 'datetime' ? ['date', 'time']
    : [kind]
  const fields = kinds.map((_, i) => i)
  const months = isRange ? 2 : 1

  // `min` and `max` in the type's own format; a datetime's split into its date and its time
  const minDate = kind === 'time' ? undefined : min?.slice(0, 10)
  const maxDate = kind === 'time' ? undefined : max?.slice(0, 10)
  const minTime =
    kind === 'time' ? min
    : kind === 'datetime' ? min?.slice(11, 16) || undefined
    : undefined
  const maxTime =
    kind === 'time' ? max
    : kind === 'datetime' ? max?.slice(11, 16) || undefined
    : undefined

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
  const listRef = useRef<HTMLDivElement>(null)

  const fmt = useMemo(() => formats(locale), [locale])
  const t = { ...LABELS, ...labelsProp }
  const firstDay = weekStartsOn ?? fmt.weekStart
  const slots = useMemo(() => timesEvery(timeStep), [timeStep])
  // a field's text for its value, and its value for a text
  const show = useCallback(
    (i: number, v: string | null) =>
      !v ? ''
      : kinds[i] === 'time' ? fmt.time(v)
      : fmt.short(v),
    [fmt, kinds.join()]
  ) // eslint-disable-line react-hooks/exhaustive-deps
  const parseAt = (i: number, t: string) => (kinds[i] === 'time' ? fmt.parseTime(t) : fmt.parse(t))

  // ─── value: two parts inside (a date or time leaves the second empty); the texts are what's typed ──
  const toPair = (v: AllProps['value']): Pair => {
    if (isRange) return [(v as DateRange | null | undefined)?.start ?? null, (v as DateRange | null | undefined)?.end ?? null]
    const s = (v as string | null | undefined) ?? null
    if (kind === 'datetime') return s ? [s.slice(0, 10), s.slice(11, 16) || null] : [null, null]
    return [s, null]
  }
  const fromPair = (p: Pair) =>
    isRange ? { start: p[0], end: p[1] }
    : kind === 'datetime' ?
      p[0] && p[1] ?
        `${p[0]}T${p[1]}`
      : null
    : p[0]

  const controlled = value !== undefined
  const [own, setOwn] = useState<Pair>(() => toPair(defaultValue))
  // a datetime with only its date or its time: a controlled value can't carry half, so the half is kept here
  const [partial, setPartial] = useState<Pair>([null, null])
  const current: Pair =
    !controlled ? own
    : value != null ? toPair(value)
    : kind === 'datetime' ? partial
    : [null, null]
  const [texts, setTexts] = useState<[string, string]>(() => [show(0, current[0]), show(1, current[1])])
  const setTextAt = (i: number, t: string) => setTexts((ts) => (i === 0 ? [t, ts[1]] : [ts[0], t]))

  // a new value, from a pick or from outside, rewrites its own field in the field's format (and leaves the other alone)
  const shownFor = useRef<Pair>(current)
  useEffect(() => {
    const before = shownFor.current
    if (before[0] === current[0] && before[1] === current[1]) return
    shownFor.current = current
    setTexts((ts) => [before[0] === current[0] ? ts[0] : show(0, current[0]), before[1] === current[1] ? ts[1] : show(1, current[1])])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current[0], current[1], show])

  /** `at`: the field the change came from, so an unchanged value still gets its text tidied */
  const commit = (next: Pair, at?: number) => {
    if (next[0] === current[0] && next[1] === current[1]) {
      if (at !== undefined) setTextAt(at, show(at, next[at]))
      return
    }
    if (!controlled) setOwn(next)
    if (kind === 'datetime') setPartial(next)
    const before = fromPair(current)
    const after = fromPair(next)
    // a datetime changes only once both halves are in (or one goes)
    if (JSON.stringify(before) !== JSON.stringify(after)) (onValueChange as ((v: unknown) => void) | undefined)?.(after)
  }

  // ─── validation, as on Input: shown once a field was typed in and left, or the form was submitted ──
  const [messages, setMessages] = useState<(string | undefined)[]>([])
  const touched = useRef([false, false])

  /** a time's limits: a time field's own, or a datetime's on the first and last day */
  const timeLimits = (date: string | null | undefined) => ({
    lo: kind === 'time' || (date && date === minDate) ? minTime : undefined,
    hi: kind === 'time' || (date && date === maxDate) ? maxTime : undefined,
  })

  const problem = (values: string[], i: number) => {
    const text = values[i]?.trim() ?? ''
    if (text === '') return ''
    if (kinds[i] === 'time') {
      const v = fmt.parseTime(text)
      if (!v) return t.enterTime(fmt.timePattern)
      const { lo, hi } = timeLimits(kind === 'datetime' ? fmt.parse(values[0] ?? '') : null)
      if (lo && v < lo) return t.timeTooEarly(fmt.time(lo))
      if (hi && v > hi) return t.timeTooLate(fmt.time(hi))
      return ''
    }
    const iso = fmt.parse(text)
    if (!iso) return t.enterDate(fmt.pattern)
    if (minDate && iso < minDate) return t.dateTooEarly(fmt.long(minDate))
    if (maxDate && iso > maxDate) return t.dateTooLate(fmt.long(maxDate))
    if (isRange && i === 1) {
      const start = fmt.parse(values[0] ?? '')
      if (start && iso < start) return t.endBeforeStart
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
  // every touched field's message follows every keystroke, so it goes the moment the value is right
  const refresh = () => setMessages(fields.map((i) => (touched.current[i] ? check(i) : undefined)))

  // what the form sends and the picker starts from: each typed value once it reads as one
  const drafts = [0, 1].map((i) => (i < kinds.length && problem(texts, i) === '' ? (parseAt(i, texts[i]) ?? null) : null))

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
        setPartial([null, null])
        setTexts([show(0, back[0]), show(1, back[1])])
      })
    }
    form.addEventListener('reset', reset)
    return () => form.removeEventListener('reset', reset)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [controlled, defaultValue, show])

  // a field's text becomes its value when it reads as one; an emptied field clears it
  const read = (i: number) => {
    const values = domValues()
    const next: Pair = [...current]
    if (values[i].trim() === '') next[i] = null
    else if (problem(values, i) === '') next[i] = parseAt(i, values[i])!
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
    // Enter reads the value (and still submits the form); Alt+↓ opens the picker, at this field's part
    if (e.key === 'Enter') read(i)
    if (e.key === 'ArrowDown' && e.altKey) {
      e.preventDefault()
      openPicker(i)
    }
  }

  // ─── the picker ─────────────────────────────────────────────────────────────
  const [open, setOpen] = useState(false)
  // the first month shown
  const [view, setView] = useState('')
  // the day and the time the keyboard is on
  const [focused, setFocused] = useState('')
  const [focusedTime, setFocusedTime] = useState('')
  const [today, setToday] = useState('')
  // which way the months moved, so the days slide in from that side
  const [direction, setDirection] = useState(0)
  // a range: is the next pick its start (0) or its end (1)?
  const [picking, setPicking] = useState(0)
  // the day under the pointer, while a range's end is being picked
  const [hovered, setHovered] = useState<string | null>(null)
  // where focus goes after the next render: a day, a time, or nowhere (a month arrow keeps it)
  // what the calendar shows: the days, a year's months, or a page of twelve years
  const [level, setLevel] = useState<'days' | 'months' | 'years'>('days')
  // the year the months show, and where the keyboard is in the months (0–11) or the years (a year)
  const [panelYear, setPanelYear] = useState(0)
  const [panelFocus, setPanelFocus] = useState(0)
  const focusTarget = useRef<'day' | 'time' | 'cell' | null>(null)
  const [focusTick, setFocusTick] = useState(0)
  const focusNext = (target: 'day' | 'time' | 'cell') => {
    focusTarget.current = target
    setFocusTick((n) => n + 1)
  }

  const first = drafts[0] ?? current[0]
  const second = drafts[1] ?? current[1]
  // the date and the time the picker works on
  const dateValue = hasDate ? first : null
  const timeValue =
    kind === 'time' ? first
    : kind === 'datetime' ? second
    : null

  const dayOk = (iso: string) => (!minDate || iso >= minDate) && (!maxDate || iso <= maxDate)
  const timeOk = (t: string, date = dateValue) => {
    const { lo, hi } = timeLimits(date)
    return (!lo || t >= lo) && (!hi || t <= hi)
  }

  const openPicker = (from = 0) => {
    if (disabled || open) return
    const now = todayISO()
    setToday(now)
    if (hasDate) {
      // a range with only a start, or opened from its end field, goes on to the end
      const pick = isRange && first && (from === 1 || !second) ? 1 : 0
      const at = (pick === 1 ? (second ?? first) : dateValue) ?? clampISO(now, minDate, maxDate)
      setPicking(pick)
      setFocused(at)
      setView(monthOf(at))
      setDirection(0)
      setHovered(null)
      setLevel('days')
    }
    if (hasTime) setFocusedTime(nearest(slots, timeValue ?? nowTime()))
    focusNext(kind === 'time' || (kind === 'datetime' && from === 1) ? 'time' : 'day')
    setOpen(true)
  }

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false)
    if (returnFocus) buttonRef.current?.focus({ preventScroll: true })
  }, [])

  // the months shown move only when the day leaves them
  const go = (to: string) => {
    const m = monthOf(to)
    const last = addMonths(view, months - 1)
    const next =
      m < view ? m
      : m > last ? addMonths(m, -(months - 1))
      : view
    setDirection(Math.sign(next.localeCompare(view)))
    setView(next)
    setFocused(to)
    focusNext('day')
  }

  // the month arrows: the view and the keyboard's day move together, without taking focus
  const shift = (by: number) => {
    setDirection(by)
    setView(addMonths(view, by))
    setFocused(addMonths(focused, by))
  }

  // ─── months and years: the title opens a year's months, and the year opens a page of twelve years ────
  const monthOk = (y: number, m: number) => {
    const start = `${y}-${pad(m + 1)}-01`
    return (!minDate || addDays(addMonths(start, 1), -1) >= minDate) && (!maxDate || start <= maxDate)
  }
  const yearOk = (y: number) => (!minDate || `${y}-12-31` >= minDate) && (!maxDate || `${y}-01-01` <= maxDate)
  const yearOf = (iso: string) => Number(iso.slice(0, 4))
  const minYear = minDate ? yearOf(minDate) : -Infinity
  const maxYear = maxDate ? yearOf(maxDate) : Infinity

  const openMonths = (month: string) => {
    setPanelYear(yearOf(month))
    setPanelFocus(Number(month.slice(5, 7)) - 1)
    setLevel('months')
    focusNext('cell')
  }
  const openYears = () => {
    setPanelFocus(panelYear)
    setLevel('years')
    focusNext('cell')
  }
  const backToDays = () => {
    setLevel('days')
    focusNext('day')
  }

  // the month picked becomes the first month shown; the keyboard's day keeps its date where the month has it
  const chooseMonth = (m: number) => {
    if (!monthOk(panelYear, m)) return
    const start = `${panelYear}-${pad(m + 1)}-01`
    const length = Number(addDays(addMonths(start, 1), -1).slice(8))
    const to = clampISO(`${start.slice(0, 8)}${pad(Math.min(Number(focused.slice(8)), length))}`, minDate, maxDate)
    setDirection(Math.sign(start.localeCompare(view)))
    setView(start)
    setFocused(to)
    backToDays()
  }
  const chooseYear = (y: number) => {
    if (!yearOk(y)) return
    setPanelYear(y)
    setPanelFocus(Number(view.slice(5, 7)) - 1)
    setLevel('months')
    focusNext('cell')
  }

  const handlePanelKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const rtl = root.current && getComputedStyle(root.current).direction === 'rtl'
    const steps: Record<string, number> = { ArrowLeft: rtl ? 1 : -1, ArrowRight: rtl ? -1 : 1, ArrowUp: -3, ArrowDown: 3 }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      return level === 'months' ? chooseMonth(panelFocus) : chooseYear(panelFocus)
    }
    if (level === 'months') {
      // past December runs on into the next year, before January into the last
      let at = panelYear * 12 + panelFocus
      if (e.key in steps) at += steps[e.key]
      else if (e.key === 'Home') at = panelYear * 12
      else if (e.key === 'End') at = panelYear * 12 + 11
      else if (e.key === 'PageUp' || e.key === 'PageDown') at += (e.key === 'PageUp' ? -12 : 12) * (e.shiftKey ? 10 : 1)
      else return
      e.preventDefault()
      setPanelYear(Math.floor(at / 12))
      setPanelFocus(((at % 12) + 12) % 12)
    } else {
      const page = pageOf(panelFocus)
      let y = panelFocus
      if (e.key in steps) y += steps[e.key]
      else if (e.key === 'Home') y = page
      else if (e.key === 'End') y = page + 11
      else if (e.key === 'PageUp' || e.key === 'PageDown') y += e.key === 'PageUp' ? -12 : 12
      else return
      e.preventDefault()
      setPanelFocus(y)
    }
    focusNext('cell')
  }

  const chooseDay = (iso: string) => {
    if (!dayOk(iso)) return
    setMessages([])
    if (kind === 'datetime') {
      commit([iso, second])
      // with a time already in, the pick is done; without one, on to the times
      if (second) return close(true)
      setFocusedTime(nearest(slots, focusedTime))
      return focusNext('time')
    }
    if (!isRange) {
      commit([iso, null])
      return close(true)
    }
    // the start: picked first, or again when the day comes before it; the picker stays open for the end
    if (picking === 0 || !first || iso < first) {
      commit([iso, null])
      setPicking(1)
      return
    }
    commit([first, iso])
    close(true)
  }

  const chooseTime = (t: string) => {
    if (!timeOk(t)) return
    setMessages([])
    if (kind === 'time') {
      commit([t, null])
      return close(true)
    }
    commit([first, t])
    // a datetime closes once it has both; a time picked first sends you to the calendar
    if (first) close(true)
    else focusNext('day')
  }

  const now = () => {
    const t = nowTime()
    setMessages([])
    commit(
      kind === 'time' ? [t, null]
      : kind === 'datetime' ? [today, t]
      : [today, null]
    )
    close(true)
  }
  const nowOk =
    kind === 'time' ? timeOk(nowTime())
    : kind === 'datetime' ? dayOk(today) && timeOk(nowTime(), today)
    : dayOk(today)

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
      return chooseDay(focused)
    } else return
    e.preventDefault()
    setHovered(null)
    go(next)
  }

  const handleListKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const at = Math.max(0, slots.indexOf(focusedTime))
    // Page Up and Page Down jump an hour
    const hour = Math.max(1, Math.round(60 / timeStep))
    const to: Record<string, number> = { ArrowDown: at + 1, ArrowUp: at - 1, PageDown: at + hour, PageUp: at - hour, Home: 0, End: slots.length - 1 }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      return chooseTime(focusedTime)
    }
    if (!(e.key in to)) return
    e.preventDefault()
    setFocusedTime(slots[clamp(to[e.key], 0, slots.length - 1)])
    focusNext('time')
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
      // the chosen (or nearest) time sits in the middle of the list
      const list = listRef.current
      const slot = list?.querySelector<HTMLElement>('[tabindex="0"]')
      if (list && slot) list.scrollTop = slot.offsetTop - list.clientHeight / 2 + slot.offsetHeight / 2
    } else if (!open && el.matches(':popover-open')) el.hidePopover()
  }, [open, place])

  // focus follows the keyboard, and moves from the calendar to the times (and back) as a datetime is picked
  useEffect(() => {
    const target = focusTarget.current
    if (!open || !target) return
    focusTarget.current = null
    const el =
      target === 'day' ? pop.current?.querySelector<HTMLElement>(`[data-date="${focused}"]`)
      : target === 'cell' ? pop.current?.querySelector<HTMLElement>('[data-cell][tabindex="0"]')
      : listRef.current?.querySelector<HTMLElement>(`[data-time="${focusedTime}"]`)
    el?.focus({ preventScroll: true })
    if (target === 'time') el?.scrollIntoView({ block: 'nearest' })
  }, [open, focused, focusedTime, focusTick, level, panelYear, panelFocus])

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
    : picking === 1 && first ?
      candidate >= first ?
        candidate
      : first
    : second

  // ─── the field ──────────────────────────────────────────────────────────────
  const message = error ?? messages.find(Boolean)
  const invalid = !!message
  const describedBy = [message ? messageId : description && descriptionId, aria['aria-describedby']].filter(Boolean).join(' ') || undefined
  const part = PARTS[size ?? 'md']
  const named = label ?? aria['aria-label'] ?? (isRange ? t.dates : t.date)
  // a field of two parts names each: "Stay, start", "Meeting, time"
  const partName = (i: number) =>
    `${named}, ${
      isRange ?
        i === 0 ?
          t.start
        : t.end
      : i === 0 ? t.datePart
      : t.timePart
    }`

  const trigger =
    isRange ?
      current[0] && current[1] ?
        t.changeDates(fmt.long(current[0]), fmt.long(current[1]))
      : t.chooseDates
    : kind === 'time' ?
      current[0] ?
        t.changeTime(fmt.time(current[0]))
      : t.chooseTime
    : kind === 'datetime' ?
      current[0] && current[1] ?
        t.changeDateTime(fmt.long(current[0]), fmt.time(current[1]))
      : t.chooseDateTime
    : current[0] ? t.changeDate(fmt.long(current[0]))
    : t.chooseDate

  // what the form sends: ISO values, whatever the field shows
  const sent =
    isRange ? [drafts[0], drafts[1]]
    : kind === 'datetime' ? [drafts[0] && drafts[1] ? `${drafts[0]}T${drafts[1]}` : null]
    : [drafts[0]]

  return (
    <div ref={root} data-slot='date-picker' data-mode={mode} data-type={kind} className={tm('flex w-full flex-col gap-1.5', className)}>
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
            {i === 1 && isRange && (
              <span aria-hidden='true' className='shrink-0 text-foreground-muted'>
                –
              </span>
            )}
            <input
              ref={inputs[i]}
              id={i === 0 ? inputId : `${inputId}-${kinds[1] === 'time' ? 'time' : 'end'}`}
              type='text'
              inputMode={kinds[i] === 'date' ? 'numeric' : 'text'}
              autoComplete='off'
              spellCheck={false}
              placeholder={(kinds.length === 1 && placeholder) || (kinds[i] === 'time' ? fmt.timePattern : fmt.pattern)}
              value={texts[i]}
              required={required}
              disabled={disabled}
              aria-label={
                kinds.length > 1 ? partName(i)
                : label ?
                  undefined
                : aria['aria-label']
              }
              aria-labelledby={label || kinds.length > 1 ? undefined : aria['aria-labelledby']}
              aria-invalid={!!messages[i] || !!error || undefined}
              aria-describedby={describedBy}
              onChange={handleChange(i)}
              onBlur={handleBlur(i)}
              onInvalid={handleInvalid}
              onKeyDown={handleInputKeyDown(i)}
              className={tm(
                'h-full min-w-0 flex-1 bg-transparent text-field-foreground tabular-nums outline-none placeholder:text-field-placeholder disabled:cursor-not-allowed',
                // two parts side by side: each as wide as its text (or a fixed width where the browser can't size to it)
                kinds.length > 1 && 'flex-none field-sizing-content supports-[field-sizing:content]:w-auto',
                kinds.length > 1 && (kinds[i] === 'time' ? 'w-[9ch]' : 'w-[11ch]')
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
          onClick={() => (open ? close(true) : openPicker())}
          className={tm(TRIGGER, part.trigger, corner({ radius }), 'ms-auto')}>
          {kind === 'time' ?
            <ClockIcon />
          : <CalendarIcon />}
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

      {/* a range sends two values under one name, start then end */}
      {name && sent.map((v, i) => <input key={i} type='hidden' name={name} value={v ?? ''} disabled={disabled} />)}

      <div
        ref={pop}
        id={dialogId}
        popover='manual'
        role='dialog'
        aria-label={
          isRange ? t.chooseDates
          : kind === 'time' ?
            t.chooseTime
          : kind === 'datetime' ?
            t.chooseDateTime
          : t.chooseDate
        }
        data-slot='date-picker-popover'
        onKeyDown={(e) => {
          if (e.key !== 'Escape') return
          e.preventDefault()
          e.stopPropagation()
          // in the months or the years, Escape goes back to the days first
          if (level !== 'days') return backToDays()
          close(true)
        }}
        // Tab out of the picker closes it
        onBlur={(e) => {
          const to = e.relatedTarget as Node | null
          if (to && !pop.current?.contains(to) && !root.current?.contains(to)) close(false)
        }}
        className={popover({ radius, size })}>
        {open && (focused || !hasDate) && (
          <>
            <div className={tm('flex', isRange ? 'flex-col gap-4 sm:flex-row' : 'gap-3')}>
              {hasDate && (
                <div className='relative'>
                  <div
                    onKeyDown={handleGridKeyDown}
                    onPointerLeave={() => setHovered(null)}
                    // the months and years lie over the days, which keep the picker's size
                    inert={level !== 'days'}
                    className={tm('flex flex-col', isRange && 'gap-4 sm:flex-row', level !== 'days' && 'invisible')}>
                    {shown.map((month, k) => {
                      const weeks = weeksOf(month, firstDay)
                      return (
                        <div key={k} className='flex flex-col'>
                          <div className='flex items-center justify-between gap-2 pb-2'>
                            {/* the arrows sit on the outer edges: ‹ on the first month, › on the last */}
                            {k === 0 ?
                              <button type='button' aria-label={t.previousMonth} disabled={!!minDate && addMonths(view, -1) < monthOf(minDate)} onClick={() => shift(-1)} className={tm(NAV, part.nav, corner({ radius }))}>
                                <ChevronIcon flip />
                              </button>
                            : <span aria-hidden='true' className={part.nav} />}
                            {/* the title opens the months, to jump far without clicking through them */}
                            <button type='button' aria-label={t.chooseMonth(fmt.title(month))} onClick={() => openMonths(month)} className={tm(TITLE_BUTTON, part.navHeight, part.title, corner({ radius }))}>
                              <span id={titleId(k)} aria-live='polite' className='first-letter:uppercase'>
                                {fmt.title(month)}
                              </span>
                              <span className='rotate-90 opacity-60 [&_svg]:size-3'>
                                <ChevronIcon />
                              </span>
                            </button>
                            {k === months - 1 ?
                              <button type='button' aria-label={t.nextMonth} disabled={!!maxDate && addMonths(view, months) > monthOf(maxDate)} onClick={() => shift(1)} className={tm(NAV, part.nav, corner({ radius }))}>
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
                                    const ends = isRange ? d === first || d === tail : d === dateValue
                                    const band = !!(isRange && first && tail && d > first && d < tail)
                                    const joined = !!(isRange && first && tail && tail > first)
                                    return (
                                      <div key={d} role='gridcell' aria-selected={isRange ? d === first || d === second || band : ends}>
                                        <button
                                          type='button'
                                          data-date={d}
                                          data-outside={outside || undefined}
                                          data-selected={ends || undefined}
                                          data-in-range={band || undefined}
                                          tabIndex={d === focused ? 0 : -1}
                                          aria-label={fmt.full(d)}
                                          aria-current={d === today ? 'date' : undefined}
                                          aria-disabled={!dayOk(d) || undefined}
                                          onClick={() => chooseDay(d)}
                                          onFocus={() => d !== focused && setFocused(d)}
                                          onPointerEnter={() => isRange && picking === 1 && setHovered(d)}
                                          className={tm(
                                            day({ state, size, radius }),
                                            // the band's ends join it: square on the inside
                                            joined && band && 'rounded-none',
                                            joined && d === first && 'rounded-e-none',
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

                  {level !== 'days' && (
                    <div onKeyDown={handlePanelKeyDown} className='absolute inset-0 flex flex-col'>
                      <div className='flex items-center justify-between gap-2 pb-2'>
                        <button
                          type='button'
                          aria-label={level === 'months' ? t.previousYear : t.previousYears}
                          disabled={level === 'months' ? panelYear - 1 < minYear : pageOf(panelFocus) - 1 < minYear}
                          onClick={() => (level === 'months' ? setPanelYear(panelYear - 1) : setPanelFocus(panelFocus - 12))}
                          className={tm(NAV, part.nav, corner({ radius }))}>
                          <ChevronIcon flip />
                        </button>
                        {level === 'months' ?
                          <button type='button' aria-label={t.chooseYear(panelYear)} onClick={openYears} className={tm(TITLE_BUTTON, part.navHeight, part.title, corner({ radius }))}>
                            <span aria-live='polite'>{fmt.year(panelYear)}</span>
                            <span className='rotate-90 opacity-60 [&_svg]:size-3'>
                              <ChevronIcon />
                            </span>
                          </button>
                        : <span aria-live='polite' className={tm('flex items-center font-medium text-foreground-primary tabular-nums', part.navHeight, part.title)}>
                            {fmt.year(pageOf(panelFocus))} – {fmt.year(pageOf(panelFocus) + 11)}
                          </span>
                        }
                        <button
                          type='button'
                          aria-label={level === 'months' ? t.nextYear : t.nextYears}
                          disabled={level === 'months' ? panelYear + 1 > maxYear : pageOf(panelFocus) + 12 > maxYear}
                          onClick={() => (level === 'months' ? setPanelYear(panelYear + 1) : setPanelFocus(panelFocus + 12))}
                          className={tm(NAV, part.nav, corner({ radius }))}>
                          <ChevronIcon />
                        </button>
                      </div>

                      <div role='grid' aria-label={level === 'months' ? `Months, ${panelYear}` : 'Years'} className='grid flex-1 grid-rows-4 gap-1'>
                        {[0, 1, 2, 3].map((r) => (
                          <div key={r} role='row' className='grid grid-cols-3 gap-1'>
                            {[0, 1, 2].map((c) => {
                              const i = r * 3 + c
                              const picked = dateValue ?? first
                              if (level === 'months') {
                                const iso = `${panelYear}-${pad(i + 1)}-01`
                                const isPicked = !!picked && monthOf(picked) === iso
                                return (
                                  <div key={i} role='gridcell' aria-selected={isPicked} className='flex items-center'>
                                    <button
                                      type='button'
                                      data-cell
                                      data-selected={isPicked || undefined}
                                      tabIndex={i === panelFocus ? 0 : -1}
                                      aria-label={fmt.title(iso)}
                                      aria-current={!!today && monthOf(today) === iso ? 'date' : undefined}
                                      aria-disabled={!monthOk(panelYear, i) || undefined}
                                      onClick={() => chooseMonth(i)}
                                      onFocus={() => i !== panelFocus && setPanelFocus(i)}
                                      className={pick({ state, size, radius })}>
                                      {fmt.monthShort(iso)}
                                    </button>
                                  </div>
                                )
                              }
                              const y = pageOf(panelFocus) + i
                              const isPicked = !!picked && yearOf(picked) === y
                              return (
                                <div key={i} role='gridcell' aria-selected={isPicked} className='flex items-center'>
                                  <button
                                    type='button'
                                    data-cell
                                    data-selected={isPicked || undefined}
                                    tabIndex={y === panelFocus ? 0 : -1}
                                    aria-current={!!today && yearOf(today) === y ? 'date' : undefined}
                                    aria-disabled={!yearOk(y) || undefined}
                                    onClick={() => chooseYear(y)}
                                    onFocus={() => y !== panelFocus && setPanelFocus(y)}
                                    className={pick({ state, size, radius })}>
                                    {fmt.year(y)}
                                  </button>
                                </div>
                              )
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {hasTime && (
                // beside a calendar, the times are as tall as it is and scroll; alone, they get a height of their own
                <div className={tm('flex flex-col', kind === 'datetime' && 'border-s border-border ps-3')}>
                  {kind === 'datetime' && (
                    <div className={tm('flex shrink-0 items-center justify-center pb-2 font-medium text-foreground-primary', part.title)}>
                      <span className={tm('flex items-center', part.navHeight)}>{t.time}</span>
                    </div>
                  )}
                  <div className={tm('relative', kind === 'datetime' ? tm('min-h-0 flex-1', part.listWidth) : part.list)}>
                    <div
                      ref={listRef}
                      role='listbox'
                      aria-label={t.time}
                      onKeyDown={handleListKeyDown}
                      // a 2px inset, so a focused time's ring isn't cut by the scroll edge
                      className='absolute inset-0 flex flex-col gap-0.5 overflow-y-auto overscroll-contain p-0.5 scrollbar-thin'>
                      {slots.map((t) => (
                        <button
                          key={t}
                          type='button'
                          role='option'
                          data-time={t}
                          data-selected={t === timeValue || undefined}
                          aria-selected={t === timeValue}
                          aria-disabled={!timeOk(t) || undefined}
                          tabIndex={t === focusedTime ? 0 : -1}
                          onClick={() => chooseTime(t)}
                          onFocus={() => t !== focusedTime && setFocusedTime(t)}
                          className={slot({ state, size, radius })}>
                          {fmt.time(t)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className='mt-2 flex items-center justify-between gap-2 border-t border-border pt-2'>
              {isRange ?
                // what the next pick does, said where the eyes are (and read out)
                <span aria-live='polite' className={tm('text-foreground-muted', part.status)}>
                  {picking === 0 ? t.pickStart : t.pickEnd}
                </span>
              : <button type='button' disabled={!nowOk} onClick={now} className={tm(TEXT_BUTTON, part.text, corner({ radius }))}>
                  {kind === 'date' ? t.today : t.now}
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

type Kind = 'date' | 'time' | 'datetime'
type Pair = [string | null, string | null]

type Common = VariantProps<typeof styles> & {
  /** a hint under the field; an error message takes its place while there is one */
  'description'?: string
  /** an error from outside, such as the server's "No tables left that day"; shown and announced at once */
  'error'?: string
  /** shown while a one-part field is empty; the format by default: "MM/DD/YYYY", "hh:mm AM" in `en-US` */
  'placeholder'?: string
  /** the (first) text field's id, which the label points at */
  'id'?: string
  /** sends the value with the form, as `2026-12-31`, `14:30` or `2026-12-31T14:30`; a range sends two values under it, start then end */
  'name'?: string
  /** the earliest value that can be picked, in the type's format: `'2026-01-01'`, `'09:00'`, `'2026-01-01T09:00'` */
  'min'?: string
  /** the latest value that can be picked */
  'max'?: string
  /** the field's format and the picker's words: `'en-GB'` reads 31/12/2026 and 14:30. Default `'en-US'` */
  'locale'?: string
  /** the words read out by screen readers; pass the ones to change, such as a translation */
  'labels'?: Partial<typeof LABELS>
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
        /** one value (the default), or an interval of dates with a start and an end */
        mode?: 'single'
        /** what it holds, as the native inputs: `date` (`'2026-12-31'`), `time` (`'14:30'`), or `datetime` (`'2026-12-31T14:30'`). Default `date` */
        type?: Kind
        /** the value, controlled, in the type's format, or `null` for none */
        value?: string | null
        /** the value to start with, uncontrolled */
        defaultValue?: string | null
        /** the new value, or `null` when it's emptied; a datetime's comes once it has both its date and its time */
        onValueChange?: (value: string | null) => void
        /** minutes between the times in the list. Default 30 */
        timeStep?: number
      }
    | {
        mode: 'range'
        /** a range is of dates */
        type?: 'date'
        /** the interval, controlled: `{ start: '2026-12-18', end: '2026-12-22' }` */
        value?: DateRange | null
        /** the interval to start with, uncontrolled */
        defaultValue?: DateRange | null
        /** the new interval, on every change: after the start is picked, `end` is `null` until the end is */
        onValueChange?: (value: DateRange) => void
        timeStep?: undefined
      }
  )

/** every prop of both modes, as optional: what the body reads */
type AllProps = Omit<Common, 'label' | 'aria-label'> & {
  'mode'?: 'single' | 'range'
  'type'?: Kind
  'label'?: string
  'aria-label'?: string
  'value'?: string | DateRange | null
  'defaultValue'?: string | DateRange | null
  'onValueChange'?: (value: never) => void
  'timeStep'?: number
}

// consts
/** the words it shows and reads out, in English; pass `labels` to translate them */
const LABELS = {
  date: 'Date',
  dates: 'Dates',
  /** the parts of a two-part field: "Date, start" */
  start: 'start',
  end: 'end',
  datePart: 'date',
  timePart: 'time',
  chooseDate: 'Choose date',
  chooseDates: 'Choose dates',
  chooseTime: 'Choose time',
  chooseDateTime: 'Choose date and time',
  /** the trigger once there is a value: "Change date, 3 March 2026" */
  changeDate: (date: string) => `Change date, ${date}`,
  changeDates: (from: string, to: string) => `Change dates, ${from} to ${to}`,
  changeTime: (time: string) => `Change time, ${time}`,
  changeDateTime: (date: string, time: string) => `Change date and time, ${date}, ${time}`,
  time: 'Time',
  today: 'Today',
  /** what the next pick in a range does, shown under the calendar */
  pickStart: 'Pick the start date',
  pickEnd: 'Pick the end date',
  /** the messages under the field */
  enterDate: (pattern: string) => `Enter a date as ${pattern}.`,
  enterTime: (pattern: string) => `Enter a time as ${pattern}.`,
  dateTooEarly: (min: string) => `Pick a date on or after ${min}.`,
  dateTooLate: (max: string) => `Pick a date on or before ${max}.`,
  timeTooEarly: (min: string) => `Pick a time at or after ${min}.`,
  timeTooLate: (max: string) => `Pick a time at or before ${max}.`,
  endBeforeStart: 'The end date can’t be before the start date.',
  now: 'Now',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  previousYear: 'Previous year',
  nextYear: 'Next year',
  previousYears: 'Previous years',
  nextYears: 'Next years',
  /** the month title button: "Choose month and year, March 2026" */
  chooseMonth: (title: string) => `Choose month and year, ${title}`,
  /** the year title button: "Choose year, 2026" */
  chooseYear: (year: number) => `Choose year, ${year}`,
}
/** px between the field and the picker */
const GAP = 4
/** px kept free between the picker and the window edge */
const EDGE = 8

const PARTS = {
  sm: { trigger: 'size-5 [&_svg]:size-3.5', nav: 'size-7 [&_svg]:size-3.5', navHeight: 'h-7', title: 'text-sm', weekday: 'h-6 text-xs', text: 'h-6 px-1.5 text-sm', status: 'px-1.5 text-xs', list: 'h-56 w-24', listWidth: 'w-24' },
  md: { trigger: 'size-6 [&_svg]:size-4', nav: 'size-8 [&_svg]:size-4', navHeight: 'h-8', title: 'text-base', weekday: 'h-7 text-sm', text: 'h-7 px-2 text-sm', status: 'px-2 text-sm', list: 'h-64 w-28', listWidth: 'w-28' },
  lg: { trigger: 'size-7 [&_svg]:size-4.5', nav: 'size-9 [&_svg]:size-4.5', navHeight: 'h-9', title: 'text-base', weekday: 'h-8 text-sm', text: 'h-8 px-2.5 text-base', status: 'px-2.5 text-sm', list: 'h-72 w-32', listWidth: 'w-32' },
}

/** shared by the field's button, the month arrows and Today/Now/Clear: Button's ghost hover, press and focus ring */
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
/** the month title, and the year above the months: a quiet button that opens the next level up */
const TITLE_BUTTON = tm('inline-flex items-center gap-1 px-2 font-medium', GHOST, 'text-foreground-primary')

/** a picked day or time, filled in the state colour; a range's days between, tinted */
const FILL = {
  default: 'data-selected:bg-eclipse data-selected:text-snow data-in-range:bg-eclipse/8 dark:data-selected:bg-snow dark:data-selected:text-eclipse dark:data-in-range:bg-snow/12',
  brand: 'data-selected:bg-brand data-selected:text-brand-foreground data-in-range:bg-brand-alt data-in-range:text-brand-alt-foreground',
  error: 'data-selected:bg-error data-selected:text-error-foreground data-in-range:bg-error-alt data-in-range:text-error-alt-foreground',
  success: 'data-selected:bg-success data-selected:text-success-foreground data-in-range:bg-success-alt data-in-range:text-success-alt-foreground',
  warning: 'data-selected:bg-warning data-selected:text-warning-foreground data-in-range:bg-warning-alt data-in-range:text-warning-alt-foreground',
  info: 'data-selected:bg-info data-selected:text-info-foreground data-in-range:bg-info-alt data-in-range:text-info-alt-foreground',
}
const CELL = [
  'relative flex items-center justify-center text-foreground-primary tabular-nums select-none outline-none cursor-pointer',
  'transition-[background-color,color,scale] duration-120 not-data-selected:not-data-in-range:hover:bg-surface-secondary hover:duration-150 motion-safe:active:scale-95',
  'focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-eclipse dark:focus-visible:outline-snow',
  'aria-disabled:cursor-not-allowed aria-disabled:opacity-35 aria-disabled:hover:bg-transparent aria-disabled:active:scale-100',
]

// functions
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const pad = (n: number) => String(n).padStart(2, '0')
/** plain spaces: the server's and the browser's Intl put different ones before PM (a space, a narrow no-break space), so the page would hydrate with other text */
const plain = (s: string) => s.replace(/[\u00a0\u202f\u2009]/g, ' ')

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
/** today and now, where the person is */
const todayISO = () => {
  const n = new Date()
  return toISO(new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())))
}
const nowTime = () => {
  const n = new Date()
  return `${pad(n.getHours())}:${pad(n.getMinutes())}`
}
const monthOf = (iso: string) => `${iso.slice(0, 7)}-01`
/** the first year of the page of twelve that holds `y`: 2016–2027, 2028–2039… */
const pageOf = (y: number) => Math.floor(y / 12) * 12
/** six weeks from the first column on or before the 1st, so the calendar's height never jumps */
const weeksOf = (month: string, firstDay: number) => {
  const from = addDays(month, -((weekday(month) - firstDay + 7) % 7))
  return Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(from, w * 7 + d)))
}
const clampISO = (iso: string, min?: string, max?: string) =>
  min && iso < min ? min
  : max && iso > max ? max
  : iso

/** the day's times, every `step` minutes: 00:00, 00:30, 01:00… */
const timesEvery = (step: number) => {
  const every = clamp(Math.round(step), 1, 720)
  return Array.from({ length: Math.ceil(1440 / every) }, (_, i) => `${pad(Math.floor((i * every) / 60))}:${pad((i * every) % 60)}`)
}
const minutesOf = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))
/** the time in the list closest to `t`, so a typed 14:37 opens the list at 14:30 */
const nearest = (slots: string[], t: string) => slots.reduce((best, s) => (Math.abs(minutesOf(s) - minutesOf(t)) < Math.abs(minutesOf(best) - minutesOf(t)) ? s : best), slots[0])

/** the locale's formats, its typed patterns and readers for them */
function formats(locale: string) {
  const at = (options: Intl.DateTimeFormatOptions) => {
    const f = new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' })
    return (iso: string) => plain(f.format(toDate(iso)))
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
    return `${y}-${pad(m)}-${pad(d)}`
  }

  // times: the locale's clock (12 or 24 hours) and its words for AM and PM
  const clock = new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit', timeZone: 'UTC', numberingSystem: 'latn' })
  const h12 = (clock.resolvedOptions().hourCycle ?? 'h23').startsWith('h1')
  const moment = (h: number, m: number) => new Date(Date.UTC(2000, 0, 1, h, m))
  const period = (h: number) => plain(clock.formatToParts(moment(h, 0)).find((p) => p.type === 'dayPeriod')?.value ?? '')
  const squash = (s: string) => s.toLowerCase().replace(/[\s.]/g, '')
  const am = ['a', 'am', squash(period(1))].filter(Boolean)
  const pm = ['p', 'pm', squash(period(13))].filter(Boolean)
  const timePattern = clock
    .formatToParts(moment(13, 5))
    .map((p) =>
      p.type === 'hour' ?
        h12 ? 'hh'
        : 'HH'
      : p.type === 'minute' ? 'mm'
      : p.type === 'dayPeriod' ? period(1)
      : plain(p.value)
    )
    .join('')

  /** 14:30, 14.30, 14h30, 1430, 2:30 pm, 2pm: any clock, whatever the locale's */
  const parseTime = (text: string) => {
    const m = /^(\d{1,2})(?:[:.h]?(\d{2}))?\s*(.*)$/.exec(text.trim().toLowerCase())
    if (!m) return undefined
    let h = Number(m[1])
    const minutes = m[2] ? Number(m[2]) : 0
    const suffix = squash(m[3])
    const isAm = am.includes(suffix)
    const isPm = pm.includes(suffix)
    if (suffix && !isAm && !isPm) return undefined
    if (suffix) {
      if (h < 1 || h > 12) return undefined
      h = (h % 12) + (isPm ? 12 : 0)
    } else if (h > 23) return undefined
    if (minutes > 59) return undefined
    return `${pad(h)}:${pad(minutes)}`
  }

  return {
    pattern,
    parse,
    timePattern,
    parseTime,
    short: (iso: string) => plain(numeric.format(toDate(iso))),
    time: (t: string) => plain(clock.format(moment(Number(t.slice(0, 2)), Number(t.slice(3, 5))))),
    long: at({ dateStyle: 'long' }),
    full: at({ weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
    title: at({ month: 'long', year: 'numeric' }),
    monthShort: at({ month: 'short' }),
    year: (y: number) => plain(new Intl.DateTimeFormat(locale, { year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, 6, 1)))),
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

const ClockIcon = () => (
  <svg viewBox='0 0 16 16' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
    <circle cx='8' cy='8' r='6' />
    <path d='M8 4.75V8l2 1.5' />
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
    // focus (or an open picker): the border takes the state colour and a soft 3px ring grows around it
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

/** the picker: Select's popover, sized by the field */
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
    ...CELL,
    // the days around the month: there, but quiet
    'data-outside:not-data-selected:text-foreground-muted',
    'aria-[current=date]:font-semibold aria-[current=date]:after:absolute aria-[current=date]:after:bottom-[15%] aria-[current=date]:after:size-1 aria-[current=date]:after:rounded-full aria-[current=date]:after:bg-current',
  ],
  {
    variants: {
      state: FILL,
      size: { sm: 'size-7 text-sm', md: 'size-8 text-sm', lg: 'size-9 text-base' },
      radius: { none: 'rounded-none', sm: 'rounded-xs', md: 'rounded-sm', lg: 'rounded-md', rounded: 'rounded-full' },
    },
    defaultVariants: { state: 'default', size: 'md', radius: 'none' },
  }
)

/** a month or a year in their grids: three across, as tall as a day, centred in the space the days leave */
const pick = cva([...CELL, 'w-full aria-[current=date]:font-semibold'], {
  variants: {
    state: FILL,
    size: { sm: 'h-7 text-sm', md: 'h-8 text-sm', lg: 'h-9 text-base' },
    radius: { none: 'rounded-none', sm: 'rounded-xs', md: 'rounded-sm', lg: 'rounded-md', rounded: 'rounded-full' },
  },
  defaultVariants: { state: 'default', size: 'md', radius: 'none' },
})

/** one time in the list: a row as tall as a day, filled like one when picked */
const slot = cva([...CELL, 'w-full shrink-0 px-2'], {
  variants: {
    state: FILL,
    size: { sm: 'h-7 text-sm', md: 'h-8 text-sm', lg: 'h-9 text-base' },
    radius: { none: 'rounded-none', sm: 'rounded-xs', md: 'rounded-sm', lg: 'rounded-md', rounded: 'rounded-full' },
  },
  defaultVariants: { state: 'default', size: 'md', radius: 'none' },
})

/** inner corners: a step tighter than the field's, so they nest */
const corner = cva('', {
  variants: { radius: { none: 'rounded-none', sm: 'rounded-xs', md: 'rounded-sm', lg: 'rounded-md', rounded: 'rounded-full' } },
  defaultVariants: { radius: 'none' },
})
