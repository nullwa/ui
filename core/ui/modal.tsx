'use client'

import { type ComponentProps, type FC, type MouseEvent, type ReactNode, type SyntheticEvent, useCallback, useEffect, useId, useRef, useState } from 'react'
import { tm, cva, type VariantProps } from '@/core/utils/tw-merge'

/**
 * // core/ui/modal.tsx
 * Figma source: → Modal;
 *
 * A window in the middle of the screen over a dimmed page: for a short form, a confirmation or
 * a detail that needs an answer before going on. Built on the native modal `<dialog>`, so the
 * browser keeps focus inside it, makes the page behind inert, closes it on Escape and puts
 * focus back on the trigger. Modals opened from a modal stack, and Escape closes the top one.
 *
 * It closes on Escape, on a click on the dimmed page, on its close button and on any element
 * inside marked `data-modal-close`. With `dismissible={false}` only its own buttons close it,
 * it becomes an `alertdialog`, and Escape or a click outside makes it pulse once instead.
 */
const Modal: FC<Props> = ({
  trigger,
  children,
  title,
  description,
  footer,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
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
  const body = useRef<HTMLDivElement>(null)
  const [openState, setOpenState] = useState(defaultOpen)
  const open = openProp ?? openState
  const pressedOutside = useRef(false)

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
    if (open && !el.open) el.showModal()
    else if (!open && el.open) el.close()
    if (!open) return
    lockScroll()
    return unlockScroll
  }, [open])

  // when the body is longer than the window, lines under the header and above the footer mark where it scrolls
  useEffect(() => {
    const el = body.current
    const panel = dialog.current
    if (!open || !el || !panel) return
    const check = () => panel.toggleAttribute('data-overflow', el.scrollHeight > el.clientHeight + 1)
    const observer = new ResizeObserver(check)
    observer.observe(el)
    for (const child of el.children) observer.observe(child)
    check()
    return () => observer.disconnect()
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

  /** a modal that can't be dismissed answers Escape or a click outside with one short pulse */
  const refuse = () => {
    const el = dialog.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.animate([{ scale: 1 }, { scale: 1.02 }, { scale: 1 }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' })
  }

  // Escape: the browser fires `cancel` on the top modal only
  const onCancel = (e: SyntheticEvent) => {
    // React passes `cancel` and `close` up through nested dialogs; only this one's own count
    if (e.target !== dialog.current) return
    e.preventDefault()
    if (dismissible) setOpen(false)
    else refuse()
  }
  // closed some other way, e.g. a `<form method='dialog'>` inside it
  const onClose = (e: SyntheticEvent) => e.target === dialog.current && open && setOpen(false)

  // a press that starts inside and ends on the page (selecting text, say) isn't a click outside
  const onPointerDown = (e: MouseEvent) => (pressedOutside.current = e.target === dialog.current)
  const onClick = (e: MouseEvent) => {
    const target = e.target as HTMLElement
    // a click on the dimmed page lands on the dialog itself, outside the panel
    if (target === dialog.current) {
      if (!pressedOutside.current) return
      if (dismissible) setOpen(false)
      else refuse()
      return
    }
    if (target.closest('[data-modal-close]')?.closest('dialog') === dialog.current) setOpen(false)
  }

  const pad = PAD[size ?? 'md']
  const header = Boolean(title || description || closeButton)

  return (
    <>
      {trigger && (
        <span
          ref={wrapper}
          data-slot='modal-trigger'
          className={tm('inline-flex w-fit', triggerClassName)}
          onClick={() => setOpen(true)}
          onKeyDown={(e) => e.target === wrapper.current && (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setOpen(true))}>
          {trigger}
        </span>
      )}
      <dialog
        ref={dialog}
        id={id}
        data-slot='modal'
        role={dismissible ? undefined : 'alertdialog'}
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descriptionId : undefined}
        onCancel={onCancel}
        onClose={onClose}
        onPointerDown={onPointerDown}
        onClick={onClick}
        className={tm(styles({ size, radius }), className)}
        {...rest}>
        <div data-slot='modal-panel' className='flex max-h-[inherit] flex-col'>
          {header && (
            <div data-slot='modal-header' className={tm('flex shrink-0 items-start gap-3 border-b border-transparent transition-colors in-data-overflow:border-border', pad.x, pad.top, pad.under)}>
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
                <button type='button' aria-label={closeLabel} data-modal-close className={CLOSE}>
                  <CloseIcon />
                </button>
              )}
            </div>
          )}
          <div
            ref={body}
            data-slot='modal-body'
            className={tm('min-h-0 flex-1 overflow-y-auto overscroll-contain scrollbar-thin text-base text-foreground-primary', pad.x, !header && pad.top, !footer && pad.bottom, 'in-data-overflow:py-4')}>
            {children}
          </div>
          {footer && (
            <div data-slot='modal-footer' className={tm('flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-transparent transition-colors in-data-overflow:border-border', pad.x, pad.over, pad.bottom)}>
              {footer}
            </div>
          )}
        </div>
      </dialog>
    </>
  )
}
Modal.displayName = 'Modal'
export { Modal }

