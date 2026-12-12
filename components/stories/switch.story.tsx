import { defineStory } from '@/lib/story'
import { Switch } from '@/core/ui/switch'
import { Button } from '@/core/ui/button'

export const story = defineStory({
  file: import.meta.url,
  Component: Switch,
  args: {
    initial: {
      label: 'Wi-Fi',
      description: 'Join known networks automatically.',
      variant: 'default',
      placement: 'start',
      state: 'default',
      size: 'md',
      radius: 'none',
      defaultChecked: true,
      disabled: false,
    },
  },
  examples: {
    Basic: () => <Switch label='Wi-Fi' defaultChecked />,
    // the description is linked to the input, so screen readers read it after the label
    Description: () => <Switch label='Auto-update' description='Install updates overnight, when the device is charging.' defaultChecked />,
    // a settings list: the switch sits at the far edge of each card
    Settings: () => (
      <div className='flex w-full max-w-md flex-col gap-2'>
        <Switch variant='card' placement='end' radius='md' label='Wi-Fi' description='Join known networks automatically.' defaultChecked />
        <Switch variant='card' placement='end' radius='md' label='Bluetooth' description='Connect to nearby devices.' />
        <Switch variant='card' placement='end' radius='md' label='Airplane mode' description='Turn off every wireless connection.' />
      </div>
    ),
    States: () => (
      <>
        <Switch label='Default' state='default' defaultChecked />
        <Switch label='Brand' state='brand' defaultChecked />
        <Switch label='Info' state='info' defaultChecked />
        <Switch label='Success' state='success' defaultChecked />
        <Switch label='Warning' state='warning' defaultChecked />
        <Switch label='Error' state='error' defaultChecked />
      </>
    ),
    Sizes: () => (
      <>
        <Switch label='Small' size='sm' defaultChecked />
        <Switch label='Medium' size='md' defaultChecked />
        <Switch label='Large' size='lg' defaultChecked />
      </>
    ),
    // `rounded` makes a pill track with a round knob
    Radius: () => (
      <>
        <Switch label='None' radius='none' defaultChecked />
        <Switch label='Small' radius='sm' defaultChecked />
        <Switch label='Medium' radius='md' defaultChecked />
        <Switch label='Large' radius='lg' defaultChecked />
        <Switch label='Rounded' radius='rounded' defaultChecked />
      </>
    ),
    Disabled: () => (
      <>
        <Switch label='Unavailable' disabled />
        <Switch label='Managed by your organization' disabled defaultChecked />
      </>
    ),
    // with no visible label, `aria-label` names the switch
    WithoutLabel: () => <Switch aria-label='Dark mode' radius='rounded' />,
    // `error` shows a message in place of the description; `required` blocks the form until it is on
    Validation: () => (
      <form className='flex flex-col items-start gap-4'>
        <Switch name='backup' label='Back up before updating' description='Required for automatic updates.' required />
        <Button type='submit' label='Turn on updates' />
      </form>
    ),
  },
})
