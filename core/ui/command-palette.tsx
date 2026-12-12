'use client'

import { type ComponentProps, type FC, type KeyboardEvent, type MouseEvent, type ReactNode, type SyntheticEvent, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { tm, cva, type VariantProps } from '@/core/utils/tw-merge'

/**
 * // core/ui/command-palette.tsx
 * Figma source: → Command Palette;
 *
 * A search box over the page that finds and runs commands: go to a page, create something,
 * change a setting. It opens with ⌘K (Ctrl+K on Windows and Linux) from anywhere on the page, or
 * from its trigger. Items are plain data: a label, an icon, a shortcut, a group, words it is
 * also found by, and a link or a function to run.
 *
 * Built on the native modal `<dialog>`, as Modal is: focus stays inside and goes back where it
 * was on close. The search box is an ARIA combobox: arrow keys move through the results while
 * typing continues, Enter runs the highlighted one, and Escape clears the search, then closes.
 */
const CommandPalette: FC<Props> = ({ items, onAction, trigger, open: openProp, defaultOpen = false, onOpenChange, shortcut = 'mod+k', hints = true, labels: labelsProp, size, radius, className, triggerClassName, ...rest }) => {
  const t = { ...LABELS, ...labelsProp }
  const id = useId()
  const listId = `${id}-list`
  const optionId = (value: string) => `${id}-option-${value}`
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const wrapper = useRef<HTMLSpanElement>(null)
  const pressedOutside = useRef(false)
  const [openState, setOpenState] = useState(defaultOpen)
  const open = openProp ?? openState
  const [query, setQuery] = useState('')
  const [active, setActive] = useState<string | null>(null)
  // set while the list scrolls a highlighted item into view, so the pointer resting on the list doesn't take the highlight back
  const keyboardMove = useRef(false)

  const setOpen = useCallback(
    (next: boolean) => {
      if (openProp === undefined) setOpenState(next)
      onOpenChange?.(next)
    },
    [openProp, onOpenChange]
  )
  const openRef = useRef(open)
  openRef.current = open
  const setOpenRef = useRef(setOpen)
  setOpenRef.current = setOpen

  // the matches, best first, kept in their groups
  const results = useMemo(() => search(items, query), [items, query])
  const flat = useMemo(() => results.flatMap((g) => g.items).filter((i) => !i.disabled), [results])
  const current = flat.find((i) => i.value === active) ?? flat[0]

  // opens or closes the dialog to match; each opening starts with an empty search
  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (open && !el.open) {
      setQuery('')
      setActive(null)
      el.showModal()
      input.current?.focus()
    } else if (!open && el.open) el.close()
    if (!open) return
    lockScroll()
    return unlockScroll
  }, [open])

  // the shortcut toggles it from anywhere on the page
  useEffect(() => {
    if (!shortcut) return
    const keys = shortcut.toLowerCase().split('+')
    const key = keys.at(-1)
    const onKey = (e: globalThis.KeyboardEvent) => {
      // a key another handler already took, such as a site search on the same shortcut, is left to it
      if (e.key.toLowerCase() !== key || e.repeat || e.defaultPrevented) return
      const mod = keys.includes('mod') ? e.metaKey || e.ctrlKey : true
      const match = mod && keys.includes('shift') === e.shiftKey && keys.includes('alt') === e.altKey && (keys.includes('mod') || (keys.includes('ctrl') === e.ctrlKey && keys.includes('meta') === e.metaKey))
      if (!match) return
      e.preventDefault()
      setOpenRef.current(!openRef.current)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [shortcut])

  // the trigger says what it opens and whether it is open
  useEffect(() => {
    const owner = wrapper.current?.querySelector<HTMLElement>(FOCUSABLE) ?? wrapper.current
    if (!owner || !trigger) return
    const self = owner === wrapper.current
    if (self) {
      owner.tabIndex = 0
      owner.setAttribute('role', 'button')
    }
    owner.setAttribute('aria-haspopup', 'dialog')
    owner.setAttribute('aria-controls', id)
    owner.setAttribute('aria-expanded', String(open))
    if (shortcut) owner.setAttribute('aria-keyshortcuts', shortcut.replace(/mod/i, 'Control'))
    return () => {
      for (const name of ['aria-haspopup', 'aria-controls', 'aria-expanded', 'aria-keyshortcuts']) owner.removeAttribute(name)
      if (self) {
        owner.removeAttribute('tabindex')
        owner.removeAttribute('role')
      }
    }
  }, [id, open, trigger, shortcut])

  // the highlighted result stays in view
  useEffect(() => {
    if (!current || !open) return
    document.getElementById(`${id}-option-${current.value}`)?.scrollIntoView({ block: 'nearest' })
  }, [id, current, open])

  const run = (item: CommandPaletteItem, el?: HTMLElement | null) => {
    if (item.disabled) return
    // a link runs through its own click, which the browser follows (or the app's router, through onSelect)
    if (item.href && el instanceof HTMLAnchorElement) return el.click()
    item.onSelect?.()
    onAction?.(item.value)
    setOpen(false)
  }

  const move = (to: number) => {
    if (!flat.length) return
    keyboardMove.current = true
    setActive(flat[(to + flat.length) % flat.length].value)
  }

  const onInputKey = (e: KeyboardEvent<HTMLInputElement>) => {
    const index = current ? flat.indexOf(current) : -1
    switch (e.key) {
      case 'ArrowDown':
        move(index + 1)
        break
      case 'ArrowUp':
        move(index - 1)
        break
      case 'PageDown':
        move(Math.min(index + 10, flat.length - 1))
        break
      case 'PageUp':
        move(Math.max(index - 10, 0))
        break
      case 'Enter':
        if (!current || e.nativeEvent.isComposing) return
        run(current, document.getElementById(optionId(current.value)))
        break
      case 'Escape':
        // the first Escape clears the search; the dialog's own `cancel` closes it on the next
        if (!query) return
        setQuery('')
        setActive(null)
        break
      default:
        return
    }
    e.preventDefault()
  }

  // Escape with an empty search: the browser fires `cancel` on the top modal only
  const onCancel = (e: SyntheticEvent) => {
    if (e.target !== dialog.current) return
    e.preventDefault()
    setOpen(false)
  }
  const onClose = (e: SyntheticEvent) => e.target === dialog.current && open && setOpen(false)
  const onPointerDown = (e: MouseEvent) => (pressedOutside.current = e.target === dialog.current)
  const onClick = (e: MouseEvent) => e.target === dialog.current && pressedOutside.current && setOpen(false)

  const count = flat.length

  return (
    <>
      {trigger && (
        <span
          ref={wrapper}
          data-slot='command-palette-trigger'
          className={tm('inline-flex w-fit', triggerClassName)}
          onClick={() => setOpen(true)}
          onKeyDown={(e) => e.target === wrapper.current && (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setOpen(true))}>
          {trigger}
        </span>
      )}
      <dialog ref={dialog} id={id} data-slot='command-palette' aria-label={t.title} onCancel={onCancel} onClose={onClose} onPointerDown={onPointerDown} onClick={onClick} className={tm(styles({ size, radius }), className)} {...rest}>
        <div className='flex max-h-[inherit] flex-col'>
          <div className={tm('flex shrink-0 items-center gap-2 border-b border-border', INPUT[size ?? 'md'])}>
            <SearchIcon />
            <input
              ref={input}
              role='combobox'
              aria-expanded='true'
              aria-controls={listId}
              aria-autocomplete='list'
              aria-activedescendant={current ? optionId(current.value) : undefined}
              autoComplete='off'
              autoCorrect='off'
              spellCheck={false}
              placeholder={t.placeholder}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setActive(null)
              }}
              onKeyDown={onInputKey}
              className='h-full min-w-0 flex-1 bg-transparent text-foreground-primary outline-none placeholder:text-foreground-muted'
            />
          </div>
          <div ref={list} id={listId} role='listbox' aria-label={t.results(count)} onPointerMove={() => (keyboardMove.current = false)} className='min-h-0 flex-1 overflow-y-auto overscroll-contain scrollbar-thin p-1 empty:hidden'>
            {results.map((group, g) => {
              const head = group.name ? `${id}-group-${g}` : undefined
              return (
                <div key={group.name ?? `group-${g}`} role='group' aria-labelledby={head} className='flex flex-col'>
                  {group.name && (
                    <div id={head} role='presentation' className={tm('px-2 pt-2 pb-1 font-medium text-foreground-muted', size === 'sm' ? 'text-xs' : 'text-sm')}>
                      {group.name}
                    </div>
                  )}
                  {group.items.map((item) => {
                    const selected = current?.value === item.value
                    const content = (
                      <>
                        {item.prefix && <span className='flex h-lh shrink-0 items-center text-foreground-muted'>{item.prefix}</span>}
                        <span className='flex min-w-0 flex-1 flex-col'>
                          <span className='truncate'>{item.label}</span>
                          {item.description && <span className='truncate text-sm text-foreground-muted'>{item.description}</span>}
                        </span>
                        {item.suffix && <span className='flex h-lh shrink-0 items-center ps-3 text-sm text-foreground-muted'>{item.suffix}</span>}
                      </>
                    )
                    const common = {
                      'id': optionId(item.value),
                      'role': 'option',
                      'aria-selected': selected,
                      'aria-disabled': item.disabled || undefined,
                      'tabIndex': -1,
                      'data-selected': selected || undefined,
                      'onPointerMove': () => !keyboardMove.current && !item.disabled && item.value !== current?.value && setActive(item.value),
                      'onMouseDown': (e: MouseEvent) => e.preventDefault(),
                      'className': option({ size, radius }),
                    }
                    return item.href && !item.disabled ?
                        <a
                          key={item.value}
                          href={item.href}
                          {...common}
                          onClick={(e) => {
                            if (item.onSelect) e.preventDefault()
                            item.onSelect?.()
                            onAction?.(item.value)
                            setOpen(false)
                          }}>
                          {content}
                        </a>
                      : <div key={item.value} {...common} onClick={() => run(item)}>
                          {content}
                        </div>
                  })}
                </div>
              )
            })}
          </div>
          {count === 0 && <p className={tm('px-4 text-center text-base text-foreground-muted', size === 'lg' ? 'py-12' : 'py-8')}>{t.empty}</p>}
          {/* the number of results, read out as it changes */}
          <p aria-live='polite' className='sr-only'>
            {query ? t.results(count) : ''}
          </p>
          {hints && (
            <div aria-hidden='true' className='flex shrink-0 items-center gap-4 border-t border-border px-3 py-2 text-sm text-foreground-muted max-sm:hidden'>
              <span className='flex items-center gap-1.5'>
                <KeyCap>↑</KeyCap>
                <KeyCap>↓</KeyCap>
                {t.move}
              </span>
              <span className='flex items-center gap-1.5'>
                <KeyCap>↵</KeyCap>
                {t.select}
              </span>
              <span className='flex items-center gap-1.5'>
                <KeyCap>Esc</KeyCap>
                {t.close}
              </span>
            </div>
          )}
        </div>
      </dialog>
    </>
  )
}
CommandPalette.displayName = 'CommandPalette'
export { CommandPalette }

