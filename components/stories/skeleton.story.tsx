import { defineStory } from '@/lib/story'
import { Skeleton } from '@/core/ui/skeleton'
import { Avatar } from '@/core/ui/avatar'
import { Button } from '@/core/ui/button'
import { Badge } from '@/core/ui/badge'

export const story = defineStory({
  file: import.meta.url,
  Component: Skeleton,
  args: {
    initial: {
      shape: 'text',
      lines: 3,
      size: 'md',
      animation: 'pulse',
      radius: 'none',
      className: 'max-w-sm',
    },
  },
  examples: {
    // a block fills its width at 96px tall: set both with className
    Basic: () => <Skeleton className='h-32 max-w-sm' />,
    // each line is as tall as a line of 14px text, so the paragraph doesn't jump when it loads
    Text: () => <Skeleton shape='text' lines={4} className='max-w-md' />,
    // build the shape of what's coming; the region says it is busy, the skeletons stay silent
    Card: () => (
      <div aria-busy='true' aria-label='Loading profile' className='flex w-full max-w-sm flex-col gap-4 border border-border bg-surface p-4'>
        <div className='flex items-center gap-3'>
          <Skeleton shape='circle' size='lg' />
          <div className='flex flex-1 flex-col'>
            <Skeleton shape='text' className='w-1/2' />
            <Skeleton shape='text' size='sm' className='w-1/3' />
          </div>
        </div>
        <Skeleton className='h-36' />
        <Skeleton shape='text' lines={2} />
      </div>
    ),
    // a list: the same row a few times
    List: () => (
      <ul aria-busy='true' aria-label='Loading messages' className='flex w-full max-w-md flex-col divide-y divide-border border border-border'>
        {[0, 1, 2].map((i) => (
          <li key={i} className='flex items-center gap-3 p-3'>
            <Skeleton shape='circle' />
            <div className='flex flex-1 flex-col'>
              <Skeleton shape='text' className='w-2/5' />
              <Skeleton shape='text' size='sm' />
            </div>
          </li>
        ))}
      </ul>
    ),
    // `shimmer` sweeps a band of light across instead of fading
    Shimmer: () => (
      <div className='flex w-full max-w-sm items-center gap-3'>
        <Skeleton shape='circle' size='lg' animation='shimmer' />
        <div className='flex flex-1 flex-col'>
          <Skeleton shape='text' animation='shimmer' className='w-1/2' />
          <Skeleton shape='text' size='sm' animation='shimmer' />
        </div>
      </div>
    ),
    // wrap real content: while `loading`, the skeleton takes its exact size; set it false to show the content
    FitContent: () => (
      <div className='flex flex-col gap-4'>
        <div className='flex items-center gap-3'>
          <Skeleton loading radius='rounded'>
            <Avatar fallback='AO' alt='Amara Okafor' radius='rounded' />
          </Skeleton>
          <Skeleton loading>
            <Badge label='Product designer' />
          </Skeleton>
          <Skeleton loading>
            <Button label='Follow' />
          </Skeleton>
        </div>
        <div className='flex items-center gap-3'>
          <Skeleton loading={false} radius='rounded'>
            <Avatar fallback='AO' alt='Amara Okafor' radius='rounded' />
          </Skeleton>
          <Skeleton loading={false}>
            <Badge label='Product designer' />
          </Skeleton>
          <Skeleton loading={false}>
            <Button label='Follow' />
          </Skeleton>
        </div>
      </div>
    ),
    // text lines match 12, 14 and 16px text; circles match the Avatar sizes
    Sizes: () => (
      <div className='flex w-full max-w-md flex-col gap-4'>
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <div key={size} className='flex items-center gap-3'>
            <Skeleton shape='circle' size={size} />
            <Skeleton shape='text' size={size} className='flex-1' />
          </div>
        ))}
      </div>
    ),
    Radius: () => (
      <div className='grid w-full max-w-md grid-cols-5 gap-3'>
        {(['none', 'sm', 'md', 'lg', 'rounded'] as const).map((radius) => (
          <Skeleton key={radius} radius={radius} className='h-16' />
        ))}
      </div>
    ),
    // a still skeleton, for places where motion would distract
    Still: () => <Skeleton shape='text' lines={3} animation='none' className='max-w-sm' />,
  },
})
