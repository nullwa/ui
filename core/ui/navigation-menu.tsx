'use client'

import { type ComponentProps, type FC, type FocusEvent, type KeyboardEvent, type PointerEvent, type ReactNode, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { tm, cva, type VariantProps } from '@/core/utils/tw-merge'

/**
 * // core/ui/navigation-menu.tsx
 * Figma source: → Navigation Menu;
 *
 * A site's main navigation: a row (or, with `orientation='vertical'`, a column) of links, and of buttons that open a panel of links,
 * each with an icon and a line of description. Items are plain data. It follows the ARIA
 * disclosure pattern for navigation, not the menu pattern: links stay links, Tab moves
 * through everything, and each button says whether its panel is open.
 *
 * A panel opens on a click, or after the pointer rests on its button. There is one panel,
 * shared by every button: moving to the next button while it is open slides the panel across
 * and resizes it to the new links, which come in from the side you moved toward while the old
 * ones leave the other way. The panel sits in the browser's top layer, so a header's
 * `overflow` can't clip it.
 */
const NavigationMenu: FC<Props> = ({ items, orientation = 'horizontal', hover = true, size, radius, className, 'aria-label': ariaLabel = 'Main', ...rest }) => {
  const vertical = orientation === 'vertical'
  const id = useId()
  const nav = useRef<HTMLElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  // the content the panel shows now, and the animations of a switch in progress
  const shown = useRef<string | null>(null)
  const anims = useRef<Animation[]>([])
  const [open, setOpen] = useState<string | null>(null)
  // set when the keyboard opened a panel, so focus moves to its first link
  const focusIn = useRef(false)
  const openTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  // when hover opened the panel: a click straight after keeps it open instead of closing it
  const hoverOpenedAt = useRef(0)

  const panelId = (key: string) => `${id}-${key}`
  const keyOf = (item: NavigationItem, i: number) => item.value ?? String(i)
  const order = (key: string) => items.findIndex((item, i) => keyOf(item, i) === key)
  const triggerOf = (key: string) => nav.current?.querySelector<HTMLElement>(`[aria-controls="${panelId(key)}"]`)

  const clearTimers = () => {
    clearTimeout(openTimer.current)
    clearTimeout(closeTimer.current)
  }

  const openRef = useRef(open)
  openRef.current = open

  const close = useCallback((refocus: boolean) => {
    clearTimeout(openTimer.current)
    clearTimeout(closeTimer.current)
    const current = openRef.current
    setOpen(null)
    if (refocus && current) nav.current?.querySelector<HTMLElement>(`[data-key="${current}"]`)?.focus()
  }, [])

  /** ends a switch: stops its animations, hides the content that was leaving, clears the sizes it fixed */
  const settle = useCallback(() => {
    const vp = viewport.current
    if (!vp) return
    for (const a of anims.current) a.cancel()
    anims.current = []
    for (const c of vp.querySelectorAll<HTMLElement>('[data-slot=navigation-menu-content]')) {
      if (c.hasAttribute('data-leaving')) {
        c.hidden = true
        c.removeAttribute('data-leaving')
      }
      c.style.width = ''
    }
    vp.removeAttribute('data-switching')
  }, [])

  // shows the panel under the open button; between two buttons, the panel travels and its content slides
  useLayoutEffect(() => {
    const vp = viewport.current
    if (!vp) return
    const prev = shown.current
    shown.current = open
    if (!open) {
      if (vp.matches(':popover-open')) vp.hidePopover()
      return
    }
    const contents = [...vp.querySelectorAll<HTMLElement>('[data-slot=navigation-menu-content]')]
    const next = contents.find((c) => c.id === panelId(open))
    const trigger = triggerOf(open)
    if (!next) return
    const wasOpen = vp.matches(':popover-open')

    if (!wasOpen || !prev || prev === open) {
      // opening, or a render with nothing new: the CSS fades it in with a small drop
      if (!wasOpen || prev !== open) {
        settle()
        for (const c of contents) c.hidden = c !== next
      }
      if (!wasOpen) vp.showPopover()
      place(vp, trigger, vertical)
    } else {
      // switching: start from wherever the panel is now, even half way through another switch
      const from = vp.getBoundingClientRect()
      settle()
      const old = contents.find((c) => c.id === panelId(prev))
      for (const c of contents) c.hidden = c !== next && c !== old
      if (old && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        // both keep their own width while the panel resizes around them, so no text rewraps mid-move
        old.style.width = `${old.offsetWidth}px`
        old.setAttribute('data-leaving', '')
        place(vp, trigger, vertical)
        next.style.width = `${next.offsetWidth}px`
        const to = vp.getBoundingClientRect()
        const dir = order(open) > order(prev) ? 1 : -1
        // the content slides along the menu: sideways in a row, up and down in a column
        const axis = vertical ? 'translateY' : 'translateX'
        vp.setAttribute('data-switching', '')
        anims.current = [
          vp.animate(
            [
              { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` },
              { left: `${to.left}px`, top: `${to.top}px`, width: `${to.width}px`, height: `${to.height}px` },
            ],
            { duration: SWITCH, easing: TRAVEL }
          ),
          // the new links wait for the old ones to thin out, then ride the panel's curve and land with it
          next.animate(
            [
              { opacity: 0, transform: `${axis}(${dir * SHIFT}px)` },
              { opacity: 1, transform: 'none' },
            ],
            { duration: SWITCH - ENTER_DELAY, delay: ENTER_DELAY, easing: TRAVEL, fill: 'backwards' }
          ),
          old.animate(
            [
              { opacity: 1, transform: 'none' },
              { opacity: 0, transform: `${axis}(${-dir * SHIFT}px)` },
            ],
            { duration: LEAVE, easing: EXIT, fill: 'forwards' }
          ),
        ]
        Promise.all(anims.current.map((a) => a.finished)).then(settle, () => {})
      } else {
        if (old) old.hidden = true
        place(vp, trigger, vertical)
      }
    }
    if (focusIn.current) {
      focusIn.current = false
      links(next)[0]?.focus()
    }
  })

  // while open: a press outside closes it; scrolling or resizing keeps it under its button
  useEffect(() => {
    if (!open) return
    const onDown = (e: globalThis.PointerEvent) => !nav.current?.contains(e.target as Node) && close(false)
    const onMove = () => viewport.current && place(viewport.current, triggerOf(open), vertical)
    document.addEventListener('pointerdown', onDown, true)
    window.addEventListener('scroll', onMove, true)
    window.addEventListener('resize', onMove)
    return () => {
      document.removeEventListener('pointerdown', onDown, true)
      window.removeEventListener('scroll', onMove, true)
      window.removeEventListener('resize', onMove)
    }
  }, [open, close])

  useEffect(
    () => () => {
      clearTimers()
      for (const a of anims.current) a.cancel()
    },
    []
  )

  const toggle = (key: string) => {
    clearTimers()
    if (open === key && Date.now() - hoverOpenedAt.current > 500) return setOpen(null)
    setOpen(key)
  }

  // the pointer: opens after a short rest, switches at once while a panel is open, closes after leaving
  const onEnter = (e: PointerEvent, key: string | null) => {
    if (!hover || e.pointerType === 'touch') return
    clearTimers()
    if (key === null) return
    if (open) {
      if (open !== key) setOpen(key)
      return
    }
    openTimer.current = setTimeout(() => {
      hoverOpenedAt.current = Date.now()
      setOpen(key)
    }, OPEN_DELAY)
  }
  const onLeave = (e: PointerEvent) => {
    if (!hover || e.pointerType === 'touch') return
    clearTimeout(openTimer.current)
    closeTimer.current = setTimeout(() => setOpen(null), CLOSE_DELAY)
  }

  // focus leaving the whole navigation closes the panel
  const onBlur = (e: FocusEvent) => {
    const next = e.relatedTarget as Node | null
    if (next && !nav.current?.contains(next)) close(false)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const root = nav.current
    const target = e.target as HTMLElement
    if (!root) return
    const tops = [...root.querySelectorAll<HTMLElement>('[data-slot=navigation-menu-top]')]
    const top = tops.indexOf(target)
    const panel = target.closest<HTMLElement>('[data-slot=navigation-menu-content]')
    const openPanel = open ? document.getElementById(panelId(open)) : null
    const openTop = open ? tops.indexOf(triggerOf(open)!) : -1

    // the panel comes after the whole row in the page, so Tab is bridged to keep the order button, its links, next button
    if (e.key === 'Tab' && openPanel) {
      const list = links(openPanel)
      const to =
        !e.shiftKey && top >= 0 && top === openTop ? list[0]
        : !e.shiftKey && panel && target === list.at(-1) ? tops[openTop + 1]
        : e.shiftKey && panel && target === list[0] ? tops[openTop]
        : e.shiftKey && top >= 0 && top === openTop + 1 ? list.at(-1)
        : undefined
      if (to) {
        e.preventDefault()
        to.focus()
      }
      return
    }

    if (e.key === 'Escape' && open) {
      e.preventDefault()
      return close(true)
    }
    // the keys follow the layout: along the menu to move, across it toward the panel to enter
    const rtl = getComputedStyle(root).direction === 'rtl'
    const nextKey = vertical ? 'ArrowDown' : 'ArrowRight'
    const prevKey = vertical ? 'ArrowUp' : 'ArrowLeft'
    const enterKey =
      !vertical ? 'ArrowDown'
      : rtl ? 'ArrowLeft'
      : 'ArrowRight'
    const backKey = rtl ? 'ArrowRight' : 'ArrowLeft'

    // on the menu's own items: move along it, or open a panel and enter it
    if (top >= 0) {
      if (e.key === nextKey || e.key === prevKey) {
        e.preventDefault()
        const next = tops[(top + (e.key === nextKey ? 1 : -1) + tops.length) % tops.length]
        next.focus()
        // a panel that was open follows focus to the next button
        if (open) setOpen(next.dataset.key && next.getAttribute('aria-controls') ? next.dataset.key : null)
      } else if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault()
        tops[e.key === 'Home' ? 0 : tops.length - 1].focus()
      } else if (e.key === enterKey && target.getAttribute('aria-controls')) {
        e.preventDefault()
        focusIn.current = true
        if (open === target.dataset.key) links(document.getElementById(panelId(open))!)[0]?.focus()
        else setOpen(target.dataset.key!)
      }
      return
    }
    // in a panel: up and down move between its links; up from the first goes back to the button, and so does left beside a column
    if (panel && vertical && e.key === backKey) {
      e.preventDefault()
      return open && triggerOf(open)?.focus()
    }
    if (panel && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End')) {
      e.preventDefault()
      const list = links(panel)
      const i = list.indexOf(target)
      if (e.key === 'Home') return list[0]?.focus()
      if (e.key === 'End') return list.at(-1)?.focus()
      if (e.key === 'ArrowUp' && i <= 0) return open && triggerOf(open)?.focus()
      list[Math.min(list.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1))]?.focus()
    }
  }

  return (
    <nav ref={nav} aria-label={ariaLabel} data-slot='navigation-menu' data-orientation={orientation} className={tm('flex', vertical && 'flex-col', className)} onKeyDown={onKeyDown} onBlur={onBlur} {...rest}>
      <ul className={vertical ? 'flex w-full flex-col gap-0.5' : 'flex flex-wrap items-center gap-1'}>
        {items.map((item, i) => {
          const key = keyOf(item, i)
          const isOpen = open === key
          const look = topStyles({ size, radius, orientation })
          if (!item.items)
            return (
              <li key={key} onPointerEnter={(e) => onEnter(e, null)}>
                <a href={item.href} data-slot='navigation-menu-top' data-key={key} aria-current={item.current ? 'page' : undefined} className={look}>
                  {item.prefix}
                  {item.label}
                </a>
              </li>
            )
          return (
            <li key={key} onPointerEnter={(e) => onEnter(e, key)} onPointerLeave={onLeave}>
              <button
                type='button'
                data-slot='navigation-menu-top'
                data-key={key}
                data-open={isOpen || undefined}
                data-current={item.items.some((l) => l.current) || undefined}
                aria-expanded={isOpen}
                aria-controls={panelId(key)}
                onClick={() => toggle(key)}
                className={look}>
                {item.prefix}
                {item.label}
                <Chevron vertical={vertical} />
              </button>
            </li>
          )
        })}
      </ul>
      {/* one panel for every button, so a switch can move and resize it */}
      <div
        ref={viewport}
        popover='manual'
        data-slot='navigation-menu-panel'
        data-orientation={orientation}
        onPointerEnter={(e) => hover && e.pointerType !== 'touch' && clearTimers()}
        onPointerLeave={onLeave}
        // a link chosen in a single-page app doesn't reload the page: close the panel by hand
        onClick={(e) => (e.target as Element).closest('a[href]') && close(false)}
        className={panelStyles({ radius })}>
        {items.map((item, i) => {
          if (!item.items) return null
          const key = keyOf(item, i)
          const cols = item.columns ?? (item.items.length > 3 ? 2 : 1)
          return (
            <div key={key} id={panelId(key)} data-slot='navigation-menu-content' className='data-leaving:absolute data-leaving:inset-s-2 data-leaving:top-2'>
              <ul className={tm('grid gap-1', COLUMNS[cols])}>
                {item.items.map((link, j) => (
                  <li key={link.value ?? j}>
                    <a href={link.href} aria-current={link.current ? 'page' : undefined} className={linkStyles({ size, radius })}>
                      {link.prefix && <span className='flex size-8 shrink-0 items-center justify-center border border-border bg-surface text-foreground-muted [&_svg]:size-4'>{link.prefix}</span>}
                      <span className='flex min-w-0 flex-col gap-0.5'>
                        <span className='font-medium text-foreground-primary'>{link.label}</span>
                        {link.description && <span className='text-sm leading-snug text-foreground-muted'>{link.description}</span>}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              {item.footer && <div className='-mx-2 mt-2 -mb-2 border-t border-border px-4 py-3 text-sm text-foreground-muted'>{item.footer}</div>}
            </div>
          )
        })}
      </div>
    </nav>
  )
}
NavigationMenu.displayName = 'NavigationMenu'
export { NavigationMenu }

// types
export type NavigationLink = {
  /** a unique key; defaults to the position */
  value?: string
  label: ReactNode
  href: string
  /** a muted line under the label */
  description?: ReactNode
  /** an icon in a small box before the label */
  prefix?: ReactNode
  /** the page the person is on: `aria-current='page'` and a tint */
  current?: boolean
}

export type NavigationItem = {
  /** a unique key; defaults to the position */
  value?: string
  label: ReactNode
  /** an icon before the label */
  prefix?: ReactNode
  /** a link in the row; leave out when the item has `items` */
  href?: string
  /** the page the person is on */
  current?: boolean
  /** makes the item a button that opens a panel of these links */
  items?: NavigationLink[]
  /** columns in the panel: 1 by default, 2 with more than three links */
  columns?: 1 | 2 | 3
  /** a line at the foot of the panel, e.g. a link to everything */
  footer?: ReactNode
}

type Props = Omit<ComponentProps<'nav'>, 'children'> &
  VariantProps<typeof panelStyles> & {
    /** the row: links, and buttons with panels */
    items: NavigationItem[]
    /** a row for a header, or a column for a sidebar, whose panels open beside it */
    orientation?: 'horizontal' | 'vertical'
    /** opens a panel when the pointer rests on its button; clicks open it either way */
    hover?: boolean
    /** 12px text in `sm`, 14px in `md` and `lg` */
    size?: 'sm' | 'md' | 'lg'
  }

// consts
/** px between the button and its panel */
const GAP = 6
/** px kept free between a panel and the window edge */
const EDGE = 8
/** ms the pointer rests on a button before its panel opens */
const OPEN_DELAY = 150
/** ms after the pointer leaves before the panel closes, so it can cross the gap */
const CLOSE_DELAY = 250
/** ms for the panel to travel to the next button and take the new content's size */
const SWITCH = 280
/** ms for the old content to leave: it stays readable while the panel starts moving */
const LEAVE = 100
/** ms the new content waits, then it lands with the panel at SWITCH */
const ENTER_DELAY = 60
/** px the content slides while it comes in or goes out */
const SHIFT = 12
/**
 * The switch curve, shared by the panel and the new content so they land together: it moves
 * at once (a switch answers the pointer, so no slow start) and settles softly.
 */
const TRAVEL = 'cubic-bezier(.22,1,.36,1)'
/** the old content accelerates away, as something leaving does */
const EXIT = 'cubic-bezier(.4,0,1,1)'
const COLUMNS = { 1: 'w-72 max-w-full grid-cols-1', 2: 'w-[34rem] max-w-full grid-cols-2', 3: 'w-[48rem] max-w-full grid-cols-3' }

// functions
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max))

const links = (panel: HTMLElement) => [...panel.querySelectorAll<HTMLElement>('a[href]')]

/**
 * A row: under its button, its start edge on the button's. A column: beside its button, its first
 * link level with the button, on the other side when there is no room. Always inside the window.
 */
const place = (panel: HTMLElement, trigger: HTMLElement | null | undefined, vertical: boolean) => {
  if (!trigger) return
  const t = trigger.getBoundingClientRect()
  const b = panel.getBoundingClientRect()
  const vw = document.documentElement.clientWidth
  const vh = document.documentElement.clientHeight
  const rtl = getComputedStyle(trigger).direction === 'rtl'
  let x: number
  let y: number
  if (vertical) {
    const after = rtl ? t.left - b.width - GAP : t.right + GAP
    const before = rtl ? t.right + GAP : t.left - b.width - GAP
    const fits = rtl ? after >= EDGE : after + b.width <= vw - EDGE
    x = fits ? after : before
    const style = getComputedStyle(panel)
    y = t.top - parseFloat(style.paddingTop) - parseFloat(style.borderTopWidth)
  } else {
    x = rtl ? t.right - b.width : t.left
    y = t.bottom + GAP
  }
  panel.style.left = `${Math.round(clamp(x, EDGE, vw - b.width - EDGE))}px`
  panel.style.top = `${Math.round(vertical ? clamp(y, EDGE, vh - b.height - EDGE) : y)}px`
}

/** points down in a row, turning up while open; points toward the panel in a column */
const Chevron = ({ vertical }: { vertical: boolean }) => (
  <svg
    viewBox='0 0 16 16'
    fill='none'
    stroke='currentColor'
    strokeWidth='1.5'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
    className={tm('size-3.5! shrink-0 text-foreground-muted transition-transform duration-200 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none', vertical ? 'ms-auto -rotate-90 rtl:rotate-90' : 'in-data-open:rotate-180')}>
    <path d='M4 6l4 4 4-4' />
  </svg>
)

// styles
/** a link or button in the row: quiet until hovered, tinted while its panel is open, marked when it holds the current page */
const topStyles = cva(
  [
    'inline-flex shrink-0 cursor-pointer items-center gap-1.5 font-medium whitespace-nowrap text-foreground-muted no-underline outline-none select-none',
    'transition-colors duration-120 hover:bg-surface-secondary hover:text-foreground-primary data-open:bg-surface-secondary data-open:text-foreground-primary',
    'aria-[current=page]:text-foreground-primary data-current:text-foreground-primary',
    'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-eclipse dark:focus-visible:outline-snow',
  ],
  {
    variants: {
      size: {
        sm: 'h-7 px-2 text-sm [&_svg]:size-3.5',
        md: 'h-8 px-2.5 text-base [&_svg]:size-4',
        lg: 'h-9 px-3 text-base [&_svg]:size-4.5',
      },
      radius: { none: 'rounded-none', sm: 'rounded-sm', md: 'rounded-md', lg: 'rounded-lg', rounded: 'rounded-full' },
      // in a column every item is full width, so the hover tints line up
      orientation: { horizontal: null, vertical: 'flex w-full justify-start text-start' },
    },
    defaultVariants: { size: 'md', radius: 'none', orientation: 'horizontal' },
  }
)

/**
 * The panel: opens in 200ms, a fade with a 6px drop; closes in 120ms, a fade. While switching it
 * clips its content, which slides inside it. Reduced motion keeps the fades and drops the moves.
 */
const panelStyles = cva(
  [
    'fixed inset-auto m-0 max-w-[calc(100vw-16px)] overflow-visible p-2 data-switching:overflow-hidden',
    'border border-border bg-surface text-foreground-primary shadow-lg',
    'opacity-0 transition-[opacity,translate,display,overlay] transition-discrete duration-120 ease-[cubic-bezier(.2,.8,.2,1)]',
    'open:opacity-100 open:duration-200 starting:open:opacity-0',
    // it arrives from its button: dropping 6px under a row, sliding 6px out from beside a column
    'motion-safe:data-[orientation=horizontal]:starting:open:-translate-y-1.5',
    'motion-safe:data-[orientation=vertical]:starting:open:-translate-x-1.5 motion-safe:rtl:data-[orientation=vertical]:starting:open:translate-x-1.5',
  ],
  {
    variants: {
      // one step rounder than the links inside it
      radius: { none: 'rounded-none', sm: 'rounded-md', md: 'rounded-lg', lg: 'rounded-xl', rounded: 'rounded-xl' },
    },
    defaultVariants: { radius: 'none' },
  }
)

/** a link in a panel: an icon box, a label and a description */
const linkStyles = cva(
  [
    'flex items-start gap-3 no-underline outline-none',
    'transition-colors duration-120 hover:bg-surface-secondary focus-visible:bg-surface-secondary aria-[current=page]:bg-surface-secondary',
    'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-eclipse dark:focus-visible:outline-snow',
  ],
  {
    variants: {
      size: { sm: 'p-2 text-sm', md: 'p-2.5 text-base', lg: 'p-3 text-base' },
      radius: { none: 'rounded-none', sm: 'rounded-sm', md: 'rounded-md', lg: 'rounded-lg', rounded: 'rounded-lg' },
    },
    defaultVariants: { size: 'md', radius: 'none' },
  }
)
