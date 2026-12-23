import { defineStory } from '@/lib/story'
import { Button } from '@/core/ui/button'
import { CodeInput } from '@/core/ui/code-input'

export const story = defineStory({
  file: import.meta.url,
  Component: CodeInput,
  args: {
    initial: { label: 'Verification code', description: 'We sent it to ada@example.com.', length: 6, characters: 'digits', mask: false, variant: 'outline', state: 'default', size: 'md', radius: 'none', required: false, disabled: false },
  },
  examples: {
    Basic: () => <CodeInput label='Verification code' description='We sent it to ada@example.com.' />,
    // a wider gap after every third box
    Split: () => <CodeInput label='Verification code' split={3} />,
    Alphanumeric: () => <CodeInput label='Invite code' characters='alphanumeric' length={8} split={4} />,
    // a PIN people know by heart isn't a one-time code, so the phone shouldn't suggest one
    Mask: () => <CodeInput label='Card PIN' length={4} mask autoComplete='off' />,
    // submit it empty or half filled: the message shows under the boxes
    Validation: () => (
      <form method='dialog' className='flex flex-col gap-4'>
        <CodeInput label='Verification code' name='code' required />
        <div className='flex gap-2'>
          <Button type='submit' label='Verify' />
          <Button type='reset' label='Reset' variant='outline' state='neutral' />
        </div>
      </form>
    ),
    // `error` shows a message from outside at once, such as the server's answer
    Error: () => <CodeInput label='Verification code' defaultValue='402815' error='This code has expired. Ask for a new one.' />,
    Variants: () => (
      <div className='flex flex-col gap-4'>
        <CodeInput label='Outline' variant='outline' />
        <CodeInput label='Filled' variant='filled' />
      </div>
    ),
    Sizes: () => (
      <div className='flex flex-col gap-4'>
        <CodeInput label='Small' size='sm' defaultValue='402815' />
        <CodeInput label='Medium' size='md' defaultValue='402815' />
        <CodeInput label='Large' size='lg' defaultValue='402815' />
      </div>
    ),
  },
})
