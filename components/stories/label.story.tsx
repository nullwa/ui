import { defineStory } from '@/lib/story'
import { Label } from '@/core/ui/label'
import { Input } from '@/core/ui/input'
import { Checkbox } from '@/core/ui/checkbox'

export const story = defineStory({
  file: import.meta.url,
  Component: Label,
  args: {
    initial: {
      children: 'Email address',
      required: false,
      optional: false,
      disabled: false,
      size: 'md',
    },
  },
  examples: {
    // `htmlFor` points at the field: clicking the label focuses it
    Basic: () => (
      <div className='flex w-full max-w-xs flex-col gap-1.5'>
        <Label id='email-label' htmlFor='email'>
          Email address
        </Label>
        <Input id='email' type='email' aria-labelledby='email-label' placeholder='you@company.com' />
      </div>
    ),
    // mark the required fields, or the optional ones, not both
    RequiredOptional: () => (
      <div className='flex w-full max-w-xs flex-col gap-4'>
        <div className='flex flex-col gap-1.5'>
          <Label id='name-label' htmlFor='name' required>
            Full name
          </Label>
          <Input id='name' aria-labelledby='name-label' required />
        </div>
        <div className='flex flex-col gap-1.5'>
          <Label id='company-label' htmlFor='company' optional>
            Company
          </Label>
          <Input id='company' aria-labelledby='company-label' />
        </div>
        <div className='flex flex-col gap-1.5'>
          <Label id='vat-label' htmlFor='vat' optional='(if you have one)'>
            VAT number
          </Label>
          <Input id='vat' aria-labelledby='vat-label' />
        </div>
      </div>
    ),
    // `hint` puts an info icon a small gap after the name, with the text in a tooltip
    Hint: () => (
      <div className='flex w-full max-w-xs flex-col gap-4'>
        <div className='flex flex-col gap-1.5'>
          <Label id='phone-label' htmlFor='phone' hint='Only for delivery updates. We never call.'>
            Phone number
          </Label>
          <Input id='phone' type='tel' aria-labelledby='phone-label' />
        </div>
        <div className='flex flex-col gap-1.5'>
          <Label
            id='iban-label'
            htmlFor='iban'
            required
            hint='The 27 characters on your bank statement, starting with FR.'
            suffix={
              <a href='#order-number' className='font-medium text-brand-alt-foreground underline-offset-2 hover:underline'>
                Where is it?
              </a>
            }>
            IBAN
          </Label>
          <Input id='iban' aria-labelledby='iban-label' required />
        </div>
      </div>
    ),
    // `suffix` sits at the end of the row, outside the label
    Suffix: () => (
      <div className='flex w-full max-w-xs flex-col gap-1.5'>
        <Label
          id='password-label'
          htmlFor='password'
          suffix={
            <a href='#reset-password' className='font-medium text-brand-alt-foreground underline-offset-2 hover:underline'>
              Forgot password?
            </a>
          }>
          Password
        </Label>
        <Input id='password' type='password' aria-labelledby='password-label' />
      </div>
    ),
    // `as='legend'` names a group of checkboxes or radios
    Legend: () => (
      <fieldset className='flex flex-col gap-2'>
        <Label as='legend' required hint='Sent by email, at most once a day.'>
          Notify me about
        </Label>
        <Checkbox label='New comments' defaultChecked />
        <Checkbox label='Mentions' defaultChecked />
        <Checkbox label='Weekly summary' />
      </fieldset>
    ),
    Disabled: () => (
      <div className='flex w-full max-w-xs flex-col gap-1.5'>
        <Label id='plan-label' htmlFor='plan' disabled>
          Plan
        </Label>
        <Input id='plan' aria-labelledby='plan-label' defaultValue='Business' disabled />
      </div>
    ),
    Sizes: () => (
      <div className='flex flex-col gap-3'>
        <Label size='sm' required>
          Small label
        </Label>
        <Label size='md' required>
          Medium label
        </Label>
        <Label size='lg' required>
          Large label
        </Label>
      </div>
    ),
  },
})
