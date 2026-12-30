import { CalendarDays } from 'lucide-react'
import { defineStory } from '@/lib/story'
import { HoverCard } from '@/core/ui/hover-card'
import { Avatar } from '@/core/ui/avatar'
import { Badge } from '@/core/ui/badge'
import { Button } from '@/core/ui/button'

export const story = defineStory({
  file: import.meta.url,
  Component: HoverCard,
  args: {
    initial: {
      side: 'bottom',
      align: 'start',
      size: 'md',
      radius: 'none',
      arrow: false,
      delay: 500,
      closeDelay: 200,
      disabled: false,
      content: (
        <>
          <p className='font-semibold'>Avatar</p>
          <p className='text-foreground-muted'>A person, team or product as a small image, or as initials when there is no image.</p>
        </>
      ),
      children: (
        <>
          <a href='#basic' className='font-medium underline underline-offset-4'>
            Avatar
          </a>
        </>
      ),
    },
    // the trigger and the card's content are not controls: the playground changes the card's props only
    fixed: {
      content: (
        <>
          <p className='font-semibold'>Avatar</p>
          <p className='text-foreground-muted'>A person, team or product as a small image, or as initials when there is no image.</p>
        </>
      ),
      children: (
        <>
          <a href='#basic' className='font-medium underline underline-offset-4'>
            Avatar
          </a>
        </>
      ),
    },
  },
  examples: {
    // rest the pointer on the name, or Tab to it; a click still follows the link
    Basic: () => (
      <HoverCard
        content={
          <div className='flex gap-3'>
            <Avatar fallback='AO' alt='' radius='rounded' size='lg' />
            <div className='flex min-w-0 flex-col gap-1'>
              <p className='font-semibold'>Amara Okafor</p>
              <p className='text-foreground-muted'>Product designer in Lagos. Works on the booking flow.</p>
              <p className='mt-1 flex items-center gap-1.5 text-sm text-foreground-muted'>
                <CalendarDays className='size-3.5' /> Joined in March 2024
              </p>
            </div>
          </div>
        }>
        <a href='#basic' className='font-medium underline underline-offset-4'>
          @amara
        </a>
      </HoverCard>
    ),
    // in a sentence: the text around it is a <div>, because the card's content has blocks in it
    InText: () => (
      <div className='max-w-md text-base'>
        The new header was reviewed by{' '}
        <HoverCard
          size='sm'
          content={
            <>
              <p className='font-semibold'>Jon Kim</p>
              <p className='text-foreground-muted'>Front-end developer, Design systems</p>
            </>
          }>
          <a href='#basic' className='font-medium underline underline-offset-4'>
            Jon Kim
          </a>
        </HoverCard>{' '}
        and ships with the next release.
      </div>
    ),
    // the pointer can move onto the card, and Tab goes into it
    Actions: () => (
      <HoverCard
        arrow
        align='center'
        content={
          <>
            <div className='flex items-center justify-between gap-3'>
              <p className='font-semibold'>Design systems</p>
              <Badge label='12 members' size='sm' variant='filled' state='neutral' />
            </div>
            <p className='text-foreground-muted'>Components, tokens and the docs.</p>
            <div className='flex gap-2'>
              <Button label='Follow' size='sm' />
              <Button label='Message' size='sm' variant='outline' state='neutral' />
            </div>
          </>
        }>
        <a href='#basic' className='font-medium underline underline-offset-4'>
          Design systems
        </a>
      </HoverCard>
    ),
    // any child works: one with nothing focusable, such as an avatar, can be reached with Tab
    AnyChild: () => (
      <HoverCard content={<p>Amara is out of office until 4 January.</p>} size='sm'>
        <Avatar fallback='AO' alt='Amara Okafor' radius='rounded' />
      </HoverCard>
    ),
    // `side` is a preference: near a window edge the card flips to the opposite side
    Sides: () => (
      <>
        {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
          <HoverCard key={side} side={side} align='center' arrow size='sm' content={<p>Opens on the {side}.</p>}>
            <Button label={side[0].toUpperCase() + side.slice(1)} variant='outline' state='neutral' />
          </HoverCard>
        ))}
      </>
    ),
    Sizes: () => (
      <>
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <HoverCard key={size} size={size} content={<p>A card in size {size}, with a short line of text.</p>}>
            <Button label={size} size={size} variant='outline' state='neutral' />
          </HoverCard>
        ))}
      </>
    ),
    Radius: () => (
      <>
        {(['none', 'sm', 'md', 'lg'] as const).map((radius) => (
          <HoverCard key={radius} radius={radius} size='sm' content={<p>Corner radius {radius}.</p>}>
            <Button label={radius} radius={radius} variant='outline' state='neutral' />
          </HoverCard>
        ))}
      </>
    ),
  },
})
