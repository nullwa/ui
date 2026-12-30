import { Check, CircleX, GitCommitHorizontal, House, Package, Rocket, Truck } from 'lucide-react'
import { defineStory } from '@/lib/story'
import { Timeline, TimelineItem } from '@/core/ui/timeline'
import { Avatar } from '@/core/ui/avatar'
import { Card } from '@/core/ui/card'

export const story = defineStory({
  file: import.meta.url,
  Component: Timeline,
  args: {
    initial: { layout: 'stacked', variant: 'filled', state: 'brand', size: 'md', radius: 'rounded' },
    // the events are not controls: the playground changes the timeline's props only
    fixed: {
      children: (
        <>
          <TimelineItem icon={<Check />} title='Order placed' time='28 Dec, 09:12' dateTime='2026-12-28T09:12' />
          <TimelineItem icon={<Truck />} title='On its way' time='Today, 08:40' dateTime='2026-12-30T08:40' description='The courier has your parcel.' status='current' />
          <TimelineItem icon={<House />} title='Delivered' time='Expected tomorrow' status='upcoming' />
        </>
      ),
    },
  },
  examples: {
    Basic: () => (
      <Timeline radius='rounded' className='max-w-sm'>
        <TimelineItem title='Invoice paid' time='Today, 14:05' dateTime='2026-12-30T14:05' description='€240.00 by bank transfer.' />
        <TimelineItem title='Reminder sent' time='22 December' dateTime='2026-12-22' />
        <TimelineItem title='Invoice created' time='8 December' dateTime='2026-12-08' />
      </Timeline>
    ),
    // `icon` turns the dot into a box, and `state` gives each event its colour
    Icons: () => (
      <Timeline radius='rounded' className='max-w-sm'>
        <TimelineItem icon={<Rocket />} state='success' title='Deployed to production' time='14:05' dateTime='2026-12-30T14:05' />
        <TimelineItem icon={<CircleX />} state='error' title='Build failed' time='13:48' dateTime='2026-12-30T13:48' description='Two tests did not pass.' />
        <TimelineItem icon={<GitCommitHorizontal />} title='3 commits pushed' time='13:45' dateTime='2026-12-30T13:45' />
      </Timeline>
    ),
    // `status`: a halo on the current step, and a hollow marker after a dashed line for what is still to come
    Status: () => (
      <Timeline state='brand' radius='rounded' className='max-w-sm'>
        <TimelineItem icon={<Check />} title='Order placed' time='28 December' dateTime='2026-12-28' />
        <TimelineItem icon={<Package />} title='Being packed' time='Today' dateTime='2026-12-30' status='current' />
        <TimelineItem icon={<Truck />} title='On its way' status='upcoming' />
        <TimelineItem icon={<House />} title='Delivered' time='Expected 2 January' dateTime='2027-01-02' status='upcoming' />
      </Timeline>
    ),
    // `layout='split'`: the times in a column of their own, as wide as the longest
    Split: () => (
      <Timeline layout='split' radius='rounded' className='max-w-md'>
        <TimelineItem time='09:00' dateTime='09:00' title='Doors open' description='Coffee and badges in the lobby.' />
        <TimelineItem time='10:30' dateTime='10:30' title='Opening talk' />
        <TimelineItem time='All day' title='Workshops' description='Four rooms on the first floor.' />
      </Timeline>
    ),
    // `marker` replaces the whole marker; a small avatar is as big as the `lg` one
    Avatars: () => (
      <Timeline size='lg' className='max-w-sm'>
        <TimelineItem marker={<Avatar size='sm' radius='rounded' alt='' fallback='AM' />} title='Ana Moreau commented' time='2 hours ago' dateTime='2026-12-30T12:00'>
          <Card description='Can we ship the new header this week?' size='sm' />
        </TimelineItem>
        <TimelineItem marker={<Avatar size='sm' radius='rounded' alt='' fallback='JK' />} title='Jon Kim opened the request' time='Yesterday' dateTime='2026-12-29' />
      </Timeline>
    ),
    Variants: () => (
      <div className='grid w-full max-w-lg grid-cols-3 gap-6'>
        <Timeline variant='filled' state='brand'>
          <TimelineItem icon={<Check />} title='Filled' time='The default' />
          <TimelineItem icon={<Truck />} title='Shipped' />
        </Timeline>
        <Timeline variant='outline' state='brand'>
          <TimelineItem icon={<Check />} title='Outline' time='Quieter' />
          <TimelineItem icon={<Truck />} title='Shipped' />
        </Timeline>
        <Timeline variant='solid' state='brand'>
          <TimelineItem icon={<Check />} title='Solid' time='Stronger' />
          <TimelineItem icon={<Truck />} title='Shipped' />
        </Timeline>
      </div>
    ),
    States: () => (
      <Timeline radius='rounded' className='max-w-sm'>
        <TimelineItem state='default' title='Default' />
        <TimelineItem state='brand' title='Brand' />
        <TimelineItem state='info' title='Info' />
        <TimelineItem state='success' title='Success' />
        <TimelineItem state='warning' title='Warning' />
        <TimelineItem state='error' title='Error' />
      </Timeline>
    ),
    Sizes: () => (
      <div className='grid w-full max-w-lg grid-cols-3 gap-6'>
        <Timeline size='sm' radius='rounded'>
          <TimelineItem icon={<Check />} title='Small' time='09:12' />
          <TimelineItem title='Shipped' time='10:40' />
        </Timeline>
        <Timeline size='md' radius='rounded'>
          <TimelineItem icon={<Check />} title='Medium' time='09:12' />
          <TimelineItem title='Shipped' time='10:40' />
        </Timeline>
        <Timeline size='lg' radius='rounded'>
          <TimelineItem icon={<Check />} title='Large' time='09:12' />
          <TimelineItem title='Shipped' time='10:40' />
        </Timeline>
      </div>
    ),
  },
})