// types
export type CommandPaletteItem = {
  /** passed to `onAction`; unique within the palette */
  value: string
  label: string
  /** a second line under the label */
  description?: string
  /** an icon before the label */
  prefix?: ReactNode
  /** text after the label, usually a keyboard shortcut */
  suffix?: ReactNode
  /** items with the same group are listed together under its name */
  group?: string
  /** more words it is found by, such as "settings" for "Preferences" */
  keywords?: string[]
  /** a link to open */
  href?: string
  /** what the item does; `onAction` on the palette hears every item too */
  onSelect?: () => void
  disabled?: boolean
}

type Props = Omit<ComponentProps<'dialog'>, 'open' | 'children'> &
  VariantProps<typeof styles> & {
    /** what it searches */
    items: CommandPaletteItem[]
    /** called with the item's value when an item is chosen */
    onAction?: (value: string) => void
    /** the element that opens it on a click, such as a search button in a header */
    trigger?: ReactNode
    /** opens or closes it from outside; leave unset to let it keep its own state */
    open?: boolean
    /** opens it on the first render */
    defaultOpen?: boolean
    /** called with `true` when it opens and `false` when it closes */
    onOpenChange?: (open: boolean) => void
    /** the keys that open it from anywhere on the page: `mod` is ⌘ on a Mac and Ctrl elsewhere; `false` for none */
    shortcut?: string | false
    /** the row of keyboard hints at the bottom */
    hints?: boolean
    /** the words it uses, for other languages */
    labels?: Partial<typeof LABELS>
    /** classes for the inline wrapper around the trigger */
    triggerClassName?: string
  }

