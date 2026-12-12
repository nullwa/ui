import { defineStory } from '@/lib/story'
import { Input } from '@/core/ui/input'
import { Textarea } from '@/core/ui/textarea'
import { Select } from '@/core/ui/select'
import { DatePicker } from '@/core/ui/date-picker'
import { RadioGroup, Radio } from '@/core/ui/radio'
import { Checkbox } from '@/core/ui/checkbox'
import { Switch } from '@/core/ui/switch'
import { Button } from '@/core/ui/button'

export const story = defineStory({
  file: import.meta.url,
  Component: Input,
  examples: {
    // every field checks itself on submit: the first one that fails takes focus, and Reset clears every message
    Booking: () => (
      <form method='dialog' className='flex w-full max-w-md flex-col items-stretch gap-5'>
        <Input label='Full name' name='name' autoComplete='name' required />
        <Input label='Email' name='email' type='email' autoComplete='email' description='We send the confirmation here.' required />
        <Select
          label='Room'
          name='room'
          placeholder='Pick a room'
          required
          options={[
            { value: 'single', label: 'Single' },
            { value: 'double', label: 'Double' },
            { value: 'suite', label: 'Suite' },
          ]}
        />
        <DatePicker mode='range' label='Stay' name='stay' min='2026-12-12' required />
        <RadioGroup name='breakfast' label='Breakfast' required>
          <Radio value='none' label='No breakfast' />
          <Radio value='continental' label='Continental' description='€12 a day' />
          <Radio value='full' label='Full' description='€18 a day' />
        </RadioGroup>
        <Textarea label='Requests' name='requests' maxLength={300} description='Optional. Late arrival, an extra bed, a quiet room.' />
        <Switch name='updates' label='Email me about offers' />
        <Checkbox name='terms' label='I accept the booking terms' required />
        <div className='flex gap-2'>
          <Button type='submit' label='Book room' />
          <Button type='reset' variant='outline' state='neutral' label='Reset' />
        </div>
      </form>
    ),
  },
})
