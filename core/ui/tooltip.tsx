'use client'

import { type ComponentProps, type FC, type FocusEvent, type PointerEvent, type ReactNode, useCallback, useEffect, useId, useRef } from 'react'
import { tm, cva, type VariantProps } from '@/core/utils/tw-merge'

/**
 * // core/ui/tooltip.tsx
 * Figma source: → Tooltip;
 *
 * A short label that appears when a pointer rests on its trigger, or when the trigger gets
 * keyboard focus. Wraps any child: the wrapper listens for hover and focus itself, so the
 * child needs no ref or props.
 *
 * The bubble is a popover in the browser's top layer, so no `overflow` or `z-index` of a
 * parent can clip or cover it. It is placed beside the trigger and flips to the other
 * side when there is no room.
 */
const Tooltip: FC<Props> = ({ content, children, side = 'top', align = 'center', delay = 400, disabled, arrow = true, radius, className, triggerClassName, ...rest }) => {
  const id = useId()
  const wrapper = useRef<HTMLSpanElement>(null)
  const bubble = useRef<HTMLSpanElement>(null)
  const openTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const place = useCallback(() => {
    const el = bubble.current
    const trigger = wrapper.current
    if (!el || !trigger) return
    const t = trigger.getBoundingClientRect()
    const b = el.getBoundingClientRect()
    const vw = window.innerWidth
    const vh = window.innerHeight

    // the requested side, or its opposite when the bubble doesn't fit there
    const fits = { top: t.top - b.height - GAP >= EDGE, bottom: t.bottom + b.height + GAP <= vh - EDGE, left: t.left - b.width - GAP >= EDGE, right: t.right + b.width + GAP <= vw - EDGE }
    const finalSide = fits[side] || !fits[OPPOSITE[side]] ? side : OPPOSITE[side]
    const vertical = finalSide === 'top' || finalSide === 'bottom'

    let x: number
    let y: number
    if (vertical) {
      y = finalSide === 'top' ? t.top - b.height - GAP : t.bottom + GAP
      x =
        align === 'start' ? t.left
        : align === 'end' ? t.right - b.width
        : t.left + t.width / 2 - b.width / 2
    } else {
      x = finalSide === 'left' ? t.left - b.width - GAP : t.right + GAP
      y =
        align === 'start' ? t.top
        : align === 'end' ? t.bottom - b.height
        : t.top + t.height / 2 - b.height / 2
    }
    // keep the bubble inside the window
    x = clamp(x, EDGE, vw - b.width - EDGE)
    y = clamp(y, EDGE, vh - b.height - EDGE)

    el.style.left = `${Math.round(x)}px`
    el.style.top = `${Math.round(y)}px`
    el.dataset.side = finalSide
    // the arrow points at the trigger's centre, kept off the bubble's corners
    const arrowAt = vertical ? clamp(t.left + t.width / 2 - x, 10, b.width - 10) : clamp(t.top + t.height / 2 - y, 8, b.height - 8)
    el.style.setProperty('--arrow', `${Math.round(arrowAt)}px`)
  }, [side, align])

  const show = useCallback(() => {
    const el = bubble.current
    if (!el || disabled || el.matches(':popover-open')) return
    el.dataset.side = side
    el.showPopover()
    place()
  }, [disabled, side, place])

  const hide = useCallback(() => {
    clearTimeout(openTimer.current)
    clearTimeout(closeTimer.current)
    const el = bubble.current
    if (el?.matches(':popover-open')) {
      el.hidePopover()
      lastClosed = Date.now()
    }
  }, [])

  // a short wait before opening, skipped when another tooltip has just closed, so moving along a toolbar feels instant
  const scheduleShow = () => {
    clearTimeout(closeTimer.current)
    clearTimeout(openTimer.current)
    if (Date.now() - lastClosed < SKIP_DELAY) show()
    else openTimer.current = setTimeout(show, delay)
  }
  // a short grace period before closing, so the pointer can cross the gap onto the bubble
  const scheduleHide = () => {
    clearTimeout(openTimer.current)
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(hide, 100)
  }

  // the tooltip describes the trigger's focusable element; a child with nothing focusable makes the wrapper focusable
  useEffect(() => {
    const root = wrapper.current
    if (!root) return
    const target = root.querySelector<HTMLElement>(FOCUSABLE)
    const owner = target ?? root
    if (!target && !disabled) root.tabIndex = 0
    const previous = owner.getAttribute('aria-describedby')
    owner.setAttribute('aria-describedby', [previous, id].filter(Boolean).join(' '))
    return () => {
      if (previous) owner.setAttribute('aria-describedby', previous)
      else owner.removeAttribute('aria-describedby')
      if (!target) root.removeAttribute('tabindex')
    }
  }, [id, disabled])

  // while open: Escape closes it, and scrolling or resizing moves it with the trigger
  useEffect(() => {
    const el = bubble.current
    if (!el) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !el.matches(':popover-open')) return
      // hides the tooltip only, not a dialog it sits in
      e.preventDefault()
      hide()
    }
    const onToggle = (e: Event) => {
      if ((e as ToggleEvent).newState === 'open') {
        document.addEventListener('keydown', onKey)
        window.addEventListener('scroll', place, true)
        window.addEventListener('resize', place)
      } else {
        document.removeEventListener('keydown', onKey)
        window.removeEventListener('scroll', place, true)
        window.removeEventListener('resize', place)
      }
    }
    el.addEventListener('toggle', onToggle)
    return () => {
      el.removeEventListener('toggle', onToggle)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
      clearTimeout(openTimer.current)
      clearTimeout(closeTimer.current)
    }
  }, [hide, place])

  useEffect(() => {
    if (disabled) hide()
  }, [disabled, hide])

  // touch has no hover: a tap is a click, and the tooltip stays out of the way
  const onPointerEnter = (e: PointerEvent) => e.pointerType !== 'touch' && scheduleShow()
  // only keyboard focus opens it, not the focus a mouse click leaves behind
  const onFocus = (e: FocusEvent) => (e.target as HTMLElement).matches(':focus-visible') && show()

  return (
    <span ref={wrapper} data-slot='tooltip-trigger' className={tm('inline-flex w-fit', triggerClassName)} onPointerEnter={onPointerEnter} onPointerLeave={scheduleHide} onPointerDown={hide} onFocus={onFocus} onBlur={hide}>
      {children}
      <span ref={bubble} id={id} role='tooltip' popover='manual' data-slot='tooltip' onPointerEnter={() => clearTimeout(closeTimer.current)} onPointerLeave={scheduleHide} className={tm(styles({ radius }), className)} {...rest}>
        {content}
        {arrow && <span aria-hidden='true' className={ARROW} />}
      </span>
    </span>
  )
}
Tooltip.displayName = 'Tooltip'
export { Tooltip }

