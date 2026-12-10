import { defineStory } from '@/lib/story'
import { Select, type Option } from '@/core/ui/select'
import { Avatar } from '@/core/ui/avatar'
import { Button } from '@/core/ui/button'

const fruits: Option[] = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'blueberry', label: 'Blueberry' },
  { value: 'cherry', label: 'Cherry' },
  { value: 'grape', label: 'Grape' },
  { value: 'mango', label: 'Mango' },
  { value: 'orange', label: 'Orange' },
  { value: 'peach', label: 'Peach' },
  { value: 'pear', label: 'Pear' },
  { value: 'strawberry', label: 'Strawberry' },
]

const countries: Option[] = [
  { value: 'fr', label: 'France', group: 'Europe' },
  { value: 'de', label: 'Germany', group: 'Europe' },
  { value: 'it', label: 'Italy', group: 'Europe' },
  { value: 'es', label: 'Spain', group: 'Europe' },
  { value: 'dz', label: 'Algeria', group: 'Africa' },
  { value: 'ma', label: 'Morocco', group: 'Africa' },
  { value: 'tn', label: 'Tunisia', group: 'Africa' },
  { value: 'ca', label: 'Canada', group: 'Americas' },
  { value: 'us', label: 'United States', group: 'Americas' },
  { value: 'br', label: 'Brazil', group: 'Americas', disabled: true },
]

const Dot = ({ className }: { className: string }) => <span aria-hidden='true' className={`size-2 rounded-full ${className}`} />

const Icon = ({ d }: { d: string }) => (
  <svg viewBox='0 0 16 16' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
    <path d={d} />
  </svg>
)

