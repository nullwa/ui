import { defineStory } from '@/lib/story'
import { Input } from '@/core/ui/input'
import { Button } from '@/core/ui/button'

const Search = () => (
  <svg viewBox='0 0 16 16' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' aria-hidden='true'>
    <circle cx='7' cy='7' r='4.5' />
    <path d='m10.5 10.5 3 3' />
  </svg>
)

const Mail = () => (
  <svg viewBox='0 0 16 16' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinejoin='round' aria-hidden='true'>
    <rect x='2' y='3.5' width='12' height='9' rx='1' />
    <path d='m2.5 4.5 5.5 4 5.5-4' />
  </svg>
)

export const story = defineStory({
  file: import.meta.url,
  Component: Input,
  args: {
    initial: {
      label: 'Email',
      description: 'We only use it to send your receipts.',
      placeholder: 'you@example.com',
      type: 'email',
      variant: 'outline',
      state: 'default',
      size: 'md',
      radius: 'none',
      required: false,
      disabled: false,
      loading: false,
    },
  },
  examples: {
    Basic: () => <Input label='Full name' placeholder='Ada Lovelace' className='max-w-xs' />,
    Description: () => <Input label='Username' description='Letters, numbers and dashes. You can change it later.' placeholder='ada-l' className='max-w-xs' />,
    // icons and text inside the field: the prefix comes before the value, the suffix after it
    Affixes: () => (
      <div className='flex w-full max-w-xs flex-col gap-4'>
        <Input aria-label='Search' type='search' placeholder='Search components' prefix={<Search />} />
        <Input label='Website' placeholder='example.com' prefix='https://' />
        <Input label='Weight' type='number' placeholder='0' suffix='kg' stepper={false} />
        <Input label='Email' type='email' placeholder='you@example.com' prefix={<Mail />} />
      </div>
    ),
    // − and + step by `step`, and stop at `min` and `max`; hold one down to keep counting
    Number: () => (
      <div className='flex w-full max-w-xs flex-col gap-4'>
        <Input label='Guests' type='number' defaultValue={2} min={1} max={8} />
        <Input label='Price' type='number' defaultValue={9.5} min={0} step={0.5} prefix='$' />
      </div>
    ),
    // a password gets a button that shows what was typed; `reveal={false}` leaves it out
    Password: () => (
      <div className='flex w-full max-w-xs flex-col gap-4'>
        <Input label='Password' type='password' autoComplete='current-password' defaultValue='correct horse' />
        <Input label='Card PIN' type='password' inputMode='numeric' maxLength={4} reveal={false} />
      </div>
    ),
    // submit with empty or wrong values: each field shows its own message, and the first one gets focus
    Validation: () => (
      <form method='dialog' className='flex w-full max-w-xs flex-col gap-4'>
        <Input label='Email' name='email' type='email' placeholder='you@example.com' required />
        <Input label='Password' name='password' type='password' minLength={8} required description='At least 8 characters.' />
        <Input label='Age' name='age' type='number' min={18} max={120} required />
        <div className='flex gap-2'>
          <Button type='submit' label='Create account' />
          <Button type='reset' label='Reset' variant='outline' state='neutral' />
        </div>
      </form>
    ),
    // `error` shows a message from outside at once, such as the server's answer
    Error: () => <Input label='Username' defaultValue='admin' error='This username is already taken.' className='max-w-xs' />,
    Loading: () => <Input label='Username' defaultValue='ada-l' loading description='Checking if it is free…' className='max-w-xs' />,
    Variants: () => (
      <div className='flex w-full max-w-xs flex-col gap-4'>
        <Input label='Outline' variant='outline' placeholder='The default' />
        <Input label='Filled' variant='filled' placeholder='On a busy page' />
      </div>
    ),
    // `state` colours the border while focused; success, warning and info colour it at rest too
    States: () => (
      <div className='flex w-full max-w-xs flex-col gap-4'>
        <Input aria-label='Default' state='default' placeholder='Default' />
        <Input aria-label='Brand' state='brand' placeholder='Brand' />
        <Input aria-label='Info' state='info' placeholder='Info' />
        <Input aria-label='Success' state='success' placeholder='Success' />
        <Input aria-label='Warning' state='warning' placeholder='Warning' />
        <Input aria-label='Error' state='error' placeholder='Error' />
      </div>
    ),
    // the same heights as a Button, so they line up in a row
    Sizes: () => (
      <div className='flex w-full max-w-sm flex-col gap-4'>
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <div key={size} className='flex gap-2'>
            <Input aria-label={`Search, ${size}`} size={size} placeholder={`Size ${size}`} prefix={<Search />} />
            <Button size={size} label='Search' />
          </div>
        ))}
      </div>
    ),
    Radius: () => (
      <div className='flex w-full max-w-xs flex-col gap-4'>
        <Input aria-label='None' radius='none' placeholder='none' />
        <Input aria-label='Small' radius='sm' placeholder='sm' />
        <Input aria-label='Medium' radius='md' placeholder='md' />
        <Input aria-label='Large' radius='lg' placeholder='lg' />
        <Input aria-label='Rounded' radius='rounded' placeholder='rounded' prefix={<Search />} />
      </div>
    ),
    Disabled: () => <Input label='Organization' defaultValue='Acme Inc.' disabled description='Managed by your administrator.' className='max-w-xs' />,
  },
})
