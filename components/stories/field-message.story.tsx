import { defineStory } from '@/lib/story'
import { FieldMessage } from '@/core/ui/field-message'
import { Label } from '@/core/ui/label'

export const story = defineStory({
  file: import.meta.url,
  Component: FieldMessage,
  args: {
    initial: {
      fieldId: 'demo',
      description: 'We only use it to send your receipt.',
      error: '',
    },
  },
  examples: {
    // the hint's id is the field's, with `-description` after it
    Basic: () => (
      <div className='flex w-full max-w-xs flex-col gap-1.5'>
        <Label htmlFor='color'>Brand color</Label>
        <input id='color' type='color' defaultValue='#4f46e5' aria-describedby='color-description' className='h-8 w-16 cursor-pointer' />
        <FieldMessage fieldId='color' description='Used on buttons and links.' />
      </div>
    ),
    // an error takes the hint's place, and its id ends in `-message`
    Error: () => (
      <div className='flex w-full max-w-xs flex-col gap-1.5'>
        <Label htmlFor='light-color'>Brand color</Label>
        <input id='light-color' type='color' defaultValue='#fde68a' aria-invalid aria-describedby='light-color-message' className='h-8 w-16 cursor-pointer' />
        <FieldMessage fieldId='light-color' description='Used on buttons and links.' error='Too light to read white text on.' />
      </div>
    ),
  },
})