export const story = defineStory({
  file: import.meta.url,
  Component: Select,
  args: {
    initial: {
      mode: 'select',
      label: 'Fruit',
      placeholder: 'Pick a fruit',
      options: fruits,
      description: 'Your favourite, for the smoothie.',
      variant: 'outline',
      state: 'default',
      size: 'md',
      radius: 'none',
      searchable: false,
      clearable: false,
      disabled: false,
      className: 'max-w-xs',
    },
    fixed: { options: fruits },
  },
  examples: {
    // a field that opens a list; the arrow keys, typing a letter, Enter and Escape all work
    Basic: () => <Select label='Fruit' placeholder='Pick a fruit' options={fruits} className='max-w-xs' />,
    // a search box at the top of the list, for long lists
    Searchable: () => <Select label='Country' placeholder='Pick a country' options={countries} searchable clearable className='max-w-xs' />,
    // pick several: the list stays open, and the field shows chips
    Multiple: () => <Select label='Toppings' placeholder='Pick toppings' multiple defaultValue={['banana', 'mango', 'peach']} options={fruits} searchable className='max-w-xs' />,
    // a text field that filters as you type
    Combobox: () => <Select mode='combobox' label='Country' placeholder='Type a country' options={countries} clearable className='max-w-xs' />,
    // type to filter, Enter to add, Backspace to remove the last; `creatable` accepts new values
    Tags: () => (
      <Select
        mode='combobox'
        multiple
        creatable
        label='Tags'
        placeholder='Add a tag'
        defaultValue={['design', 'react']}
        options={[
          { value: 'design', label: 'design' },
          { value: 'react', label: 'react' },
          { value: 'tailwind', label: 'tailwind' },
          { value: 'a11y', label: 'a11y' },
          { value: 'motion', label: 'motion' },
        ]}
        className='max-w-xs'
      />
    ),
    // labels take any element; `textValue` gives search and the field plain text
    CustomOptions: () => (
      <div className='flex w-full max-w-xs flex-col gap-4'>
        <Select
          label='Assignee'
          placeholder='Assign to'
          defaultValue='ada'
          searchable
          options={[
            { value: 'ada', textValue: 'Ada Lovelace', label: 'Ada Lovelace', description: 'ada@acme.example', prefix: <Avatar size='sm' alt='' fallback='AL' /> },
            { value: 'alan', textValue: 'Alan Turing', label: 'Alan Turing', description: 'alan@acme.example', prefix: <Avatar size='sm' alt='' fallback='AT' /> },
            { value: 'grace', textValue: 'Grace Hopper', label: 'Grace Hopper', description: 'grace@acme.example', prefix: <Avatar size='sm' alt='' fallback='GH' /> },
          ]}
        />
        <Select
          label='Status'
          defaultValue='progress'
          options={[
            {
              value: 'todo',
              textValue: 'To do',
              label: (
                <span className='flex items-center gap-2'>
                  <Dot className='bg-foreground-muted' />
                  To do
                </span>
              ),
            },
            {
              value: 'progress',
              textValue: 'In progress',
              label: (
                <span className='flex items-center gap-2'>
                  <Dot className='bg-info' />
                  In progress
                </span>
              ),
            },
            {
              value: 'review',
              textValue: 'In review',
              label: (
                <span className='flex items-center gap-2'>
                  <Dot className='bg-warning' />
                  In review
                </span>
              ),
            },
            {
              value: 'done',
              textValue: 'Done',
              label: (
                <span className='flex items-center gap-2'>
                  <Dot className='bg-success' />
                  Done
                </span>
              ),
            },
          ]}
        />
      </div>
    ),
    // a button with actions and links; groups are separated by a line
    Menu: () => (
      <Select
        mode='menu'
        aria-label='Project actions'
        trigger='Options'
        options={[
          { value: 'edit', label: 'Edit', prefix: <Icon d='M10.5 3.5l2 2L6 12H4v-2z' />, suffix: '⌘E' },
          { value: 'duplicate', label: 'Duplicate', prefix: <Icon d='M5.5 5.5h7v7h-7zM3.5 10.5v-7h7' />, suffix: '⌘D' },
          { value: 'docs', label: 'Open the docs', href: '/base/select', prefix: <Icon d='M9 3.5h3.5V7M12.5 3.5 7 9M11 9.5v3H3.5V5h3' />, group: 'links' },
          { value: 'archive', label: 'Archive', prefix: <Icon d='M2.5 4h11v2.5h-11zM3.5 6.5v6h9v-6M6.5 9h3' />, group: 'danger' },
          { value: 'delete', label: 'Delete', prefix: <Icon d='M3 4.5h10M6.5 4.5v-1h3v1M4.5 4.5l.5 8.5h6l.5-8.5' />, destructive: true, group: 'danger' },
        ]}
      />
    ),
    // `required` uses the form's own check: submit without picking
    Validation: () => (
      <form method='dialog' className='flex w-full max-w-xs flex-col gap-4'>
        <Select
          label='Plan'
          name='plan'
          required
          placeholder='Choose a plan'
          options={[
            { value: 'free', label: 'Free', description: 'Up to 3 projects' },
            { value: 'pro', label: 'Pro', description: '€12 a month' },
            { value: 'team', label: 'Team', description: '€40 a month' },
          ]}
        />
        <Select label='Interests' name='interests' multiple required placeholder='Pick at least one' options={fruits.slice(0, 5)} />
        <div className='flex gap-2'>
          <Button type='submit' label='Continue' />
          <Button type='reset' label='Reset' variant='outline' state='neutral' />
        </div>
      </form>
    ),
    Error: () => (
      <Select
        label='Region'
        defaultValue='eu'
        error='This region is full. Pick another one.'
        options={[
          { value: 'eu', label: 'Europe' },
          { value: 'us', label: 'United States' },
        ]}
        className='max-w-xs'
      />
    ),
    Variants: () => (
      <div className='flex w-full max-w-xs flex-col gap-4'>
        <Select label='Outline' variant='outline' placeholder='The default' options={fruits} />
        <Select label='Filled' variant='filled' placeholder='On a busy page' options={fruits} />
        <Select label='Ghost' variant='ghost' placeholder='In a toolbar' options={fruits} />
      </div>
    ),
    // the same heights as Input and Button
    Sizes: () => (
      <div className='flex w-full max-w-sm flex-col gap-4'>
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <div key={size} className='flex gap-2'>
            <Select aria-label={`Fruit, ${size}`} size={size} placeholder={`Size ${size}`} options={fruits} />
            <Button size={size} label='Add' />
          </div>
        ))}
      </div>
    ),
    Disabled: () => <Select label='Workspace' defaultValue='acme' disabled description='Managed by your administrator.' options={[{ value: 'acme', label: 'Acme Inc.' }]} className='max-w-xs' />,
  },
})
