import { defineStory } from '@/lib/story'
import { Loader } from '@/core/ui/loader'
import { Button } from '@/core/ui/button'

export const story = defineStory({
  file: import.meta.url,
  Component: Loader,
  args: {
    initial: { label: 'Generating summary', variant: 'drive', state: 'default', size: 'md', timer: true },
  },
  examples: {
    // the grid alone, as a small spinner; screen readers hear "Loading"
    Basic: () => <Loader />,
    Variants: () => (
      <div className='flex items-center gap-8'>
        <Loader variant='drive' size='lg' aria-label='Loading, drive' />
        <Loader variant='dots' size='lg' aria-label='Loading, dots' />
        <Loader variant='orbit' size='lg' aria-label='Loading, orbit' />
      </div>
    ),
    // say what is happening, in a few words; the timer comes with the label
    Labels: () => (
      <div className='flex flex-col gap-4'>
        <Loader label='Generating summary' />
        <Loader label='Exporting 1,240 rows' variant='dots' />
        <Loader label='Building project' variant='orbit' timer={false} />
      </div>
    ),
    Sizes: () => (
      <div className='flex flex-col gap-4'>
        <Loader size='sm' label='Small' />
        <Loader size='md' label='Medium' />
        <Loader size='lg' label='Large' />
      </div>
    ),
    // `current` takes the colour of the text around it
    States: () => (
      <div className='flex flex-wrap items-center gap-6'>
        <Loader state='default' aria-label='Default' />
        <Loader state='brand' aria-label='Brand' />
        <Loader state='info' aria-label='Info' />
        <Loader state='success' aria-label='Success' />
        <Loader state='warning' aria-label='Warning' />
        <Loader state='error' aria-label='Error' />
        <span className='flex items-center gap-2 text-foreground-primary'>
          <Loader state='current' size='sm' aria-label='Current' /> current
        </span>
      </div>
    ),
    // in place of the content that is on its way
    InCard: () => (
      <div className='flex w-full max-w-md flex-col gap-3 border border-border bg-surface p-4'>
        <span className='text-sm font-medium text-foreground-primary'>Meeting notes</span>
        <Loader label='Writing your summary' />
      </div>
    ),
    // a whole panel waiting: the large grid on its own, centred
    Panel: () => (
      <div className='flex h-40 w-full max-w-md flex-col items-center justify-center gap-3 border border-dashed border-border'>
        <Loader size='lg' aria-label='Loading the report' />
        <span className='text-sm text-foreground-muted'>Loading the report</span>
      </div>
    ),
    // a button keeps its own spinner: use `loading` on the Button, not a Loader inside it
    WithButton: () => <Button label='Export' loading />,
  },
})
