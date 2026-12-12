import { defineStory } from '@/lib/story'
import { Toaster, ToastTrigger } from '@/core/ui/toast'
import { Button } from '@/core/ui/button'

export const story = defineStory({
  file: import.meta.url,
  Component: ToastTrigger,
  args: {
    initial: {
      title: 'Changes saved',
      description: 'Your profile is up to date.',
      state: 'success',
      variant: 'default',
      duration: 5000,
      progress: false,
      position: 'bottom-right',
      dismissible: true,
      children: (
        <>
          <Button label='Show toast' variant='outline' state='neutral' />
        </>
      ),
    },
    // the button is not a control: the playground changes the toast's options only
    fixed: {
      children: (
        <>
          <Button label='Show toast' variant='outline' state='neutral' />
        </>
      ),
    },
  },
  examples: {
    // `<ToastTrigger>` shows a toast on a click, in content rendered on the server; in client code, call `toast()`
    Basic: () => (
      <ToastTrigger title='Changes saved' description='Your profile is up to date.'>
        <Button label='Save' />
      </ToastTrigger>
    ),
    // the state colours the icon; `error` is read out at once; `loading` spins and stays until it is updated
    States: () => (
      <>
        <ToastTrigger title='Link copied'>
          <Button label='Default' variant='outline' state='neutral' />
        </ToastTrigger>
        <ToastTrigger state='info' title='New version available' description='Reload to get the latest changes.'>
          <Button label='Info' variant='outline' state='neutral' />
        </ToastTrigger>
        <ToastTrigger state='success' title='Invite sent' description='Amara will get an email in a minute.'>
          <Button label='Success' variant='outline' state='neutral' />
        </ToastTrigger>
        <ToastTrigger state='warning' title='Storage almost full' description='You have used 9.2 of 10 GB.'>
          <Button label='Warning' variant='outline' state='neutral' />
        </ToastTrigger>
        <ToastTrigger state='error' title='Couldn’t save' description='Check your connection and try again.'>
          <Button label='Error' variant='outline' state='neutral' />
        </ToastTrigger>
        <ToastTrigger id='upload' state='loading' title='Uploading 3 files…'>
          <Button label='Loading' variant='outline' state='neutral' />
        </ToastTrigger>
        <ToastTrigger id='upload' state='success' title='3 files uploaded'>
          <Button label='Finish upload' variant='outline' state='neutral' />
        </ToastTrigger>
      </>
    ),
    // default is a quiet card; filled a tint; outline a border; solid the colour itself, as on Alert
    Variants: () => (
      <div className='grid grid-cols-4 gap-2'>
        {(['default', 'filled', 'outline', 'solid'] as const).flatMap((variant) =>
          (['success', 'error'] as const).map((state) => (
            <ToastTrigger key={variant + state} variant={variant} state={state} title={state === 'success' ? 'Invite sent' : 'Couldn’t save'} description={`variant ${variant}`} action={{ label: 'Undo' }}>
              <Button label={`${variant} ${state}`} variant='outline' state='neutral' className='w-full' />
            </ToastTrigger>
          ))
        )}
      </div>
    ),
    // a bar along the bottom shows the time left; it stops with the timer on hover
    Progress: () => (
      <ToastTrigger progress duration={8000} state='info' title='Export ready' description='Your CSV downloads in a moment.'>
        <Button label='Export' variant='outline' state='neutral' />
      </ToastTrigger>
    ),
    // one button, such as Undo; a click runs its `onClick` and closes the toast
    Action: () => (
      <ToastTrigger title='Conversation archived' action={{ label: 'Undo' }}>
        <Button label='Archive' variant='outline' state='neutral' />
      </ToastTrigger>
    ),
    // click a few times: they stack, and hovering the stack fans it out and pauses the timers
    Stacking: () => (
      <ToastTrigger title='New comment' description='Tomás replied in #design-review.'>
        <Button label='Add a toast' variant='outline' state='neutral' />
      </ToastTrigger>
    ),
    // each corner, and the two centres, keep a stack of their own
    Positions: () => (
      <div className='grid grid-cols-3 gap-2'>
        {(['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'] as const).map((position) => (
          <ToastTrigger key={position} position={position} title='Event created' description={position}>
            <Button label={position} variant='outline' state='neutral' className='w-full' />
          </ToastTrigger>
        ))}
      </div>
    ),
    // `duration={Infinity}` keeps it until it is closed; `dismissible={false}` hides the ×
    Persistent: () => (
      <ToastTrigger duration={Infinity} state='warning' title='You’re offline' description='Changes are saved on this device until you reconnect.'>
        <Button label='Go offline' variant='outline' state='neutral' />
      </ToastTrigger>
    ),
    // `expand` keeps the stack fanned out; click a few times
    Expanded: () => (
      <>
        <ToastTrigger toaster='expanded' position='top-right' title='New comment' description='Tomás replied in #design-review.'>
          <Button label='Add a toast' variant='outline' state='neutral' />
        </ToastTrigger>
        <Toaster id='expanded' expand />
      </>
    ),
    // a Toaster's `size`: 288, 320 and 384px wide; toasts pick a Toaster with `toaster`
    Sizes: () => (
      <>
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <ToastTrigger key={size} toaster={`size-${size}`} state='success' title={`Size ${size}`} description='Padding, icon and width grow together.'>
            <Button label={size} variant='outline' state='neutral' />
          </ToastTrigger>
        ))}
        <Toaster id='size-sm' size='sm' />
        <Toaster id='size-md' size='md' />
        <Toaster id='size-lg' size='lg' />
      </>
    ),
    Radius: () => (
      <>
        {(['none', 'sm', 'md', 'lg'] as const).map((radius) => (
          <ToastTrigger key={radius} toaster={`radius-${radius}`} title={`Radius ${radius}`} action={{ label: 'Undo' }}>
            <Button label={radius} variant='outline' state='neutral' />
          </ToastTrigger>
        ))}
        <Toaster id='radius-none' radius='none' />
        <Toaster id='radius-sm' radius='sm' />
        <Toaster id='radius-md' radius='md' />
        <Toaster id='radius-lg' radius='lg' />
      </>
    ),
  },
})
