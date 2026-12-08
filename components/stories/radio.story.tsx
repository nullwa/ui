import { defineStory } from '@/lib/story'
import { Radio, RadioGroup } from '@/core/ui/radio'

export const story = defineStory({
  file: import.meta.url,
  Component: RadioGroup,
  args: {
    initial: { orientation: 'vertical', variant: 'default', placement: 'start', state: 'default', size: 'md', radius: 'none', defaultValue: 'yearly', disabled: false },
    // the radios and the group's name are not controls: the playground changes the group's props only
    fixed: {
      'aria-label': 'Billing',
      'children': (
        <>
          <Radio value='monthly' label='Monthly' description='$12 a month, cancel any time.' />
          <Radio value='yearly' label='Yearly' description='$120 a year, two months free.' />
        </>
      ),
    },
  },
  examples: {
    // `defaultValue` picks the first option; the group handles the rest
    Basic: () => (
      <RadioGroup aria-label='Plan' name='plan' defaultValue='pro'>
        <Radio value='free' label='Free' />
        <Radio value='pro' label='Pro' />
        <Radio value='team' label='Team' />
      </RadioGroup>
    ),
    Descriptions: () => (
      <RadioGroup aria-label='Delivery' name='delivery' defaultValue='standard'>
        <Radio value='standard' label='Standard' description='3 to 5 working days. Free.' />
        <Radio value='express' label='Express' description='Next working day. $9.' />
        <Radio value='pickup' label='Pick up in store' description='Ready in 2 hours. Free.' />
      </RadioGroup>
    ),
    Horizontal: () => (
      <RadioGroup aria-label='Theme' name='theme' orientation='horizontal' defaultValue='system'>
        <Radio value='light' label='Light' />
        <Radio value='dark' label='Dark' />
        <Radio value='system' label='System' />
      </RadioGroup>
    ),
    // the whole card picks the option, and the picked card takes the state colour as its border
    Cards: () => (
      <RadioGroup aria-label='Plan' name='plan-card' variant='card' state='brand' radius='md' defaultValue='pro' className='w-full max-w-md'>
        <Radio value='free' label='Free' description='Up to 3 projects. Community support.' />
        <Radio value='pro' label='Pro' description='Unlimited projects. Email support.' />
        <Radio value='team' label='Team' description='Shared workspaces. Priority support.' />
      </RadioGroup>
    ),
    // horizontal cards share the row equally
    CardsInRow: () => (
      <RadioGroup aria-label='Billing' name='billing' variant='card' placement='end' orientation='horizontal' radius='md' defaultValue='yearly' className='w-full'>
        <Radio value='monthly' label='Monthly' description='$12 a month' />
        <Radio value='yearly' label='Yearly' description='$120 a year' />
      </RadioGroup>
    ),
    // each radio here is on its own, to show the colour when picked
    States: () => (
      <>
        <Radio value='default' label='Default' state='default' defaultChecked />
        <Radio value='brand' label='Brand' state='brand' defaultChecked />
        <Radio value='info' label='Info' state='info' defaultChecked />
        <Radio value='success' label='Success' state='success' defaultChecked />
        <Radio value='warning' label='Warning' state='warning' defaultChecked />
        <Radio value='error' label='Error' state='error' defaultChecked />
      </>
    ),
    Sizes: () => (
      <>
        <Radio value='sm' label='Small' size='sm' defaultChecked />
        <Radio value='md' label='Medium' size='md' defaultChecked />
        <Radio value='lg' label='Large' size='lg' defaultChecked />
      </>
    ),
    // `disabled` on a radio turns off one option; on the group it turns off all of them
    Disabled: () => (
      <RadioGroup aria-label='Plan' name='plan-disabled' defaultValue='pro'>
        <Radio value='pro' label='Pro' />
        <Radio value='team' label='Team' />
        <Radio value='enterprise' label='Enterprise' description='Contact sales to upgrade.' disabled />
      </RadioGroup>
    ),
  },
})
