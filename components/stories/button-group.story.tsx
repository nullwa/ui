import { ChevronDown, ChevronLeft, ChevronRight, Italic, TextAlignCenter, TextAlignEnd, TextAlignStart, Underline } from 'lucide-react'
import { defineStory } from '@/lib/story'
import { Button } from '@/core/ui/button'
import { ButtonGroup } from '@/core/ui/button-group'

export const story = defineStory({
  file: import.meta.url,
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
  examples: {
    // `state` and `variant` on the group style every button in it
    Basic: () => (
      <ButtonGroup aria-label='Time range' state='neutral' variant='outline'>
        <Button label='Day' />
        <Button label='Week' />
        <Button label='Month' />
      </ButtonGroup>
    ),
    // the group doesn't track a selection: style the picked button yourself, and set `aria-pressed`
    Selected: () => (
      <ButtonGroup aria-label='Time range' state='neutral' variant='outline'>
        <Button label='Day' aria-pressed={false} />
        <Button label='Week' aria-pressed state='default' variant='solid' />
        <Button label='Month' aria-pressed={false} />
      </ButtonGroup>
    ),
    // each icon-only button needs its own `aria-label`
    Toolbar: () => (
      <>
        <ButtonGroup aria-label='Text alignment' state='neutral' variant='outline'>
          <Button prefix={<TextAlignStart />} aria-label='Align left' />
          <Button prefix={<TextAlignCenter />} aria-label='Align centre' />
          <Button prefix={<TextAlignEnd />} aria-label='Align right' />
        </ButtonGroup>
        <ButtonGroup aria-label='Text style' state='neutral' variant='outline'>
          <Button prefix={<Italic />} aria-label='Italic' />
          <Button prefix={<Underline />} aria-label='Underline' />
        </ButtonGroup>
      </>
    ),
    Pager: () => (
      <ButtonGroup aria-label='Pages' state='neutral' variant='outline' size='sm'>
        <Button prefix={<ChevronLeft />} aria-label='Previous page' />
        <Button label='1' />
        <Button label='2' aria-current='page' state='default' variant='solid' />
        <Button label='3' />
        <Button prefix={<ChevronRight />} aria-label='Next page' />
      </ButtonGroup>
    ),
    // the main action, and a menu of related ones
    SplitButton: () => (
      <ButtonGroup aria-label='Merge' state='neutral' variant='outline'>
        <Button label='Merge pull request' />
        <Button prefix={<ChevronDown />} aria-label='More merge options' />
      </ButtonGroup>
    ),
    Vertical: () => (
      <ButtonGroup aria-label='View' orientation='vertical' state='neutral' variant='outline' radius='md'>
        <Button label='Profile' />
        <Button label='Settings' />
        <Button label='Sign out' />
      </ButtonGroup>
    ),
    // `radius` rounds only the outer corners
    Radius: () => (
      <>
        <ButtonGroup aria-label='Time range' state='neutral' variant='outline' radius='md'>
          <Button label='Day' />
          <Button label='Week' />
          <Button label='Month' />
        </ButtonGroup>
        <ButtonGroup aria-label='Time range' state='neutral' variant='outline' radius='rounded'>
          <Button label='Day' />
          <Button label='Week' />
          <Button label='Month' />
        </ButtonGroup>
      </>
    ),
    Sizes: () => (
      <div className='flex flex-col items-center gap-3'>
        <ButtonGroup aria-label='Small' state='neutral' variant='outline' size='sm'>
          <Button label='Day' />
          <Button label='Week' />
          <Button label='Month' />
        </ButtonGroup>
        <ButtonGroup aria-label='Medium' state='neutral' variant='outline' size='md'>
          <Button label='Day' />
          <Button label='Week' />
          <Button label='Month' />
        </ButtonGroup>
        <ButtonGroup aria-label='Large' state='neutral' variant='outline' size='lg'>
          <Button label='Day' />
          <Button label='Week' />
          <Button label='Month' />
        </ButtonGroup>
      </div>
    ),
  },
})
