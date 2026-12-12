import { defineStory } from '@/lib/story'
import { Checkbox } from '@/core/ui/checkbox'
import { Button } from '@/core/ui/button'

export const story = defineStory({
  file: import.meta.url,
  Component: Checkbox,
  args: {
    initial: {
      label: 'Email me about product updates',
      description: 'One message a month. Unsubscribe at any time.',
      variant: 'default',
      placement: 'start',
      state: 'default',
      size: 'md',
      radius: 'none',
      defaultChecked: true,
      indeterminate: false,
      disabled: false,
    },
  },
  examples: {
    Basic: () => <Checkbox label='Remember me' name='remember' />,
    // the description is linked to the input, so screen readers read it after the label
    Description: () => <Checkbox label='Email me about product updates' description='One message a month. Unsubscribe at any time.' defaultChecked />,
    // a fieldset and legend name the set for screen readers
    Group: () => (
      <fieldset className='flex flex-col gap-3'>
        <legend className='mb-3 text-sm font-medium text-foreground-primary'>Notify me about</legend>
        <Checkbox label='Comments' name='notify' value='comments' defaultChecked />
        <Checkbox label='Mentions' name='notify' value='mentions' defaultChecked />
        <Checkbox label='New followers' name='notify' value='followers' />
      </fieldset>
    ),
    // the parent is mixed while only some of its children are checked
    Indeterminate: () => (
      <div className='flex flex-col gap-3'>
        <Checkbox label='All files' indeterminate />
        <div className='flex flex-col gap-3 ps-7'>
          <Checkbox label='Documents' defaultChecked />
          <Checkbox label='Images' />
          <Checkbox label='Videos' defaultChecked />
        </div>
      </div>
    ),
    // the whole card toggles the checkbox, and a checked card takes the state colour as its border
    Card: () => (
      <div className='flex w-full max-w-md flex-col gap-2'>
        <Checkbox variant='card' state='brand' radius='md' label='Push notifications' description='Alerts on your phone as they happen.' defaultChecked />
        <Checkbox variant='card' state='brand' radius='md' label='Email digest' description='A summary every Monday morning.' />
      </div>
    ),
    // `placement='end'` puts the box after the label, at the far edge of a card
    CardEnd: () => (
      <div className='flex w-full max-w-md flex-col gap-2'>
        <Checkbox variant='card' placement='end' radius='md' label='Weekly report' description='Sent every Monday at 9:00.' defaultChecked />
        <Checkbox variant='card' placement='end' radius='md' label='Monthly invoice' description='Sent on the first day of the month.' />
      </div>
    ),
    States: () => (
      <>
        <Checkbox label='Default' state='default' defaultChecked />
        <Checkbox label='Brand' state='brand' defaultChecked />
        <Checkbox label='Info' state='info' defaultChecked />
        <Checkbox label='Success' state='success' defaultChecked />
        <Checkbox label='Warning' state='warning' defaultChecked />
        <Checkbox label='Error' state='error' defaultChecked />
      </>
    ),
    Sizes: () => (
      <>
        <Checkbox label='Small' size='sm' defaultChecked />
        <Checkbox label='Medium' size='md' defaultChecked />
        <Checkbox label='Large' size='lg' defaultChecked />
      </>
    ),
    Radius: () => (
      <>
        <Checkbox label='None' radius='none' defaultChecked />
        <Checkbox label='Small' radius='sm' defaultChecked />
        <Checkbox label='Medium' radius='md' defaultChecked />
        <Checkbox label='Large' radius='lg' defaultChecked />
      </>
    ),
    Disabled: () => (
      <>
        <Checkbox label='Unavailable' disabled />
        <Checkbox label='Always on' disabled defaultChecked />
      </>
    ),
    // `error` shows a message in place of the description, the error border, and is read out with the checkbox
    Invalid: () => <Checkbox label='I accept the terms of service' error='Accept the terms to create an account.' />,
    // `required`: the form won't submit until it is checked; the browser's message shows under the label
    Required: () => (
      <form className='flex flex-col items-start gap-4'>
        <Checkbox name='terms' label='I accept the terms of service' required />
        <Button type='submit' label='Create account' />
      </form>
    ),
    // with no visible label, `aria-label` names the checkbox
    WithoutLabel: () => (
      <>
        <Checkbox aria-label='Select all rows' indeterminate />
        <Checkbox aria-label='Select row 1' defaultChecked />
        <Checkbox aria-label='Select row 2' />
      </>
    ),
  },
})