type Group = { name?: string; items: CommandPaletteItem[] }

// consts
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
const LABELS = {
  title: 'Command palette',
  placeholder: 'Type a command or search…',
  empty: 'No results found.',
  results: (count: number) => `${count} ${count === 1 ? 'result' : 'results'}`,
  move: 'to move',
  select: 'to select',
  close: 'to close',
}
const INPUT = { sm: 'h-10 px-3 text-sm [&>svg]:size-3.5', md: 'h-12 px-4 text-base [&>svg]:size-4', lg: 'h-14 px-5 text-base [&>svg]:size-4.5' }

// functions
/**
 * How well an item matches the search: the label starting with it beats a word in the label starting
 * with it, which beats the label or a keyword holding it, which beats its letters in order. 0 is no match.
 */
function score(item: CommandPaletteItem, q: string) {
  const label = item.label.toLowerCase()
  if (label.startsWith(q)) return 5
  if (label.split(/[\s\-_/]+/).some((w) => w.startsWith(q))) return 4
  if (label.includes(q)) return 3
  const words = [item.description ?? '', ...(item.keywords ?? [])].join(' ').toLowerCase()
  if (words.split(/[\s\-_/]+/).some((w) => w.startsWith(q))) return 2
  if (words.includes(q)) return 1.5
  // letters in order, e.g. "nwp" for "New project"
  let at = 0
  for (const ch of label) if (ch === q[at]) at++
  return at === q.length ? 1 : 0
}

