import { Copy, Download, Link2, Pencil, Trash2 } from 'lucide-react'
import { defineStory } from '@/lib/story'
import { Drawer } from '@/core/ui/drawer'
import { Button } from '@/core/ui/button'
import { Input } from '@/core/ui/input'
import { Textarea } from '@/core/ui/textarea'
import { Switch } from '@/core/ui/switch'

export const story = defineStory({
  file: import.meta.url,
  Component: Drawer,
  args: {
    initial: {
      title: 'Edit profile',
      description: 'Changes are saved to your workspace.',
      side: 'right',
      size: 'md',
      radius: 'none',
      closeButton: true,
      dismissible: true,
      trigger: (
        <>
          <Button label='Open drawer' variant='outline' state='neutral' />
        </>
      ),
      children: (
        <>
          <p className='text-foreground-muted'>The drawer slides in from the edge you choose.</p>
        </>
      ),
    },
    // the trigger and the content are not controls: the playground changes the drawer's props only
    fixed: {
      trigger: (
        <>
          <Button label='Open drawer' variant='outline' state='neutral' />
        </>
      ),
      children: (
        <>
          <p className='text-foreground-muted'>The drawer slides in from the edge you choose.</p>
        </>
      ),
    },
  },
  examples: {
    // a form with its actions pinned to the bottom; `data-drawer-close` on a button closes it without a handler
    Basic: () => (
      <Drawer
        trigger={<Button label='Edit profile' variant='outline' state='neutral' />}
        title='Edit profile'
        description='Changes are saved to your workspace.'
        footer={
          <>
            <Button label='Cancel' variant='outline' state='neutral' data-drawer-close />
            <Button label='Save changes' data-drawer-close />
          </>
        }>
        <form className='flex flex-col gap-4'>
          <Input label='Full name' defaultValue='Amara Okafor' />
          <Input label='Email' type='email' defaultValue='amara@northwind.dev' />
          <Textarea label='Bio' defaultValue='Product designer in Lagos. Working on the design system.' />
          <Switch label='Show my email to the team' defaultChecked />
        </form>
      </Drawer>
    ),
    // `side` picks the edge; top and bottom are as tall as their content, up to a share of the window
    Sides: () => (
      <>
        {(['left', 'right', 'top', 'bottom'] as const).map((side) => (
          <Drawer
            key={side}
            side={side}
            trigger={<Button label={side[0].toUpperCase() + side.slice(1)} variant='outline' state='neutral' />}
            title={`From the ${side}`}
            description='Drag the header, or the handle, toward the edge to close it.'>
            <p className='text-foreground-muted'>Press Escape, click the dimmed page or use the × to close it too.</p>
          </Drawer>
        ))}
      </>
    ),
    // `start` and `end` follow the reading direction: in a right-to-left page, `end` is on the left
    LogicalSides: () => (
      <div dir='rtl' className='flex gap-3'>
        <Drawer side='start' trigger={<Button label='بداية' variant='outline' state='neutral' />} title='من البداية' description='في صفحة من اليمين إلى اليسار، البداية على اليمين.' />
        <Drawer side='end' trigger={<Button label='نهاية' variant='outline' state='neutral' />} title='من النهاية' description='في صفحة من اليمين إلى اليسار، النهاية على اليسار.' />
      </div>
    ),
    // a bottom sheet of actions, as on a phone: no header, named with aria-label
    BottomSheet: () => (
      <Drawer side='bottom' radius='lg' closeButton={false} aria-label='File actions' trigger={<Button label='File actions' variant='outline' state='neutral' />}>
        <ul className='-mx-2 flex flex-col'>
          {[
            { label: 'Rename', icon: <Pencil /> },
            { label: 'Duplicate', icon: <Copy /> },
            { label: 'Copy link', icon: <Link2 /> },
            { label: 'Download', icon: <Download /> },
            { label: 'Delete', icon: <Trash2 />, destructive: true },
          ].map((a) => (
            <li key={a.label}>
              <button
                type='button'
                data-drawer-close
                className={`flex w-full cursor-pointer items-center gap-3 px-2 py-3 text-start text-base outline-none hover:bg-surface-secondary focus-visible:bg-surface-secondary [&_svg]:size-4 ${a.destructive ? 'text-error-alt-foreground' : 'text-foreground-primary'}`}>
                {a.icon}
                {a.label}
              </button>
            </li>
          ))}
        </ul>
      </Drawer>
    ),
    // long content scrolls inside the drawer; the header and footer stay put, and the page behind doesn't scroll
    LongContent: () => (
      <Drawer trigger={<Button label='Read the terms' variant='outline' state='neutral' />} title='Terms of service' description='Last updated 1 December 2026.' footer={<Button label='I agree' data-drawer-close />}>
        <div className='flex flex-col gap-4 text-foreground-muted'>
          {Array.from({ length: 12 }, (_, i) => (
            <p key={i}>{i + 1}. You keep the rights to everything you upload. We store it to run the service, back it up in two regions, and delete it within 30 days of you asking. We never sell it or use it to train models.</p>
          ))}
        </div>
      </Drawer>
    ),
    // `dismissible={false}`: Escape, a click on the page and dragging do nothing; only its own buttons close it
    NotDismissible: () => (
      <Drawer
        dismissible={false}
        closeButton={false}
        side='bottom'
        trigger={<Button label='Delete project' state='error' />}
        title='Delete this project?'
        description='Its 48 files and history go with it. This can’t be undone.'
        footer={
          <>
            <Button label='Keep it' variant='outline' state='neutral' data-drawer-close />
            <Button label='Delete project' state='error' data-drawer-close />
          </>
        }
      />
    ),
    // sm, md and lg: 320, 384 and 512px wide beside the page; 40, 60 and 85% of the window at most above or below it
    Sizes: () => (
      <>
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <Drawer key={size} size={size} trigger={<Button label={size} variant='outline' state='neutral' />} title={`Size ${size}`} description='Title, padding and width grow together.'>
            <p className='text-foreground-muted'>The body text stays 14px at every size.</p>
          </Drawer>
        ))}
      </>
    ),
    // only the corners on the free edge are rounded
    Radius: () => (
      <>
        {(['none', 'sm', 'md', 'lg'] as const).map((radius) => (
          <Drawer key={radius} radius={radius} trigger={<Button label={radius} variant='outline' state='neutral' />} title={`Radius ${radius}`}>
            <p className='text-foreground-muted'>The edge against the window stays square.</p>
          </Drawer>
        ))}
      </>
    ),
  },
})
