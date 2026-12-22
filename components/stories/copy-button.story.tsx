import { defineStory } from '@/lib/story'
import { CopyButton } from '@/core/ui/copy-button'
import { Input } from '@/core/ui/input'
import { Tooltip } from '@/core/ui/tooltip'

export const story = defineStory({
  file: import.meta.url,
  Component: CopyButton,
  args: {
    initial: { value: 'https://example.com/invite/7f3k', label: 'Copy link', variant: 'outline', state: 'neutral', size: 'md', radius: 'none', disabled: false },
  },
  examples: {
    // an icon on its own; `aria-label` says what it copies
    Basic: () => (
      <div className='flex items-center gap-2 border border-border bg-surface-secondary py-1 ps-3 pe-1'>
        <code className='text-sm text-foreground-primary'>bun add tailwind-merge</code>
        <CopyButton value='bun add tailwind-merge' aria-label='Copy command' size='sm' />
      </div>
    ),
    WithLabel: () => <CopyButton value='https://example.com/invite/7f3k' label='Copy link' variant='outline' />,
    // as an input's `suffix`
    InAField: () => (
      <Input
        label='Invite link'
        readOnly
        defaultValue='https://example.com/invite/7f3k'
        suffix={<CopyButton value='https://example.com/invite/7f3k' aria-label='Copy invite link' size='sm' className='-me-2' />}
        className='max-w-xs'
      />
    ),
    WithTooltip: () => (
      <Tooltip content='Copy order number'>
        <CopyButton value='A-1042' aria-label='Copy order number' />
      </Tooltip>
    ),
    Variants: () => (
      <>
        <CopyButton value='Ghost' label='Ghost' />
        <CopyButton value='Outline' label='Outline' variant='outline' />
        <CopyButton value='Filled' label='Filled' variant='filled' />
        <CopyButton value='Solid' label='Solid' variant='solid' state='default' />
      </>
    ),
    Sizes: () => (
      <>
        <CopyButton value='Small' label='Small' variant='outline' size='sm' />
        <CopyButton value='Medium' label='Medium' variant='outline' size='md' />
        <CopyButton value='Large' label='Large' variant='outline' size='lg' />
      </>
    ),
  },
})
