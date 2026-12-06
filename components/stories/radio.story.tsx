import { defineStory } from '@/lib/story'
import { Radio, RadioGroup } from '@/core/ui/radio'

export const story = defineStory({
  Component: RadioGroup,
  args: {
    initial: { orientation: 'vertical', variant: 'default', placement: 'start', state: 'default', size: 'md', radius: 'none', defaultValue: 'yearly', disabled: false },
    // the radios and the group's name are not controls: the playground changes the group's props only
    fixed: {
      'aria-label': 'Billing',
      'children': (
        <>
          <Radio value='monthly' label='Monthly' description='$12 a month, cancel any time.' />
          <Radio value='yearly' label='Yearly' description='$120 a year, two months free.' />
        </>
      ),
    },
  },
})
