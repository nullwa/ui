import { defineStory } from '@/lib/story'
import { Alert } from '@/core/ui/alert'
import { Button } from '@/core/ui/button'

export const story = defineStory({
  file: import.meta.url,
  Component: Alert,
  args: {
    initial: {
      title: 'Card expires soon',
      children: 'Your card ending in 4242 expires at the end of the month.',
      variant: 'default',
      state: 'warning',
      size: 'md',
      layout: 'stacked',
      radius: 'none',
      dismissible: true,
      className: 'max-w-md',
    },
  },
  examples: {
    Basic: () => (
      <Alert state='warning' title='Card expires soon' className='max-w-md'>
        Your card ending in 4242 expires at the end of the month.
      </Alert>
    ),
    // the card stays the same; the state colours the icon and sets how urgently it is read out
    States: () => (
      <div className='flex w-full max-w-md flex-col gap-3'>
        <Alert state='default' title='Changes are saved as you type'>
          Edits sync across your devices.
        </Alert>
        <Alert state='brand' title='New: shared folders'>
          Put projects in a folder and share it with your team.
        </Alert>
        <Alert state='info' title='Scheduled maintenance'>
          The API is read-only on Sunday from 02:00 to 03:00 UTC.
        </Alert>
        <Alert state='success' title='Domain connected'>
          acme.example now points to your site.
        </Alert>
        <Alert state='warning' title='Storage almost full'>
          You have used 9.2 of 10 GB.
        </Alert>
        <Alert state='error' title='Payment failed'>
          Your card was declined. Update it to keep your plan.
        </Alert>
      </div>
    ),
    // default is a quiet card; filled a tint; outline a border; solid the colour itself
    Variants: () => (
      <div className='flex w-full max-w-md flex-col gap-3'>
        <Alert variant='default' state='warning' title='Default'>
          A quiet card. The state colours only the icon.
        </Alert>
        <Alert variant='filled' state='warning' title='Filled'>
          A soft tint of the state colour.
        </Alert>
        <Alert variant='outline' state='warning' title='Outline'>
          The surface, with a border in the state colour.
        </Alert>
        <Alert variant='solid' state='warning' title='Solid' dismissible>
          The state colour itself, for the one thing that can't be missed.
        </Alert>
      </div>
    ),
    // sm for dense places like tables and side panels; lg for the top of a page
    Sizes: () => (
      <div className='flex w-full max-w-md flex-col gap-3'>
        <Alert size='sm' state='info' title='Small' dismissible>
          Dense places: tables, side panels, forms.
        </Alert>
        <Alert size='md' state='info' title='Medium' dismissible>
          The default.
        </Alert>
        <Alert size='lg' state='info' title='Large' dismissible>
          Roomy places: the top of a page, empty states.
        </Alert>
      </div>
    ),
    // a title is enough when it says it all
    TitleOnly: () => (
      <div className='flex w-full max-w-md flex-col gap-3'>
        <Alert state='success' title='Invite sent to grace@acme.example' />
        <Alert state='info' title='This page shows the last 30 days' dismissible />
      </div>
    ),
    // actions sit under the text
    Actions: () => (
      <Alert
        state='error'
        title='Payment failed'
        className='max-w-md'
        actions={
          <>
            <Button size='sm' label='Update card' />
            <Button size='sm' variant='ghost' state='neutral' label='Contact support' />
          </>
        }>
        Your card ending in 4242 was declined. We'll try again in 3 days.
      </Alert>
    ),
    // `inline` puts the actions at the end of the row; they wrap under the text when there isn't room
    Inline: () => (
      <div className='flex w-full max-w-xl flex-col gap-3'>
        <Alert layout='inline' state='brand' title='A new version is ready' actions={<Button size='sm' variant='outline' state='neutral' label='Reload' />} />
        <Alert layout='inline' variant='filled' state='warning' title='Trial ends in 3 days' dismissible actions={<Button size='sm' label='Add a card' />}>
          Your projects stay safe until then.
        </Alert>
      </div>
    ),
    // the × (or Escape, with focus inside) folds the alert away
    Dismissible: () => (
      <div className='flex w-full max-w-md flex-col gap-3'>
        <Alert dismissible state='success' title='Invite sent'>
          Grace will get an email with a link to join.
        </Alert>
        <Alert dismissible state='brand' title='Tip'>
          Press / anywhere to search.
        </Alert>
      </div>
    ),
    Radius: () => (
      <div className='flex w-full max-w-md flex-col gap-3'>
        <Alert radius='none' state='success' title='None' />
        <Alert radius='md' state='success' title='Medium' />
        <Alert radius='lg' state='success' title='Large' />
      </div>
    ),
  },
})
