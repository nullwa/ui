import { defineStory } from '@/lib/story'
import { Separator } from '@/core/ui/separator'
import { Button } from '@/core/ui/button'

export const story = defineStory({
  file: import.meta.url,
  Component: Separator,
  args: {
    initial: { orientation: 'horizontal', variant: 'solid', decorative: true, label: '' },
  },
  examples: {
    // between two parts of a column
    Basic: () => (
      <div className='flex w-full max-w-sm flex-col gap-3 text-base'>
        <div>
          <p className='font-semibold text-foreground-primary'>Northwind</p>
          <p className='text-foreground-muted'>The workspace for the design team.</p>
        </div>
        <Separator />
        <p className='text-foreground-muted'>12 members · 4 projects</p>
      </div>
    ),
    // a vertical line takes the height of its row
    Vertical: () => (
      <div className='flex h-6 items-center gap-3 text-base text-foreground-primary'>
        <span>Blog</span>
        <Separator orientation='vertical' />
        <span>Docs</span>
        <Separator orientation='vertical' />
        <span>Source</span>
      </div>
    ),
    // text in the middle of the line, between two ways to do the same thing
    WithLabel: () => (
      <div className='flex w-full max-w-sm flex-col gap-4'>
        <Button label='Continue with GitHub' variant='outline' state='neutral' className='w-full' />
        <Separator label='or' />
        <Button label='Continue with email' className='w-full' />
      </div>
    ),
    Dashed: () => (
      <div className='flex w-full max-w-sm flex-col gap-4'>
        <Separator variant='dashed' />
        <Separator variant='dashed' label='New messages' />
      </div>
    ),
  },
})
