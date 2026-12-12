import { ArrowBigUp, Command, CornerDownLeft } from 'lucide-react'
import { defineStory } from '@/lib/story'
import { Kbd } from '@/core/ui/kbd'

export const story = defineStory({
  file: import.meta.url,
  Component: Kbd,
  args: {
    initial: { children: 'Esc', variant: 'outline', size: 'md', radius: 'none' },
  },
  examples: {
    // one key, in a sentence
    Basic: () => (
      <p className='text-base text-foreground-primary'>
        Press <Kbd>Esc</Kbd> to close the window.
      </p>
    ),
    // the keys of a shortcut, each on its own cap
    Shortcut: () => (
      <>
        <Kbd keys={['Ctrl', 'K']} />
        <Kbd keys={[<Command key='cmd' aria-label='Command' />, 'K']} />
        <Kbd keys={['Ctrl', 'Shift', 'P']} />
        <Kbd keys={['G', 'D']} separator='then' />
      </>
    ),
    // icons for keys that have a symbol
    Icons: () => (
      <>
        <Kbd aria-label='Enter'>
          <CornerDownLeft />
        </Kbd>
        <Kbd aria-label='Shift'>
          <ArrowBigUp />
        </Kbd>
        <Kbd>↑</Kbd>
        <Kbd>↓</Kbd>
      </>
    ),
    Variants: () => (
      <>
        <Kbd variant='outline'>Tab</Kbd>
        <Kbd variant='filled'>Tab</Kbd>
        <Kbd variant='ghost'>Tab</Kbd>
      </>
    ),
    Sizes: () => (
      <>
        <Kbd size='sm' keys={['Ctrl', 'S']} />
        <Kbd size='md' keys={['Ctrl', 'S']} />
        <Kbd size='lg' keys={['Ctrl', 'S']} />
      </>
    ),
    Radius: () => (
      <>
        <Kbd radius='none'>Esc</Kbd>
        <Kbd radius='sm'>Esc</Kbd>
        <Kbd radius='md'>Esc</Kbd>
        <Kbd radius='lg'>Esc</Kbd>
      </>
    ),
  },
})
