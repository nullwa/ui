import { defineStory } from '@/lib/story'
import { Badge } from '@/core/ui/badge'

export const story = defineStory({
  Component: Badge,
  args: {
    initial: { label: 'Badge', state: 'default', variant: 'solid', size: 'md', radius: 'none' },
  },
})
