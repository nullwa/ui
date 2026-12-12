'use client'

import { type ComponentProps, type FC, type MouseEvent, type PointerEvent, type ReactNode, type SyntheticEvent, useCallback, useEffect, useId, useRef, useState } from 'react'
import { tm, cva, type VariantProps } from '@/core/utils/tw-merge'

/**
 * // core/ui/drawer.tsx
 * Figma source: → Drawer;
 *
 * A panel that slides in from an edge of the window over a dimmed page: for details, filters,
 * a form or a cart, without leaving the page. Built on the native modal `<dialog>`, so the
 * browser keeps focus inside it, makes the page behind inert, closes it on Escape and puts
 * focus back on the trigger.
 *
 * It closes on Escape, on a click on the dimmed page, on its close button, on any element inside
 * marked `data-drawer-close`, and when its header or handle is dragged toward its edge.
 */
const Drawer: FC<Props> = ({
  trigger,
  children,
  title,
  description,
  footer,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  side = 'right',
  size,
  radius,
  closeButton = true,
  closeLabel = 'Close',
  dismissible = true,
  className,
  triggerClassName,
  ...rest
}) => {
  const id = useId()
  const titleId = `${id}-title`
  const descriptionId = `${id}-description`
  const wrapper = useRef<HTMLSpanElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [openState, setOpenState] = useState(defaultOpen)
  const open = openProp ?? openState
  const drag = useRef<{ start: number; at: number; time: number; size: number; sign: number; moved: boolean } | null>(null)

  const setOpen = useCallback(
    (next: boolean) => {
      if (openProp === undefined) setOpenState(next)
      onOpenChange?.(next)
    },
    [openProp, onOpenChange]
  )

  /** the trigger's focusable element, else the wrapper, which then acts as a button */
  const triggerEl = useCallback(() => wrapper.current?.querySelector<HTMLElement>(FOCUSABLE) ?? wrapper.current, [])

  // opens or closes the dialog to match; while open, the page behind doesn't scroll (see lockScroll)
  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (open && !el.open) {
      el.style.translate = ''
      el.showModal()
    } else if (!open && el.open) {
      // after a drag it slides out from where the finger left it
      el.style.transition = ''
      el.style.translate = ''
      el.close()
    }
    if (!open) return
    lockScroll()
    return unlockScroll
  }, [open])

  // the trigger says what it opens and whether it is open
  useEffect(() => {
    const owner = triggerEl()
    if (!owner || !trigger) return
    const self = owner === wrapper.current
    if (self) {
      owner.tabIndex = 0
      owner.setAttribute('role', 'button')
    }
    owner.setAttribute('aria-haspopup', 'dialog')
    owner.setAttribute('aria-controls', id)
    owner.setAttribute('aria-expanded', String(open))
    return () => {
      for (const name of ['aria-haspopup', 'aria-controls', 'aria-expanded']) owner.removeAttribute(name)
      if (self) {
        owner.removeAttribute('tabindex')
        owner.removeAttribute('role')
      }
    }
  }, [id, open, trigger, triggerEl])

  // Escape: the browser fires `cancel`; a drawer that isn't dismissible stays
  const onCancel = (e: SyntheticEvent) => {
    // React passes `cancel` and `close` up through nested dialogs; only this one's own count
    if (e.target !== dialog.current) return
    e.preventDefault()
    if (dismissible) setOpen(false)
  }
  // closed some other way, e.g. a `<form method='dialog'>` inside it
  const onClose = (e: SyntheticEvent) => e.target === dialog.current && open && setOpen(false)

  const onClick = (e: MouseEvent) => {
    const target = e.target as HTMLElement
    // a click on the dimmed page lands on the dialog itself, outside the panel
    if (target === dialog.current) {
      if (dismissible && !drag.current?.moved) setOpen(false)
      return
    }
    if (target.closest('[data-drawer-close]')?.closest('dialog') === dialog.current) setOpen(false)
  }

  // ─── dragging the header or handle toward the edge closes it ──────────────────
  const axis = side === 'top' || side === 'bottom' ? 'y' : 'x'
  /** +1 when closing moves toward larger x or y (right, bottom), -1 toward smaller (left, top); `start` and `end` follow the text direction */
  const signOf = (el: HTMLElement) => {
    if (side === 'right' || side === 'bottom') return 1
    if (side === 'left' || side === 'top') return -1
    const rtl = getComputedStyle(el).direction === 'rtl'
    return (side === 'end') !== rtl ? 1 : -1
  }
  const offset = (e: PointerEvent) => (axis === 'x' ? e.clientX : e.clientY)

  const onDragStart = (e: PointerEvent) => {
    const el = dialog.current
    if (!el || !dismissible || e.button !== 0 || (e.target as Element).closest('button, a, input, select, textarea, [role=button]')) return
    const rect = el.getBoundingClientRect()
    drag.current = { start: offset(e), at: offset(e), time: e.timeStamp, size: axis === 'x' ? rect.width : rect.height, sign: signOf(el), moved: false }
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onDragMove = (e: PointerEvent) => {
    const d = drag.current
    const el = dialog.current
    if (!d || !el) return
    const { sign } = d
    const delta = (offset(e) - d.start) * sign
    if (!d.moved && Math.abs(delta) < 4) return
    d.moved = true
    d.at = offset(e)
    d.time = e.timeStamp
    // toward the edge it follows the finger; away from it, it resists
    const moved = delta > 0 ? delta : delta / 6
    el.style.transition = 'none'
    el.style.translate = axis === 'x' ? `${moved * sign}px 0` : `0 ${moved * sign}px`
  }
  const onDragEnd = (e: PointerEvent) => {
    const d = drag.current
    const el = dialog.current
    if (!d || !el) return
    // the click that ends a drag isn't a click on the dimmed page
    setTimeout(() => (drag.current = null))
    if (!d.moved) return
    const { sign } = d
    const delta = (offset(e) - d.start) * sign
    const speed = ((offset(e) - d.at) * sign) / Math.max(1, e.timeStamp - d.time)
    // past a third of its size, or flicked toward the edge: it closes from where it is; else it springs back
    if (delta > d.size / 3 || speed > 0.5) return setOpen(false)
    el.style.transition = ''
    el.style.translate = ''
  }
  const dragProps = { onPointerDown: onDragStart, onPointerMove: onDragMove, onPointerUp: onDragEnd, onPointerCancel: onDragEnd }

  const edge = side === 'top' || side === 'bottom'
  const pad = PAD[size ?? 'md']

  return (
    <>
      {trigger && (
        <span
          ref={wrapper}
          data-slot='drawer-trigger'
          className={tm('inline-flex w-fit', triggerClassName)}
          onClick={() => setOpen(true)}
          onKeyDown={(e) => e.target === wrapper.current && (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setOpen(true))}>
          {trigger}
        </span>
      )}
      <dialog
        ref={dialog}
        id={id}
        data-slot='drawer'
        data-side={side}
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descriptionId : undefined}
        onCancel={onCancel}
        onClose={onClose}
        onClick={onClick}
        className={tm(styles({ side, size }), corner(side, radius ?? 'none'), className)}
        {...rest}>
        <div data-slot='drawer-panel' className='flex h-full max-h-[inherit] flex-col'>
          {edge && (
            // the handle: a grip to drag, at the panel's free edge
            <div aria-hidden='true' {...dragProps} className={tm('flex shrink-0 cursor-grab touch-none justify-center pt-2 active:cursor-grabbing', side === 'top' && 'order-last pt-0 pb-2')}>
              <span className='h-1 w-10 rounded-full bg-border' />
            </div>
          )}
          {(title || description || closeButton) && (
            <div data-slot='drawer-header' {...dragProps} className={tm('flex shrink-0 touch-none items-start gap-3 border-b border-border', pad, edge && 'pt-2')}>
              <div className='flex min-w-0 flex-1 flex-col gap-1'>
                {title && (
                  <h2 id={titleId} className={tm('font-semibold text-foreground-primary', TITLE[size ?? 'md'])}>
                    {title}
                  </h2>
                )}
                {description && (
                  <p id={descriptionId} className='text-base text-foreground-muted'>
                    {description}
                  </p>
                )}
              </div>
              {closeButton && (
                <button type='button' aria-label={closeLabel} data-drawer-close className={CLOSE}>
                  <CloseIcon />
                </button>
              )}
            </div>
          )}
          <div data-slot='drawer-body' className={tm('min-h-0 flex-1 overflow-y-auto overscroll-contain scrollbar-thin text-base text-foreground-primary', pad)}>
            {children}
          </div>
          {footer && (
            <div data-slot='drawer-footer' className={tm('flex shrink-0 items-center justify-end gap-2 border-t border-border', pad)}>
              {footer}
            </div>
          )}
        </div>
      </dialog>
    </>
  )
}
Drawer.displayName = 'Drawer'
export { Drawer }

