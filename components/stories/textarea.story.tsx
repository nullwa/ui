import { defineStory } from '@/lib/story'
import { Textarea } from '@/core/ui/textarea'
import { Button } from '@/core/ui/button'

export const story = defineStory({
  file: import.meta.url,
  Component: Textarea,
  args: {
    initial: {
      label: 'Message',
      description: 'Tell us what happened, in a few lines.',
      placeholder: 'Write your message…',
      maxLength: 500,
      rows: 3,
      maxRows: 12,
      autoResize: true,
      variant: 'outline',
      state: 'default',
      size: 'md',
      radius: 'none',
      required: false,
      disabled: false,
      className: 'max-w-md',
    },
  },
  examples: {
    Basic: () => <Textarea label='Notes' placeholder='Anything we should know?' className='max-w-md' />,
    Description: () => <Textarea label='Bio' description='Shown on your public profile.' placeholder='A line or two about you' className='max-w-md' />,
    // it grows with the text, from `rows` lines up to `maxRows`, then scrolls
    AutoResize: () => <Textarea label='Release notes' rows={2} maxRows={6} description='Type or paste a few paragraphs: it grows to 6 lines, then scrolls.' className='max-w-md' />,
    // `autoResize={false}` keeps the height of `rows`, with a handle to drag it taller
    Fixed: () => <Textarea label='Address' autoResize={false} rows={4} placeholder={'Street\nCity\nPostcode'} className='max-w-md' />,
    // `maxLength` adds a count: amber in the last tenth, red at the limit, read out as it runs out
    Count: () => <Textarea label='Headline' maxLength={80} defaultValue='Small, sharp components for people who ship' description='Keep it short.' className='max-w-md' />,
    // submit it empty or too short: the message shows under the field, and the field gets focus
    Validation: () => (
      <form method='dialog' className='flex w-full max-w-md flex-col items-start gap-3'>
        <Textarea label='Feedback' name='feedback' required minLength={20} description='At least 20 characters.' />
        <div className='flex gap-2'>
          <Button type='submit' label='Send' />
          <Button type='reset' variant='outline' label='Reset' />
        </div>
      </form>
    ),
    Error: () => <Textarea label='Comment' defaultValue='Check out https://example.com' error='Links aren’t allowed in comments.' className='max-w-md' />,
    // as on Input: `outline` sits on the page, `filled` sits in a panel
    Variants: () => (
      <div className='flex w-full max-w-md flex-col gap-4'>
        <Textarea variant='outline' label='Outline' placeholder='The default' />
        <Textarea variant='filled' label='Filled' placeholder='A tinted field' />
      </div>
    ),
    States: () => (
      <div className='flex w-full max-w-md flex-col gap-4'>
        <Textarea state='brand' label='Brand' placeholder='Focus me' rows={2} />
        <Textarea state='success' label='Success' defaultValue='Looks good.' rows={2} />
        <Textarea state='warning' label='Warning' defaultValue='This will be public.' rows={2} />
        <Textarea disabled label='Disabled' defaultValue='Read only for now.' rows={2} />
      </div>
    ),
    Sizes: () => (
      <div className='flex w-full max-w-md flex-col gap-4'>
        <Textarea size='sm' label='Small' placeholder='Dense forms' rows={2} />
        <Textarea size='md' label='Medium' placeholder='The default' rows={2} />
        <Textarea size='lg' label='Large' placeholder='The main task' rows={2} />
      </div>
    ),
    Radius: () => (
      <div className='flex w-full max-w-md flex-col gap-4'>
        <Textarea radius='none' aria-label='None' placeholder='None' rows={2} />
        <Textarea radius='md' aria-label='Medium' placeholder='Medium' rows={2} />
        <Textarea radius='lg' aria-label='Large' placeholder='Large' rows={2} />
      </div>
    ),
  },
})
