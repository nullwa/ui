import { ArrowRight, Download, Plus, Send, Settings, Trash } from 'lucide-react'
import { defineStory } from '@/lib/story'
import { Button } from '@/core/ui/button'

export const story = defineStory({
  file: import.meta.url,
  Component: Button,
  args: {
    initial: { label: 'Click me', state: 'default', variant: 'solid', size: 'md', radius: 'none', disabled: false, loading: false, suffix: undefined, prefix: undefined },
  },
  examples: {
    // one primary action, then lower emphasis for each step down in importance
    Hierarchy: () => (
      <>
        <Button label='Publish' state='brand' />
        <Button label='Save draft' variant='outline' state='neutral' />
        <Button label='Cancel' variant='ghost' state='neutral' />
      </>
    ),
    // `className` is merged with tailwind-merge, so layout classes like `w-full` just work
    FullWidth: () => (
      <div className='flex w-full max-w-sm flex-col gap-2'>
        <Button label='Continue with email' state='brand' size='lg' className='w-full' />
        <Button label='Create an account' variant='outline' state='neutral' size='lg' className='w-full' />
      </div>
    ),
    Variants: () => (
      <>
        <Button label='Solid' variant='solid' />
        <Button label='Filled' variant='filled' />
        <Button label='Outline' variant='outline' />
        <Button label='Ghost' variant='ghost' />
        <Button label='Link' variant='link' />
      </>
    ),
    States: () => (
      <>
        <Button label='Default' state='default' />
        <Button label='Neutral' state='neutral' />
        <Button label='Brand' state='brand' />
        <Button label='Info' state='info' />
        <Button label='Success' state='success' />
        <Button label='Warning' state='warning' />
        <Button label='Error' state='error' />
      </>
    ),
    Sizes: () => (
      <>
        <Button label='Small' size='sm' />
        <Button label='Medium' size='md' />
        <Button label='Large' size='lg' />
      </>
    ),
    Radius: () => (
      <>
        <Button label='None' radius='none' />
        <Button label='Small' radius='sm' />
        <Button label='Medium' radius='md' />
        <Button label='Large' radius='lg' />
        <Button label='Rounded' radius='rounded' />
      </>
    ),
    WithIcon: () => (
      <>
        <Button label='Publish' state='brand' prefix={<Send />} />
        <Button label='Export' variant='outline' state='neutral' prefix={<Download />} />
        <Button label='Continue' variant='ghost' suffix={<ArrowRight />} />
      </>
    ),
    // with no `label`, the button turns square; `aria-label` gives it an accessible name
    IconOnly: () => (
      <>
        <Button prefix={<Plus />} aria-label='Add item' />
        <Button prefix={<Settings />} aria-label='Settings' variant='outline' radius='md' state='neutral' />
        <Button prefix={<Trash />} aria-label='Delete' state='error' radius='rounded' />
      </>
    ),
    // set `loading` while the request is in flight, e.g. `loading={isSaving}`
    Loading: () => <Button label='Save changes' state='brand' loading />,
    // a disabled button is dimmed, ignores clicks and is skipped by the Tab key
    Disabled: () => (
      <>
        <Button label='Solid' disabled />
        <Button label='Outline' variant='outline' state='neutral' disabled />
        <Button label='Ghost' variant='ghost' disabled />
      </>
    ),
    // pair a destructive action with a safe, lower-emphasis choice
    Destructive: () => (
      <>
        <Button label='Cancel' variant='outline' state='neutral' />
        <Button label='Delete project' state='error' prefix={<Trash />} />
      </>
    ),
  },
})
