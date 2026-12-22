import { Bell, Bold, Columns3, Italic, LayoutGrid, List, MicOff, Pin, Star, TextAlignCenter, TextAlignEnd, TextAlignStart, Underline } from 'lucide-react'
import { defineStory } from '@/lib/story'
import { Toggle, ToggleGroup } from '@/core/ui/toggle'

export const story = defineStory({
  file: import.meta.url,
  Component: ToggleGroup,
  args: {
    initial: { orientation: 'horizontal', state: 'default', variant: 'outline', size: 'md', radius: 'none', defaultValue: 'week', disabled: false },
    // the toggles and the group's name are not controls: the playground changes the group's props only
    fixed: {
      'aria-label': 'Time range',
      'children': (
        <>
          <Toggle value='day' label='Day' />
          <Toggle value='week' label='Week' />
          <Toggle value='month' label='Month' />
        </>
      ),
    },
  },
  examples: {
    // a toggle keeps its own state; the label stays the same whether it is on or off
    Basic: () => (
      <>
        <Toggle label='Mute' prefix={<MicOff />} />
        <Toggle label='Notify me' prefix={<Bell />} defaultPressed />
      </>
    ),
    // an icon on its own needs an `aria-label`
    IconOnly: () => (
      <>
        <Toggle aria-label='Pin' prefix={<Pin />} defaultPressed />
        <Toggle aria-label='Favourite' prefix={<Star />} variant='ghost' />
      </>
    ),
    // one at a time; pressing the chosen one again keeps it on
    Single: () => (
      <ToggleGroup aria-label='Layout' defaultValue='list'>
        <Toggle value='list' label='List' prefix={<List />} />
        <Toggle value='grid' label='Grid' prefix={<LayoutGrid />} />
        <Toggle value='board' label='Board' prefix={<Columns3 />} />
      </ToggleGroup>
    ),
    // `multiple` lets any number be on
    Multiple: () => (
      <ToggleGroup aria-label='Text style' multiple defaultValue={['bold', 'italic']}>
        <Toggle value='bold' aria-label='Bold' prefix={<Bold />} />
        <Toggle value='italic' aria-label='Italic' prefix={<Italic />} />
        <Toggle value='underline' aria-label='Underline' prefix={<Underline />} />
      </ToggleGroup>
    ),
    // `clearable` lets a press on the chosen one turn it off
    Clearable: () => (
      <ToggleGroup aria-label='Text alignment' clearable defaultValue='start'>
        <Toggle value='start' aria-label='Align left' prefix={<TextAlignStart />} />
        <Toggle value='center' aria-label='Align centre' prefix={<TextAlignCenter />} />
        <Toggle value='end' aria-label='Align right' prefix={<TextAlignEnd />} />
      </ToggleGroup>
    ),
    // `variant` is how the ones that are off look
    Variants: () => (
      <>
        {(['outline', 'ghost'] as const).map((variant) => (
          <ToggleGroup key={variant} aria-label={`Time range, ${variant}`} variant={variant} defaultValue='week'>
            <Toggle value='day' label='Day' />
            <Toggle value='week' label='Week' />
            <Toggle value='month' label='Month' />
          </ToggleGroup>
        ))}
      </>
    ),
    States: () => (
      <>
        {(['default', 'brand', 'info', 'success', 'warning', 'error'] as const).map((state) => (
          <Toggle key={state} label={state} state={state} defaultPressed />
        ))}
      </>
    ),
    Vertical: () => (
      <ToggleGroup aria-label='Panels' orientation='vertical' multiple radius='md' defaultValue={['layers', 'assets']}>
        <Toggle value='layers' label='Layers' />
        <Toggle value='assets' label='Assets' />
        <Toggle value='history' label='History' />
      </ToggleGroup>
    ),
    Sizes: () => (
      <div className='flex flex-col items-center gap-3'>
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <ToggleGroup key={size} aria-label={`Time range, ${size}`} size={size} defaultValue='week'>
            <Toggle value='day' label='Day' />
            <Toggle value='week' label='Week' />
            <Toggle value='month' label='Month' />
          </ToggleGroup>
        ))}
      </div>
    ),
    // `radius` rounds only the outer corners of a group
    Radius: () => (
      <>
        {(['md', 'rounded'] as const).map((radius) => (
          <ToggleGroup key={radius} aria-label={`Layout, ${radius}`} radius={radius} defaultValue='list'>
            <Toggle value='list' label='List' />
            <Toggle value='grid' label='Grid' />
          </ToggleGroup>
        ))}
      </>
    ),
    // the whole group, or one toggle
    Disabled: () => (
      <>
        <ToggleGroup aria-label='Layout, locked' disabled defaultValue='list'>
          <Toggle value='list' label='List' />
          <Toggle value='grid' label='Grid' />
        </ToggleGroup>
        <ToggleGroup aria-label='Layout' defaultValue='list'>
          <Toggle value='list' label='List' />
          <Toggle value='grid' label='Grid' />
          <Toggle value='board' label='Board' disabled />
        </ToggleGroup>
      </>
    ),
  },
})