// types
type Side = 'top' | 'right' | 'bottom' | 'left' | 'start' | 'end'
type Radius = 'none' | 'sm' | 'md' | 'lg'

type Props = Omit<ComponentProps<'dialog'>, 'title' | 'open'> &
  VariantProps<typeof styles> & {
    /** the element that opens it on a click: usually a button; leave out to open it with `open` only */
    trigger?: ReactNode
    /** the drawer's content, which scrolls when it is long */
    children?: ReactNode
    /** a heading, which also names the drawer for screen readers; without one, pass `aria-label` */
    title?: ReactNode
    /** a line under the title */
    description?: ReactNode
    /** actions pinned to the bottom, such as Cancel and Save */
    footer?: ReactNode
    /** opens or closes it from outside; leave unset to let it keep its own state */
    open?: boolean
    /** opens it on the first render */
    defaultOpen?: boolean
    /** called with `true` when it opens and `false` when it closes */
    onOpenChange?: (open: boolean) => void
    /** the edge of the window it slides in from; `start` and `end` follow the reading direction, so they swap in right-to-left pages */
    side?: Side
    /** rounds the corners on its free edge */
    radius?: Radius
    /** the × button in the header */
    closeButton?: boolean
    /** the close button's name for screen readers */
    closeLabel?: string
    /** `false` keeps it open on Escape, a click on the page and a drag: only its own buttons close it */
    dismissible?: boolean
    /** classes for the inline wrapper around the trigger */
    triggerClassName?: string
  }

