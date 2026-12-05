import { defineStory } from '@/lib/story'
import { ButtonGroupDemo } from '@/components/stories/button-group.demo'

export const story = defineStory({
  Component: ButtonGroupDemo,
  args: {
    initial: { orientation: 'horizontal', state: 'neutral', variant: 'outline', size: 'md', radius: 'none', iconOnly: false },
  },
})