/** the items that match, best first, each group led by its best match; with no search, as given */
function search(items: CommandPaletteItem[], query: string): Group[] {
  const q = query.trim().toLowerCase()
  const ranked =
    q ?
      items
        .map((item, i) => ({ item, i, s: score(item, q) }))
        .filter((r) => r.s > 0)
        .sort((a, b) => b.s - a.s || a.i - b.i)
        .map((r) => r.item)
    : items
  const groups: Group[] = []
  for (const item of ranked) {
    const group = groups.find((g) => g.name === item.group)
    if (group) group.items.push(item)
    else groups.push({ name: item.group, items: [item] })
  }
  return groups
}

/**
 * Stops the page scrolling behind an open dialog by cancelling wheel and touch moves, except over a part of
 * it that can still scroll that way. The same lock as Modal and Drawer, kept on `globalThis`, so the three
 * share one, and each file can be copied alone.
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

const SearchIcon = () => (
  <svg viewBox='0 0 16 16' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' aria-hidden='true' className='shrink-0 text-foreground-muted'>
    <circle cx='7' cy='7' r='4.5' />
    <path d='M10.5 10.5L14 14' />
  </svg>
)

const KeyCap = ({ children }: { children: ReactNode }) => <kbd className='inline-flex h-5 min-w-5 items-center justify-center border border-b-2 border-border bg-surface px-1 font-sans text-xs text-foreground-primary'>{children}</kbd>

// styles
/**
 * Near the top of the window, so the results grow downward without moving the search box. Opens over
 * 200ms, rising 8px from 96%; closes in 120ms, as Modal does. Reduced motion: it only fades.
 */
const styles = cva(
  [
    'fixed inset-x-0 top-[12vh] mx-auto mb-auto h-fit max-h-[min(32rem,calc(100dvh-24vh))] w-[calc(100vw-2rem)] overflow-hidden border border-border bg-surface p-0 text-foreground-primary shadow-xl outline-none',
    'opacity-0 open:opacity-100 starting:open:opacity-0',
    'motion-safe:translate-y-1 motion-safe:scale-[.98] motion-safe:open:translate-y-0 motion-safe:open:scale-100 motion-safe:starting:open:translate-y-2 motion-safe:starting:open:scale-[.96]',
    'transition-[opacity,translate,scale,display,overlay] transition-discrete duration-120 ease-in open:duration-200 open:ease-[cubic-bezier(.22,1,.36,1)]',
    'backdrop:bg-black/40 backdrop:opacity-0 backdrop:transition-[opacity,display,overlay] backdrop:transition-discrete backdrop:duration-120',
    'open:backdrop:opacity-100 open:backdrop:duration-200 starting:open:backdrop:opacity-0 dark:backdrop:bg-black/60',
  ],
  {
    variants: {
      size: { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-2xl' },
      radius: { none: 'rounded-none', sm: 'rounded-sm', md: 'rounded-md', lg: 'rounded-xl' },
    },
    defaultVariants: { size: 'md', radius: 'none' },
  }
)

/** a result: tinted while highlighted, by the arrow keys or the pointer */
const option = cva(
  ['flex w-full shrink-0 cursor-pointer items-center gap-2 text-start text-foreground-primary no-underline outline-none select-none', 'data-selected:bg-surface-secondary aria-disabled:cursor-not-allowed aria-disabled:opacity-50'],
  {
    variants: {
      size: {
        sm: 'px-2 py-1 text-sm [&_svg]:size-3.5',
        md: 'px-2 py-2 text-base [&_svg]:size-4',
        lg: 'px-2.5 py-2.5 text-base [&_svg]:size-4.5',
      },
      radius: { none: 'rounded-none', sm: 'rounded-sm', md: 'rounded-md', lg: 'rounded-lg' },
    },
    defaultVariants: { size: 'md', radius: 'none' },
  }
)