// consts
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
const PAD = { sm: 'px-4 py-3', md: 'px-5 py-4', lg: 'px-6 py-5' }
const TITLE = { sm: 'text-base', md: 'text-lg', lg: 'text-xl' }

// functions
/**
 * Stops the page scrolling behind an open modal or drawer by cancelling wheel and touch moves, except over a part
 * of it that can still scroll that way. The page's own overflow is left alone: hiding it would leave its
 * scrollbar's space as a strip the dimming can't cover.
 *
 * One lock for the whole page, kept on `globalThis`: Modal and Drawer each carry this code so either file can be
 * copied alone, and whichever loads first sets it up. A drawer opening a modal then counts as two holds on one lock.
 */
const { lock: lockScroll, unlock: unlockScroll } = ((globalThis as { __uiScrollLock?: ScrollLock }).__uiScrollLock ??= createScrollLock())

type ScrollLock = { lock: () => void; unlock: () => void }
function createScrollLock(): ScrollLock {
  let holds = 0
  let touch = { x: 0, y: 0 }
  const onWheel = (e: WheelEvent) => !canScroll(e.target, e.deltaX, e.deltaY) && e.preventDefault()
  const onTouchStart = (e: TouchEvent) => (touch = { x: e.touches[0].clientX, y: e.touches[0].clientY })
  const onTouchMove = (e: TouchEvent) => e.cancelable && !canScroll(e.target, touch.x - e.touches[0].clientX, touch.y - e.touches[0].clientY) && e.preventDefault()
  return {
    lock: () => {
      if (holds++ > 0) return
      document.addEventListener('wheel', onWheel, { passive: false })
      document.addEventListener('touchstart', onTouchStart, { passive: true })
      document.addEventListener('touchmove', onTouchMove, { passive: false })
    },
    unlock: () => {
      holds = Math.max(0, holds - 1)
      if (holds > 0) return
      document.removeEventListener('wheel', onWheel)
      document.removeEventListener('touchstart', onTouchStart)
      document.removeEventListener('touchmove', onTouchMove)
    },
  }
}

/** whether something between the target and its dialog can scroll further in that direction */
function canScroll(target: EventTarget | null, dx: number, dy: number) {
  const vertical = Math.abs(dy) >= Math.abs(dx)
  const delta = vertical ? dy : dx
  for (let el = target instanceof Element ? target : null; el && !(el instanceof HTMLDialogElement); el = el.parentElement) {
    const style = getComputedStyle(el)
    if (!/(auto|scroll)/.test(vertical ? style.overflowY : style.overflowX)) continue
    const [pos, view, full] = vertical ? [el.scrollTop, el.clientHeight, el.scrollHeight] : [Math.abs(el.scrollLeft), el.clientWidth, el.scrollWidth]
    if ((delta < 0 && pos > 0) || (delta > 0 && pos + view < full - 1)) return true
  }
  return false
}

/** only the corners away from the edge it is attached to are rounded */
const corner = (side: Side, radius: Radius) => CORNERS[side][radius]
const CORNERS: Record<Side, Record<Radius, string>> = {
  right: { none: 'rounded-none', sm: 'rounded-l-sm', md: 'rounded-l-md', lg: 'rounded-l-xl' },
  left: { none: 'rounded-none', sm: 'rounded-r-sm', md: 'rounded-r-md', lg: 'rounded-r-xl' },
  end: { none: 'rounded-none', sm: 'rounded-s-sm', md: 'rounded-s-md', lg: 'rounded-s-xl' },
  start: { none: 'rounded-none', sm: 'rounded-e-sm', md: 'rounded-e-md', lg: 'rounded-e-xl' },
  bottom: { none: 'rounded-none', sm: 'rounded-t-sm', md: 'rounded-t-md', lg: 'rounded-t-xl' },
  top: { none: 'rounded-none', sm: 'rounded-b-sm', md: 'rounded-b-md', lg: 'rounded-b-xl' },
}

