import { Bold, Copy, Italic, Trash, Underline } from 'lucide-react'
import { defineStory } from '@/lib/story'
import { Tooltip } from '@/core/ui/tooltip'
import { Button } from '@/core/ui/button'
import { ButtonGroup } from '@/core/ui/button-group'
import { Badge } from '@/core/ui/badge'
import { Avatar } from '@/core/ui/avatar'

export const story = defineStory({
  file: import.meta.url,
  Component: Tooltip,
  args: {
    initial: {
      content: 'Copy to clipboard',
      side: 'top',
      align: 'center',
      delay: 400,
      radius: 'none',
      arrow: true,
      disabled: false,
      children: (
        <>
          <Button aria-label='Copy' prefix={<Copy />} variant='outline' state='neutral' />
        </>
      ),
    },
    // the trigger is not a control: the playground changes the tooltip's props only
    fixed: {
      children: (
        <>
          <Button aria-label='Copy' prefix={<Copy />} variant='outline' state='neutral' />
        </>
      ),
    },
  },
  examples: {
    // an icon-only button names itself with aria-label; the tooltip shows that name to sighted users
    Basic: () => (
      <Tooltip content='Copy to clipboard'>
        <Button aria-label='Copy' prefix={<Copy />} variant='outline' state='neutral' />
      </Tooltip>
    ),
    // `side` is a preference: near a window edge the tooltip flips to the opposite side
    Sides: () => (
      <>
        <Tooltip content='Top' side='top'>
          <Button label='Top' variant='outline' state='neutral' />
        </Tooltip>
        <Tooltip content='Right' side='right'>
          <Button label='Right' variant='outline' state='neutral' />
        </Tooltip>
        <Tooltip content='Bottom' side='bottom'>
          <Button label='Bottom' variant='outline' state='neutral' />
        </Tooltip>
        <Tooltip content='Left' side='left'>
          <Button label='Left' variant='outline' state='neutral' />
        </Tooltip>
      </>
    ),
    // in a toolbar, the next tooltip opens without its delay while you move along the row
    Toolbar: () => (
      <ButtonGroup aria-label='Text style' variant='outline' state='neutral'>
        <Tooltip content='Bold'>
          <Button aria-label='Bold' prefix={<Bold />} />
        </Tooltip>
        <Tooltip content='Italic'>
          <Button aria-label='Italic' prefix={<Italic />} />
        </Tooltip>
        <Tooltip content='Underline'>
          <Button aria-label='Underline' prefix={<Underline />} />
        </Tooltip>
      </ButtonGroup>
    ),
    // any child works: elements that can't take focus get a focusable wrapper, so keyboard users reach the tooltip too
    AnyChild: () => (
      <>
        <Tooltip content='Released last week' side='right'>
          <Badge label='New' state='brand' />
        </Tooltip>
        <Tooltip content='Sam Wells, Designer'>
          <Avatar alt='Sam Wells' fallback='SW' radius='rounded' />
        </Tooltip>
        <Tooltip content='Opens in a new tab'>
          <a href='https://example.com' target='_blank' rel='noreferrer' className='text-base text-foreground-primary underline underline-offset-4'>
            Read the changelog
          </a>
        </Tooltip>
      </>
    ),
    // a disabled button can't take focus, so the tooltip makes its wrapper focusable to explain why
    Disabled: () => (
      <Tooltip content='Upgrade to Pro to export'>
        <Button label='Export' disabled />
      </Tooltip>
    ),
    Radius: () => (
      <>
        <Tooltip content='No radius' radius='none'>
          <Button label='None' variant='outline' state='neutral' />
        </Tooltip>
        <Tooltip content='Small radius' radius='sm'>
          <Button label='Small' variant='outline' state='neutral' />
        </Tooltip>
        <Tooltip content='Medium radius' radius='md'>
          <Button label='Medium' variant='outline' state='neutral' />
        </Tooltip>
        <Tooltip content='Large radius' radius='lg'>
          <Button label='Large' variant='outline' state='neutral' />
        </Tooltip>
      </>
    ),
    WithoutArrow: () => (
      <Tooltip content='Move to trash' arrow={false}>
        <Button aria-label='Delete' prefix={<Trash />} variant='ghost' state='error' />
      </Tooltip>
    ),
  },
})
