import { CircleCheck, Clock, Sparkles, X } from 'lucide-react'
import { defineStory } from '@/lib/story'
import { Badge } from '@/core/ui/badge'
import { Button } from '@/core/ui/button'

export const story = defineStory({
  file: import.meta.url,
  Component: Badge,
  args: {
    initial: { label: 'Badge', state: 'default', variant: 'solid', size: 'md', radius: 'none' },
  },
  examples: {
    Variants: () => (
      <>
        <Badge label='Solid' variant='solid' />
        <Badge label='Filled' variant='filled' />
        <Badge label='Outline' variant='outline' />
        <Badge label='Ghost' variant='ghost' />
      </>
    ),
    States: () => (
      <>
        <Badge label='Default' state='default' variant='filled' />
        <Badge label='Neutral' state='neutral' variant='filled' />
        <Badge label='Brand' state='brand' variant='filled' />
        <Badge label='Info' state='info' variant='filled' />
        <Badge label='Success' state='success' variant='filled' />
        <Badge label='Warning' state='warning' variant='filled' />
        <Badge label='Error' state='error' variant='filled' />
      </>
    ),
    // an icon and a word together, so the status never depends on colour alone
    Status: () => (
      <>
        <Badge label='Active' state='success' variant='filled' prefix={<CircleCheck />} />
        <Badge label='Pending' state='warning' variant='filled' prefix={<Clock />} />
        <Badge label='Failed' state='error' variant='filled' prefix={<X />} />
        <Badge label='New' state='brand' variant='filled' prefix={<Sparkles />} />
      </>
    ),
    // a small dot in the text colour, for presence and live states
    Dot: () => (
      <>
        <Badge label='Online' state='success' variant='outline' radius='rounded' prefix={<span className='size-1.5 rounded-full bg-current' />} />
        <Badge label='Away' state='warning' variant='outline' radius='rounded' prefix={<span className='size-1.5 rounded-full bg-current' />} />
        <Badge label='Offline' state='neutral' variant='outline' radius='rounded' prefix={<span className='size-1.5 rounded-full bg-current' />} />
      </>
    ),
    // `count` uses tabular figures, and a single digit makes a square
    Counts: () => (
      <>
        <Badge count={3} state='brand' />
        <Badge count={12} state='brand' radius='rounded' />
        <Badge count={128} state='error' radius='rounded' />
        <Badge label='Unread' count={12} state='neutral' variant='filled' />
      </>
    ),
    Sizes: () => (
      <>
        <Badge label='Small' size='sm' variant='filled' />
        <Badge label='Medium' size='md' variant='filled' />
        <Badge label='Large' size='lg' variant='filled' />
      </>
    ),
    Radius: () => (
      <>
        <Badge label='None' radius='none' variant='filled' />
        <Badge label='Small' radius='sm' variant='filled' />
        <Badge label='Medium' radius='md' variant='filled' />
        <Badge label='Large' radius='lg' variant='filled' />
        <Badge label='Rounded' radius='rounded' variant='filled' />
      </>
    ),
    // a count inside a button, passed as its `suffix`
    InButton: () => <Button label='Inbox' variant='outline' state='neutral' suffix={<Badge count={4} state='brand' size='sm' radius='rounded' />} />,
  },
})
