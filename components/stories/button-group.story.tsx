import { defineStory } from '@/lib/story'
import { Button } from '@/core/ui/button'
import { ButtonGroup } from '@/core/ui/button-group'

export const story = defineStory({
  Component: ButtonGroup,
  args: {
    initial: { orientation: 'horizontal', state: 'default', variant: 'solid', size: 'md', radius: 'none' },
    // the buttons and the group's name are not controls: the playground changes the group's props only
    fixed: {
      'aria-label': 'Time range',
      'children': (
        <>
          <Button label='Day' />
          <Button label='Week' />
          <Button label='Month' />
        </>
      ),
    },
  },
})