// types
type Props = Omit<ComponentProps<'dialog'>, 'title' | 'open'> &
  VariantProps<typeof styles> & {
    /** the element that opens it on a click: usually a button; leave out to open it with `open` only */
    trigger?: ReactNode
    /** the modal's content, which scrolls when it is taller than the window */
    children?: ReactNode
    /** a heading, which also names the modal for screen readers; without one, pass `aria-label` */
    title?: ReactNode
    /** a line under the title, read out when it opens */
    description?: ReactNode
    /** actions at the bottom, such as Cancel and Save */
    footer?: ReactNode
    /** opens or closes it from outside; leave unset to let it keep its own state */
    open?: boolean
    /** opens it on the first render */
    defaultOpen?: boolean
    /** called with `true` when it opens and `false` when it closes */
    onOpenChange?: (open: boolean) => void
    /** the × button in the header */
    closeButton?: boolean
    /** the close button's name for screen readers */
    closeLabel?: string
    /** `false` keeps it open on Escape and a click on the page, and makes it an `alertdialog`: only its own buttons close it */
    dismissible?: boolean
    /** classes for the inline wrapper around the trigger */
    triggerClassName?: string
  }

// consts
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
/** the header and footer sit close to the body; when it scrolls, `in-data-overflow:py-4` gives it room from the lines */
const PAD = {
  sm: { x: 'px-4', top: 'pt-4', bottom: 'pb-4', under: 'pb-3', over: 'pt-3' },
  md: { x: 'px-5', top: 'pt-5', bottom: 'pb-5', under: 'pb-4', over: 'pt-4' },
  lg: { x: 'px-6', top: 'pt-6', bottom: 'pb-6', under: 'pb-5', over: 'pt-5' },
}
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
 * Opens over 200ms: it rises 8px and grows from 96% while it fades in, on a curve that starts at
 * once and lands softly. Closes in 120ms, fading and shrinking slightly, accelerating away. The page
 * behind dims over the same time. Reduced motion: it only fades.
 */
const styles = cva(
  [
    // centred by the dialog's own `margin: auto`; never closer than 16px to the window's edges
    'fixed inset-0 m-auto h-fit max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] overflow-hidden border border-border bg-surface p-0 text-foreground-primary shadow-xl outline-none',
    'opacity-0 open:opacity-100 starting:open:opacity-0',
    'motion-safe:translate-y-1 motion-safe:scale-[.98] motion-safe:open:translate-y-0 motion-safe:open:scale-100 motion-safe:starting:open:translate-y-2 motion-safe:starting:open:scale-[.96]',
    'transition-[opacity,translate,scale,display,overlay] transition-discrete duration-120 ease-in open:duration-200 open:ease-[cubic-bezier(.22,1,.36,1)]',
    'backdrop:bg-black/40 backdrop:opacity-0 backdrop:transition-[opacity,display,overlay] backdrop:transition-discrete backdrop:duration-120',
    'open:backdrop:opacity-100 open:backdrop:duration-200 starting:open:backdrop:opacity-0 dark:backdrop:bg-black/60',
  ],
  {
    variants: {
      size: { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' },
      radius: { none: 'rounded-none', sm: 'rounded-sm', md: 'rounded-md', lg: 'rounded-xl' },
    },
    defaultVariants: { size: 'md', radius: 'none' },
  }
)
