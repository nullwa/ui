import { defineStory } from '@/lib/story'
import { Loader } from '@/core/ui/loader'

export const story = defineStory({
  file: import.meta.url,
  Component: Loader,
  args: {
    initial: { label: 'churning', variant: 'drive' },
  },
  examples: {
    Variants: () => (
      <div className='flex flex-col gap-4'>
        <Loader variant='drive' label='Drive' />
        <Loader variant='dots' label='Dots' />
        <Loader variant='orbit' label='Orbit' />
      </div>
    ),
    // say what is happening, in a few words
    Labels: () => (
      <div className='flex flex-col gap-4'>
        <Loader label='Generating summary' />
        <Loader label='Exporting 1,240 rows' variant='dots' />
        <Loader label='Building project' variant='orbit' />
      </div>
    ),
    // in place of the content that is on its way
    InCard: () => (
      <div className='flex w-full max-w-md flex-col gap-3 border border-border bg-surface p-4'>
        <span className='text-sm font-medium text-foreground-primary'>Meeting notes</span>
        <Loader label='Writing your summary' />
      </div>
    ),
  },
})
