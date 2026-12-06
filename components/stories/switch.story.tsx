import { defineStory } from '@/lib/story'
import { Switch } from '@/core/ui/switch'

export const story = defineStory({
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
})
