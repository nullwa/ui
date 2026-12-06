import { defineStory } from '@/lib/story'
import { Checkbox } from '@/core/ui/checkbox'

export const story = defineStory({
  Component: Checkbox,
  args: {
    initial: {
      label: 'Email me about product updates',
      description: 'One message a month. Unsubscribe at any time.',
      state: 'default',
      size: 'md',
      radius: 'none',
      defaultChecked: true,
      indeterminate: false,
      disabled: false,
    },
  },
})
