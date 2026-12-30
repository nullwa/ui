import { Heart } from 'lucide-react'
import { defineStory } from '@/lib/story'
import { Rating } from '@/core/ui/rating'
import { Button } from '@/core/ui/button'

export const story = defineStory({
  file: import.meta.url,
  Component: Rating,
  args: {
    initial: { label: 'Your rating', defaultValue: 3, max: 5, step: 1, state: 'warning', size: 'md', showValue: false, clearable: false, disabled: false },
  },
  examples: {
    Basic: () => <Rating label='How was your stay?' name='stay' />,
    // `step={0.5}`: each half of a star is its own choice
    Halves: () => <Rating label='Your rating' step={0.5} defaultValue={3.5} state='warning' showValue />,
    // `readOnly` shows any score, cut where it falls
    ReadOnly: () => (
      <div className='flex items-center gap-1.5'>
        <Rating readOnly value={4.3} state='warning' showValue />
        <span className='text-base text-foreground-muted'>(128 reviews)</span>
      </div>
    ),
    // pressing the picked star again clears it
    Clearable: () => <Rating label='Rate this recipe' description='Press the same star again to clear it.' clearable defaultValue={4} />,
    // any outline icon: it is filled as far as the score goes
    Icon: () => <Rating label='How much do you love it?' icon={<Heart />} state='error' defaultValue={4} />,
    Max: () => <Rating label='How likely are you to recommend us?' max={10} defaultValue={7} showValue />,
    States: () => (
      <div className='flex flex-col gap-2'>
        <Rating readOnly value={4} state='default' />
        <Rating readOnly value={4} state='brand' />
        <Rating readOnly value={4} state='info' />
        <Rating readOnly value={4} state='success' />
        <Rating readOnly value={4} state='warning' />
        <Rating readOnly value={4} state='error' />
      </div>
    ),
    Sizes: () => (
      <div className='flex flex-col gap-4'>
        <Rating label='Small' size='sm' defaultValue={3} showValue />
        <Rating label='Medium' size='md' defaultValue={3} showValue />
        <Rating label='Large' size='lg' defaultValue={3} showValue />
      </div>
    ),
    Disabled: () => <Rating label='Your rating' description='You can rate it once it is delivered.' disabled />,
    // `required` blocks the form until a star is picked
    Validation: () => (
      <form method='dialog' className='flex flex-col items-start gap-4'>
        <Rating name='service' label='Service' description='1 is poor, 5 is excellent.' required />
        <div className='flex gap-2'>
          <Button type='submit' label='Send review' />
          <Button type='reset' variant='outline' state='neutral' label='Reset' />
        </div>
      </form>
    ),
    // `error`, from outside: shown at once, and the group is marked invalid
    Invalid: () => <Rating label='Your rating' defaultValue={2} error='You have already rated this order.' />,
  },
})
