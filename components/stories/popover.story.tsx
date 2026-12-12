import { Settings2 } from 'lucide-react'
import { defineStory } from '@/lib/story'
import { Popover } from '@/core/ui/popover'
import { Button } from '@/core/ui/button'
import { Input } from '@/core/ui/input'
import { Label } from '@/core/ui/label'
import { Switch } from '@/core/ui/switch'
import { Avatar } from '@/core/ui/avatar'

export const story = defineStory({
  file: import.meta.url,
  Component: Popover,
  args: {
    initial: {
      title: 'Share this file',
      description: 'Anyone with the link can view it.',
      side: 'bottom',
      align: 'start',
      size: 'md',
      radius: 'none',
      arrow: false,
      closeButton: false,
      disabled: false,
      content: (
        <>
          <Button label='Copy link' data-popover-close />
        </>
      ),
      children: (
        <>
          <Button label='Share' variant='outline' state='neutral' />
        </>
      ),
    },
    // the trigger and the panel's content are not controls: the playground changes the popover's props only
    fixed: {
      content: (
        <>
          <Button label='Copy link' data-popover-close />
        </>
      ),
      children: (
        <>
          <Button label='Share' variant='outline' state='neutral' />
        </>
      ),
    },
  },
  examples: {
    // a click on the trigger opens it; Escape, a click outside or Tab past the last control closes it
    Basic: () => (
      <Popover
        title='Share this file'
        description='Anyone with the link can view it.'
        content={
          <div className='flex gap-2'>
            <Input aria-label='Link' defaultValue='https://byrsa.dev/f/q3-report' readOnly className='min-w-0 flex-1' />
            <Button label='Copy' data-popover-close />
          </div>
        }>
        <Button label='Share' variant='outline' state='neutral' />
      </Popover>
    ),
    // a small form: focus moves to its first field when it opens; `data-popover-close` on a button closes it
    Form: () => (
      <Popover
        title='Dimensions'
        description='Set the layer size in pixels.'
        closeButton
        content={
          <form className='flex flex-col gap-3'>
            <div className='grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2'>
              <Label id='pop-width-label' htmlFor='pop-width' size='sm'>
                Width
              </Label>
              <Input id='pop-width' aria-labelledby='pop-width-label' size='sm' type='number' defaultValue='1280' />
              <Label id='pop-height-label' htmlFor='pop-height' size='sm'>
                Height
              </Label>
              <Input id='pop-height' aria-labelledby='pop-height-label' size='sm' type='number' defaultValue='720' />
            </div>
            <div className='flex justify-end gap-2'>
              <Button label='Cancel' size='sm' variant='outline' state='neutral' data-popover-close />
              <Button label='Apply' size='sm' type='submit' data-popover-close />
            </div>
          </form>
        }>
        <Button label='Resize' prefix={<Settings2 />} variant='outline' state='neutral' />
      </Popover>
    ),
    // settings that apply at once need no buttons: the panel closes on Escape or a click outside
    Settings: () => (
      <Popover
        aria-label='Notifications'
        size='sm'
        content={
          <div className='flex flex-col gap-3'>
            <Switch label='Mentions' defaultChecked />
            <Switch label='Replies' defaultChecked />
            <Switch label='Weekly digest' />
          </div>
        }>
        <Button label='Notifications' variant='outline' state='neutral' />
      </Popover>
    ),
    // any child works: one with nothing focusable, such as an avatar, becomes a button itself
    AnyChild: () => (
      <Popover
        title='Amara Okafor'
        description='Product designer · Lagos'
        arrow
        align='center'
        content={
          <div className='flex gap-2'>
            <Button label='Message' size='sm' data-popover-close />
            <Button label='View profile' size='sm' variant='outline' state='neutral' data-popover-close />
          </div>
        }>
        <Avatar fallback='AO' alt='Amara Okafor' />
      </Popover>
    ),
    // `side` is a preference: near a window edge the panel flips to the opposite side
    Sides: () => (
      <>
        {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
          <Popover key={side} side={side} align='center' arrow size='sm' aria-label={`Opens on the ${side}`} content={<p>Opens on the {side}.</p>}>
            <Button label={side[0].toUpperCase() + side.slice(1)} variant='outline' state='neutral' />
          </Popover>
        ))}
      </>
    ),
    // sm uses 12px text, md and lg 14px; each step is wider and roomier
    Sizes: () => (
      <>
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <Popover key={size} size={size} title={`Size ${size}`} description='A short line of help text.' content={<Button label='Got it' size={size} data-popover-close />}>
            <Button label={size} size={size} variant='outline' state='neutral' />
          </Popover>
        ))}
      </>
    ),
    Radius: () => (
      <>
        {(['none', 'sm', 'md', 'lg'] as const).map((radius) => (
          <Popover key={radius} radius={radius} title={`Radius ${radius}`} closeButton content={<p className='text-foreground-muted'>The panel and its close button share the corner.</p>}>
            <Button label={radius} radius={radius} variant='outline' state='neutral' />
          </Popover>
        ))}
      </>
    ),
  },
})
