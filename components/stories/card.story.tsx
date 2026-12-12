import { ArrowUpRight, Ellipsis } from 'lucide-react'
import { defineStory } from '@/lib/story'
import { Card } from '@/core/ui/card'
import { Badge } from '@/core/ui/badge'
import { Button } from '@/core/ui/button'

export const story = defineStory({
  file: import.meta.url,
  Component: Card,
  args: {
    initial: { title: 'Design review', description: 'Every Thursday at 14:00', children: 'Bring one screen you are stuck on.', variant: 'outline', size: 'md', radius: 'none', className: 'w-80' },
  },
  examples: {
    // a title, a line under it, a body and actions
    Basic: () => (
      <Card
        className='w-full max-w-sm'
        title='Team plan'
        description='For teams that share projects.'
        footer={
          <>
            <Button label='Upgrade' />
            <Button label='Compare plans' variant='ghost' state='neutral' />
          </>
        }>
        <p>
          <span className='text-2xl font-semibold'>€12</span> <span className='text-foreground-muted'>per member, per month</span>
        </p>
      </Card>
    ),
    // `action` puts a button beside the title, such as a menu of more actions
    WithAction: () => (
      <Card className='w-full max-w-sm' title='Monthly revenue' description='March 2026' action={<Button aria-label='More actions' prefix={<Ellipsis />} variant='ghost' state='neutral' size='sm' />}>
        <p className='flex items-baseline gap-2'>
          <span className='text-2xl font-semibold tabular-nums'>€48,210</span>
          <Badge label='+12%' state='success' variant='filled' size='sm' />
        </p>
      </Card>
    ),
    // `href` makes the whole card one link; hover lifts it, and the focus ring goes round the card
    Link: () => (
      <div className='grid w-full max-w-2xl gap-3 sm:grid-cols-2'>
        <Card href='#install' title='Install' description='Add the components to a Next.js app.' footer={<ArrowUpRight className='size-4 text-foreground-muted' />} />
        <Card href='#theming' title='Theming' description='Change the colours, radius and type.' footer={<ArrowUpRight className='size-4 text-foreground-muted' />} />
      </div>
    ),
    // `media` sits at the top, edge to edge
    Media: () => (
      <Card
        className='w-full max-w-sm'
        media={
          <svg viewBox='0 0 320 120' role='img' aria-label='Visits per day this week, rising towards Friday' className='block w-full bg-surface-secondary'>
            {[38, 52, 46, 64, 80, 58, 42].map((h, i) => (
              <rect key={i} x={24 + i * 42} y={110 - h} width='26' height={h} className={i === 4 ? 'fill-brand' : 'fill-foreground-muted/30'} />
            ))}
          </svg>
        }
        title='Visits this week'
        description='Friday was the busiest day.'
      />
    ),
    Variants: () => (
      <div className='grid w-full max-w-3xl gap-3 sm:grid-cols-3'>
        <Card variant='outline' title='Outline' description='A border on the page colour.' />
        <Card variant='filled' title='Filled' description='A tint, no border.' />
        <Card variant='elevated' title='Elevated' description='A border and a shadow.' />
      </div>
    ),
    Sizes: () => (
      <div className='flex w-full flex-wrap items-start justify-center gap-3'>
        <Card size='sm' className='w-56' title='Small' description='12px padding.' />
        <Card size='md' className='w-60' title='Medium' description='16px padding.' />
        <Card size='lg' className='w-64' title='Large' description='24px padding.' />
      </div>
    ),
    Radius: () => (
      <div className='grid w-full max-w-3xl gap-3 sm:grid-cols-4'>
        <Card radius='none' title='none' />
        <Card radius='sm' title='sm' />
        <Card radius='md' title='md' />
        <Card radius='lg' title='lg' />
      </div>
    ),
  },
})