const CloseIcon = () => (
  <svg viewBox='0 0 16 16' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' aria-hidden='true' className='size-4'>
    <path d='M4 4l8 8M12 4l-8 8' />
  </svg>
)

// styles
const CLOSE = [
  '-me-1.5 -mt-0.5 inline-flex size-8 shrink-0 cursor-pointer items-center justify-center text-foreground-muted',
  'transition-colors duration-120 hover:bg-surface-secondary hover:text-foreground-primary',
  'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-eclipse dark:focus-visible:outline-snow',
].join(' ')

/**
 * Slides in over 300ms on a curve that starts at once and lands softly, and slides out in 200ms,
 * accelerating away. The page behind dims over the same time. Reduced motion: it fades.
 */
const styles = cva(
  [
    // the dialog's own margin and size limits would centre it; it is pinned to its edge instead
    'fixed m-0 max-h-none max-w-none overflow-hidden border-border bg-surface p-0 text-foreground-primary shadow-xl outline-none',
    'transition-[translate,opacity,display,overlay] transition-discrete duration-200 ease-in open:duration-300 open:ease-[cubic-bezier(.22,1,.36,1)]',
    'motion-reduce:opacity-0 motion-reduce:open:opacity-100 motion-reduce:starting:open:opacity-0',
    'backdrop:bg-black/40 backdrop:opacity-0 backdrop:transition-[opacity,display,overlay] backdrop:transition-discrete backdrop:duration-200',
    'open:backdrop:opacity-100 open:backdrop:duration-300 starting:open:backdrop:opacity-0 dark:backdrop:bg-black/60',
  ],
  {
    variants: {
      side: {
        right: 'inset-y-0 right-0 left-auto h-dvh max-h-dvh border-l motion-safe:translate-x-full motion-safe:open:translate-x-0 motion-safe:starting:open:translate-x-full',
        left: 'inset-y-0 left-0 right-auto h-dvh max-h-dvh border-r motion-safe:-translate-x-full motion-safe:open:translate-x-0 motion-safe:starting:open:-translate-x-full',
        bottom: 'inset-x-0 bottom-0 top-auto h-auto w-full border-t motion-safe:translate-y-full motion-safe:open:translate-y-0 motion-safe:starting:open:translate-y-full',
        top: 'inset-x-0 top-0 bottom-auto h-auto w-full border-b motion-safe:-translate-y-full motion-safe:open:translate-y-0 motion-safe:starting:open:-translate-y-full',
        // the reading direction's edges: `end` is the right in English and the left in Arabic; `--out` is where it slides off to
        end: 'inset-y-0 inset-e-0 inset-s-auto h-dvh max-h-dvh border-s [--out:100%] rtl:[--out:-100%] motion-safe:translate-x-(--out) motion-safe:open:translate-x-0 motion-safe:starting:open:translate-x-(--out)',
        start: 'inset-y-0 inset-s-0 inset-e-auto h-dvh max-h-dvh border-e [--out:-100%] rtl:[--out:100%] motion-safe:translate-x-(--out) motion-safe:open:translate-x-0 motion-safe:starting:open:translate-x-(--out)',
      },
      size: { sm: null, md: null, lg: null },
    },
    compoundVariants: [
      // beside the page: a width, never wider than the window less a strip of page to click
      { side: ['left', 'right', 'start', 'end'], size: 'sm', class: 'w-80 max-w-[calc(100vw-3rem)]' },
      { side: ['left', 'right', 'start', 'end'], size: 'md', class: 'w-96 max-w-[calc(100vw-3rem)]' },
      { side: ['left', 'right', 'start', 'end'], size: 'lg', class: 'w-lg max-w-[calc(100vw-3rem)]' },
      // above or below: as tall as its content, up to a share of the window
      { side: ['top', 'bottom'], size: 'sm', class: 'max-h-[40dvh]' },
      { side: ['top', 'bottom'], size: 'md', class: 'max-h-[60dvh]' },
      { side: ['top', 'bottom'], size: 'lg', class: 'max-h-[85dvh]' },
    ],
    defaultVariants: { side: 'right', size: 'md' },
  }
)
