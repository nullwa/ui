import { House } from 'lucide-react'
import { defineStory } from '@/lib/story'
import { Breadcrumb } from '@/core/ui/breadcrumb'
import { Avatar } from '@/core/ui/avatar'
import { Badge } from '@/core/ui/badge'

export const story = defineStory({
  file: import.meta.url,
  Component: Breadcrumb,
  args: {
    initial: {
      items: [
        { label: 'Home', href: '#' },
        { label: 'Projects', href: '#' },
        { label: 'Marketing', href: '#' },
        { label: 'Spring campaign', href: '#' },
        { label: 'Assets', href: '#' },
        { label: 'Hero banner' },
      ],
      maxItems: 4,
      itemsBefore: 1,
      itemsAfter: 2,
      separator: 'chevron',
      size: 'md',
    },
  },
  examples: {
    // the last item is the current page: it never links, and has aria-current='page'
    Basic: () => (
      <Breadcrumb
        items={[
          { label: 'Home', href: '#' },
          { label: 'Settings', href: '#' },
          { label: 'Billing' },
        ]}
      />
    ),
    // past `maxItems`, the middle collapses into "…"; click it to show the hidden levels in place
    Collapsed: () => (
      <Breadcrumb
        items={[
          { label: 'Home', href: '#' },
          { label: 'Projects', href: '#' },
          { label: 'Marketing', href: '#' },
          { label: 'Spring campaign', href: '#' },
          { label: 'Assets', href: '#' },
          { label: 'Hero banner' },
        ]}
      />
    ),
    // `itemsBefore` and `itemsAfter` choose how many levels stay visible on each side of "…"
    KeepMore: () => (
      <Breadcrumb
        maxItems={5}
        itemsBefore={2}
        itemsAfter={2}
        items={[
          { label: 'Home', href: '#' },
          { label: 'Docs', href: '#' },
          { label: 'Components', href: '#' },
          { label: 'Forms', href: '#' },
          { label: 'Inputs', href: '#' },
          { label: 'Checkbox', href: '#' },
          { label: 'Card variant' },
        ]}
      />
    ),
    WithIcon: () => (
      <Breadcrumb
        items={[
          { label: 'Home', href: '#', icon: <House /> },
          { label: 'Library', href: '#' },
          { label: 'Photos' },
        ]}
      />
    ),
    Separators: () => (
      <div className='flex flex-col gap-3'>
        <Breadcrumb separator='chevron' items={[{ label: 'Home', href: '#' }, { label: 'Library', href: '#' }, { label: 'Photos' }]} />
        <Breadcrumb separator='slash' items={[{ label: 'Home', href: '#' }, { label: 'Library', href: '#' }, { label: 'Photos' }]} />
        <Breadcrumb separator={<span className='select-none'>·</span>} items={[{ label: 'Home', href: '#' }, { label: 'Library', href: '#' }, { label: 'Photos' }]} />
      </div>
    ),
    Sizes: () => (
      <div className='flex flex-col gap-3'>
        <Breadcrumb size='sm' items={[{ label: 'Home', href: '#' }, { label: 'Library', href: '#' }, { label: 'Photos' }]} />
        <Breadcrumb size='md' items={[{ label: 'Home', href: '#' }, { label: 'Library', href: '#' }, { label: 'Photos' }]} />
      </div>
    ),
    // long labels are cut with an ellipsis; the full label shows on hover
    LongLabels: () => (
      <Breadcrumb
        items={[
          { label: 'Home', href: '#' },
          { label: 'Quarterly business reviews and planning', href: '#' },
          { label: 'Third quarter results, final version for the board' },
        ]}
      />
    ),
    // a label can be any element; `title` gives it a plain-text name for the hover title and the "…" list
    CustomLabels: () => (
      <Breadcrumb
        items={[
          {
            href: '#',
            title: 'Acme',
            label: (
              <span className='flex items-center gap-1.5'>
                <Avatar alt='' fallback='A' size='sm' radius='sm' className='size-5 text-xs' />
                Acme
              </span>
            ),
          },
          { label: 'Settings', href: '#' },
          {
            title: 'Billing',
            label: (
              <span className='flex items-center gap-1.5'>
                Billing
                <Badge label='Beta' size='sm' state='brand' variant='filled' />
              </span>
            ),
          },
        ]}
      />
    ),
  },
})