// types
type Side = 'top' | 'right' | 'bottom' | 'left'

type Props = Omit<ComponentProps<'span'>, 'content' | 'children'> &
  VariantProps<typeof styles> & {
    /** what the tooltip says: keep it short, it can't hold links or buttons */
    content: ReactNode
    /** the trigger: any element or component */
    children: ReactNode
    /** the preferred side; it flips to the opposite side when there is no room */
    side?: Side
    /** how the bubble lines up with the trigger along that side */
    align?: 'start' | 'center' | 'end'
    /** milliseconds the pointer rests before it opens; keyboard focus opens it at once */
    delay?: number
    /** turns the tooltip off and leaves the trigger as it is */
    disabled?: boolean
    /** a small arrow pointing at the trigger */
    arrow?: boolean
    /** classes for the inline wrapper around the trigger, e.g. `w-full` for a block child */
    triggerClassName?: string
  }

// consts
/** px between the trigger and the bubble */
const GAP = 8
/** px kept free between the bubble and the window edge */
const EDGE = 8
/** ms after one tooltip closes during which the next opens without its delay */
const SKIP_DELAY = 300
const OPPOSITE: Record<Side, Side> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
/** shared by every tooltip on the page */
let lastClosed = 0

// functions
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max))

// styles
/**
 * Opens in 150ms: a fade and a 4px slide away from the trigger. Closes in 100ms with a fade.
 * With reduced motion it only fades. `allow-discrete` lets the popover's display animate too.
 */
const styles = cva(
  [
    // the popover's own inset and margin would centre it in the window; it is placed by `left` and `top` instead
    'fixed inset-auto m-0 overflow-visible',
    'max-w-64 px-2 py-1 text-sm font-medium leading-snug text-pretty',
    'bg-eclipse text-snow shadow-md dark:bg-snow dark:text-eclipse',
    'pointer-events-auto select-none',
    'opacity-0 transition-[opacity,translate,display,overlay] transition-discrete duration-100 ease-in',
    'open:opacity-100 open:duration-150 open:ease-out starting:open:opacity-0',
    // the slide starts on the trigger's side of the bubble
    'motion-safe:data-[side=top]:starting:open:translate-y-1 motion-safe:data-[side=bottom]:starting:open:-translate-y-1',
    'motion-safe:data-[side=left]:starting:open:translate-x-1 motion-safe:data-[side=right]:starting:open:-translate-x-1',
  ],
  {
    variants: {
      radius: {
        none: 'rounded-none',
        sm: 'rounded-sm',
        md: 'rounded-md',
        lg: 'rounded-lg',
      },
    },
    defaultVariants: { radius: 'none' },
  }
)

/** a small square turned 45°, half of it outside the bubble, centred on `--arrow` */
const ARROW = [
  'pointer-events-none absolute size-2 rotate-45 bg-inherit',
  'in-data-[side=top]:-bottom-1 in-data-[side=top]:left-(--arrow) in-data-[side=top]:-translate-x-1/2',
  'in-data-[side=bottom]:-top-1 in-data-[side=bottom]:left-(--arrow) in-data-[side=bottom]:-translate-x-1/2',
  'in-data-[side=left]:-right-1 in-data-[side=left]:top-(--arrow) in-data-[side=left]:-translate-y-1/2',
  'in-data-[side=right]:-left-1 in-data-[side=right]:top-(--arrow) in-data-[side=right]:-translate-y-1/2',
].join(' ')
