import { defineStory } from '@/lib/story'
import { Calendar } from '@/core/ui/calendar'
import { Button } from '@/core/ui/button'

export const story = defineStory({
  file: import.meta.url,
  Component: Calendar,
  args: {
    initial: {
      mode: 'single',
      defaultValue: '2026-12-18',
      locale: 'en-US',
      disabled: false,
      readOnly: false,
      variant: 'card',
      state: 'default',
      size: 'md',
      radius: 'none',
    },
  },
  examples: {
    Basic: () => <Calendar aria-label='Delivery day' />,
    // values are ISO dates, so they pass from a server component as is
    Value: () => <Calendar defaultValue='2026-12-18' />,
    // two months side by side; the band follows the pointer while the end is picked; a range can't run over a booked night
    Range: () => <Calendar mode='range' aria-label='Stay' defaultMonth='2026-12-01' min='2026-12-12' disabledDates={['2026-12-24', '2026-12-25', '2027-01-08']} />,
    // any number of days; with `maxSelected`, the rest close once it's reached
    Multiple: () => <Calendar mode='multiple' aria-label='Workshop days' defaultValue={['2026-12-15', '2026-12-17']} maxSelected={3} defaultMonth='2026-12-01' />,
    // no deliveries on weekends or before tomorrow
    Unavailable: () => <Calendar aria-label='Delivery day' min='2026-12-13' max='2027-01-31' disabledWeekdays={[0, 6]} disabledDates={['2026-12-25', '2027-01-01']} defaultMonth='2026-12-01' />,
    // a dot on the days with something on
    Marked: () => <Calendar aria-label='Events' marked={['2026-12-03', '2026-12-09', '2026-12-16', '2026-12-22', '2026-12-31']} markedLabel='has events' defaultMonth='2026-12-01' readOnly />,
    // children make a footer under the days
    Footer: () => (
      <Calendar defaultValue='2026-12-18' radius='md'>
        Delivery from 8 AM to 6 PM. Free on orders over €50.
      </Calendar>
    ),
    // `name` sends the picked days; a form reset puts back `defaultValue`
    Form: () => (
      <form method='dialog' className='flex flex-col items-start gap-3'>
        <Calendar mode='range' name='stay' aria-label='Stay' defaultMonth='2026-12-01' months={1} />
        <div className='flex gap-2'>
          <Button type='submit' label='Book' />
          <Button type='reset' variant='outline' label='Reset' />
        </div>
      </form>
    ),
    Locale: () => (
      <div className='flex flex-wrap items-start gap-4'>
        <Calendar locale='fr-FR' defaultValue='2026-12-31' />
        <Calendar locale='de-DE' defaultValue='2026-12-31' />
      </div>
    ),
    // `plain` has no frame, to sit inside a card or a panel of your own
    Variants: () => (
      <div className='flex flex-wrap items-start gap-4'>
        <Calendar variant='card' defaultValue='2026-12-18' />
        <Calendar variant='plain' defaultValue='2026-12-18' />
      </div>
    ),
    // `state` fills the picked days
    States: () => (
      <div className='flex flex-wrap items-start gap-4'>
        <Calendar state='brand' mode='range' months={1} defaultValue={{ start: '2026-12-14', end: '2026-12-18' }} />
        <Calendar state='success' mode='multiple' defaultValue={['2026-12-08', '2026-12-15', '2026-12-22']} />
      </div>
    ),
    Sizes: () => (
      <div className='flex flex-wrap items-start gap-4'>
        <Calendar size='sm' defaultValue='2026-12-18' />
        <Calendar size='md' defaultValue='2026-12-18' />
        <Calendar size='lg' defaultValue='2026-12-18' />
      </div>
    ),
    Radius: () => (
      <div className='flex flex-wrap items-start gap-4'>
        <Calendar radius='none' defaultValue='2026-12-18' />
        <Calendar radius='md' defaultValue='2026-12-18' />
        <Calendar radius='rounded' defaultValue='2026-12-18' />
      </div>
    ),
  },
})
