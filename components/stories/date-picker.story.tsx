import { defineStory } from '@/lib/story'
import { DatePicker } from '@/core/ui/date-picker'
import { Button } from '@/core/ui/button'

export const story = defineStory({
  file: import.meta.url,
  Component: DatePicker,
  args: {
    initial: {
      label: 'Check-in',
      description: 'Type it, or pick it from the calendar',
      type: 'date',
      locale: 'en-US',
      required: false,
      disabled: false,
      variant: 'outline',
      state: 'default',
      size: 'md',
      radius: 'none',
      className: 'max-w-xs',
    },
  },
  examples: {
    Basic: () => <DatePicker label='Check-in' className='max-w-xs' />,
    // the value is an ISO date, so it passes from a server component as is
    Value: () => <DatePicker label='Due date' defaultValue='2026-12-31' description='Invoices are due by the end of the year' className='max-w-xs' />,
    // days outside `min` and `max` can't be picked, and typing one shows a message
    Limits: () => <DatePicker label='Delivery' min='2026-12-14' max='2027-01-15' defaultValue='2026-12-18' description='Between Dec 14 and Jan 15' className='max-w-xs' />,
    // `type='time'` holds a time, '14:30': typed on any clock, or picked from a list every `timeStep` minutes
    Time: () => <DatePicker type='time' label='Reminder' defaultValue='09:30' timeStep={15} description='Any minute can be typed' className='max-w-xs' />,
    // `type='datetime'` holds both, '2026-12-31T14:30': a date and a time side by side, the calendar and the times together
    DateTime: () => <DatePicker type='datetime' label='Meeting' defaultValue='2026-12-18T14:30' description='Pick a day, then a time' className='max-w-xs' />,
    // limits take the type's format; a datetime's first and last day also limit the times
    TimeLimits: () => (
      <div className='flex w-full max-w-xs flex-col gap-4'>
        <DatePicker type='time' label='Opening hours' min='09:00' max='17:30' description='9:00 AM to 5:30 PM' />
        <DatePicker type='datetime' label='Pickup' min='2026-12-14T10:00' max='2026-12-24T16:00' description='From Dec 14, 10:00 AM, to Dec 24, 4:00 PM' />
      </div>
    ),
    // `mode='range'` picks an interval: the first pick is the start, the second the end, with the band following the pointer between them
    Range: () => <DatePicker mode='range' label='Stay' defaultValue={{ start: '2026-12-18', end: '2026-12-22' }} description='Check-in and check-out' className='max-w-sm' />,
    // a range takes the same limits; the end can't come before the start, typed or picked
    RangeLimits: () => <DatePicker mode='range' label='Leave' min='2026-12-14' max='2027-02-28' description='Up to the end of February' className='max-w-sm' />,
    // a range sends two values under its `name`, start then end: `data.getAll('trip')`
    RangeForm: () => (
      <form method='dialog' className='flex w-full max-w-sm flex-col items-start gap-3'>
        <DatePicker mode='range' state='brand' label='Trip' name='trip' required />
        <Button type='submit' label='Search flights' />
      </form>
    ),
    // `locale` sets the format and the calendar's words; `weekStartsOn` the first column
    Locale: () => (
      <div className='flex w-full max-w-xs flex-col gap-4'>
        <DatePicker label='Arrivée' locale='fr-FR' defaultValue='2026-12-31' />
        <DatePicker label='Anreise' locale='de-DE' defaultValue='2026-12-31' />
        <DatePicker label='Arrival (UK)' locale='en-GB' weekStartsOn={1} defaultValue='2026-12-31' />
      </div>
    ),
    // `name` sends the date as 2026-12-31; `required` blocks the submit until there's one
    Form: () => (
      <form method='dialog' className='flex w-full max-w-xs flex-col items-start gap-3'>
        <DatePicker label='Date of birth' name='birthday' max='2026-12-12' required />
        <div className='flex gap-2'>
          <Button type='submit' label='Save' />
          <Button type='reset' variant='outline' label='Reset' />
        </div>
      </form>
    ),
    Variants: () => (
      <div className='flex w-full max-w-xs flex-col gap-4'>
        <DatePicker variant='outline' label='Outline' />
        <DatePicker variant='filled' label='Filled' />
      </div>
    ),
    // `state` colours the border and the picked day; `error` replaces the hint
    States: () => (
      <div className='flex w-full max-w-xs flex-col gap-4'>
        <DatePicker state='brand' label='Brand' defaultValue='2026-12-24' />
        <DatePicker state='success' label='Success' defaultValue='2026-12-24' description='That day is free' />
        <DatePicker label='Start date' defaultValue='2026-12-24' error='The office is closed that day.' />
        <DatePicker disabled label='Disabled' defaultValue='2026-12-24' />
      </div>
    ),
    Sizes: () => (
      <div className='flex w-full max-w-xs flex-col gap-4'>
        <DatePicker size='sm' label='Small' />
        <DatePicker size='md' label='Medium' />
        <DatePicker size='lg' label='Large' />
      </div>
    ),
    Radius: () => (
      <div className='flex w-full max-w-xs flex-col gap-4'>
        <DatePicker radius='none' aria-label='None' placeholder='None' />
        <DatePicker radius='md' aria-label='Medium' placeholder='Medium' />
        <DatePicker radius='rounded' aria-label='Rounded' placeholder='Rounded' />
      </div>
    ),
  },
})
