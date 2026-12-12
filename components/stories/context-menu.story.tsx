import { ArrowRightLeft, Copy, ExternalLink, FileText, Folder, Link2, Pencil, Scissors, Share2, Star, Trash2 } from 'lucide-react'
import { defineStory } from '@/lib/story'
import { ContextMenu, type ContextMenuItem } from '@/core/ui/context-menu'

/** the dashed area the examples right-click in */
const AREA = 'flex h-40 w-full max-w-md items-center justify-center border border-dashed border-separator-tertiary text-sm text-foreground-muted select-none'

const FILE: ContextMenuItem[] = [
  { value: 'open', label: 'Open', prefix: <FileText />, suffix: 'Enter' },
  { value: 'rename', label: 'Rename', prefix: <Pencil />, suffix: 'F2' },
  { value: 'duplicate', label: 'Duplicate', prefix: <Copy />, suffix: 'Ctrl D' },
  { value: 'star', label: 'Add to starred', prefix: <Star />, group: 'organise' },
  { value: 'delete', label: 'Delete', prefix: <Trash2 />, suffix: 'Del', destructive: true, group: 'danger' },
]

export const story = defineStory({
  file: import.meta.url,
  Component: ContextMenu,
  args: {
    initial: {
      'size': 'md',
      'radius': 'none',
      'disabled': false,
      'aria-label': 'File actions',
      'items': FILE,
      'triggerClassName': 'w-full max-w-md',
      'children': (
        <>
          <div className={AREA}>Right-click here</div>
        </>
      ),
    },
    // the items and the area are not controls: the playground changes the menu's props only
    fixed: {
      items: FILE,
      children: (
        <>
          <div className={AREA}>Right-click here</div>
        </>
      ),
    },
  },
  examples: {
    // right-click, or focus the area and press the Menu key or Shift + F10; groups get a line between them
    Basic: () => (
      <ContextMenu aria-label='File actions' items={FILE} triggerClassName='w-full max-w-md'>
        <div tabIndex={0} className={AREA}>
          Right-click here
        </div>
      </ContextMenu>
    ),
    // `items` on an item opens a submenu beside it: on hover, or with the right arrow key
    Submenu: () => (
      <ContextMenu
        aria-label='File actions'
        triggerClassName='w-full max-w-md'
        items={[
          { value: 'cut', label: 'Cut', prefix: <Scissors />, suffix: 'Ctrl X' },
          { value: 'copy', label: 'Copy', prefix: <Copy />, suffix: 'Ctrl C' },
          {
            value: 'move',
            label: 'Move to',
            prefix: <ArrowRightLeft />,
            group: 'place',
            items: [
              { value: 'move-design', label: 'Design', prefix: <Folder /> },
              { value: 'move-research', label: 'Research', prefix: <Folder /> },
              {
                value: 'move-archive',
                label: 'Archive',
                prefix: <Folder />,
                items: [
                  { value: 'move-2025', label: '2025', prefix: <Folder /> },
                  { value: 'move-2026', label: '2026', prefix: <Folder /> },
                ],
              },
            ],
          },
          {
            value: 'share',
            label: 'Share',
            prefix: <Share2 />,
            group: 'place',
            items: [
              { value: 'share-link', label: 'Copy link', prefix: <Link2 /> },
              { value: 'share-team', label: 'With the team' },
              { value: 'share-public', label: 'Publish to the web', disabled: true },
            ],
          },
        ]}>
        <div tabIndex={0} className={AREA}>
          Right-click for submenus
        </div>
      </ContextMenu>
    ),
    // `checked` makes a checkbox item; keep the values in state and flip them in onAction
    Checkboxes: () => (
      <ContextMenu
        aria-label='View'
        triggerClassName='w-full max-w-md'
        items={[
          { value: 'grid', label: 'Show grid', checked: true, suffix: "Ctrl '" },
          { value: 'rulers', label: 'Show rulers', checked: false, suffix: 'Ctrl R' },
          { value: 'guides', label: 'Show guides', checked: true },
          { value: 'snap', label: 'Snap to pixels', checked: false, group: 'snap' },
        ]}>
        <div tabIndex={0} className={AREA}>
          Right-click the canvas
        </div>
      </ContextMenu>
    ),
    // an item with `href` is a real link: it opens in a new tab with a middle click too; disabled items are skipped by the keys
    LinksAndDisabled: () => (
      <ContextMenu
        aria-label='Page actions'
        triggerClassName='w-full max-w-md'
        items={[
          { value: 'docs', label: 'Open the docs', href: '/base/popover', prefix: <ExternalLink /> },
          { value: 'select', label: 'See Select', href: '/base/select', prefix: <ExternalLink /> },
          { value: 'paste', label: 'Paste', prefix: <Copy />, suffix: 'Ctrl V', disabled: true, group: 'edit' },
        ]}>
        <div tabIndex={0} className={AREA}>
          Right-click here
        </div>
      </ContextMenu>
    ),
    // one menu per row: each row opens the menu for itself
    List: () => (
      <ul className='flex w-full max-w-md flex-col divide-y divide-border border border-border'>
        {['Q3 report.pdf', 'Brand guide.fig', 'Roadmap.md'].map((name) => (
          <li key={name}>
            <ContextMenu aria-label={`Actions for ${name}`} items={FILE}>
              <div
                tabIndex={0}
                className='flex items-center gap-2 px-3 py-2.5 text-base text-foreground-primary outline-none select-none hover:bg-surface-secondary focus-visible:bg-surface-secondary in-data-[state=open]:bg-surface-secondary'>
                <FileText className='size-4 text-foreground-muted' />
                {name}
              </div>
            </ContextMenu>
          </li>
        ))}
      </ul>
    ),
    // sm uses 12px text, md and lg 14px; each step has more room
    Sizes: () => (
      <div className='grid w-full grid-cols-3 gap-3'>
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <ContextMenu key={size} size={size} aria-label={`File actions, ${size}`} items={FILE}>
            <div className={AREA.replace('h-40', 'h-28')}>{size}</div>
          </ContextMenu>
        ))}
      </div>
    ),
    Radius: () => (
      <div className='grid w-full grid-cols-4 gap-3'>
        {(['none', 'sm', 'md', 'lg'] as const).map((radius) => (
          <ContextMenu key={radius} radius={radius} aria-label={`File actions, radius ${radius}`} items={FILE}>
            <div className={AREA.replace('h-40', 'h-28')}>{radius}</div>
          </ContextMenu>
        ))}
      </div>
    ),
  },
})
