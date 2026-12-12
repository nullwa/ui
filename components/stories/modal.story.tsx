import { defineStory } from '@/lib/story'
import { Modal } from '@/core/ui/modal'
import { Button } from '@/core/ui/button'
import { Input } from '@/core/ui/input'
import { Textarea } from '@/core/ui/textarea'

export const story = defineStory({
  file: import.meta.url,
  Component: Modal,
  args: {
    initial: {
      title: 'Rename file',
      description: 'The new name shows up for everyone with access.',
      size: 'md',
      radius: 'none',
      closeButton: true,
      dismissible: true,
      trigger: (
        <>
          <Button label='Open modal' variant='outline' state='neutral' />
        </>
      ),
      children: (
        <>
          <p className='text-foreground-muted'>The modal opens in the middle of the window.</p>
        </>
      ),
    },
    // the trigger and the content are not controls: the playground changes the modal's props only
    fixed: {
      trigger: (
        <>
          <Button label='Open modal' variant='outline' state='neutral' />
        </>
      ),
      children: (
        <>
          <p className='text-foreground-muted'>The modal opens in the middle of the window.</p>
        </>
      ),
    },
  },
  examples: {
    // a short form; `autoFocus` puts focus on the first field instead of the ×, and `data-modal-close` closes it without a handler
    Basic: () => (
      <Modal
        trigger={<Button label='Invite people' variant='outline' state='neutral' />}
        title='Invite people'
        description='They get an email with a link to join Northwind.'
        footer={
          <>
            <Button label='Cancel' variant='outline' state='neutral' data-modal-close />
            <Button label='Send invite' data-modal-close />
          </>
        }>
        <form className='flex flex-col gap-4'>
          <Input label='Email' type='email' placeholder='name@company.com' autoFocus />
          <Textarea label='Message' placeholder='Optional' />
        </form>
      </Modal>
    ),
    // `dismissible={false}`: an alertdialog that waits for an answer; Escape and clicks outside make it pulse
    Confirm: () => (
      <Modal
        size='sm'
        dismissible={false}
        closeButton={false}
        trigger={<Button label='Delete project' state='error' />}
        title='Delete this project?'
        description='Its 48 files and history go with it. This can’t be undone.'
        footer={
          <>
            <Button label='Keep it' variant='outline' state='neutral' data-modal-close autoFocus />
            <Button label='Delete project' state='error' data-modal-close />
          </>
        }
      />
    ),
    // taller than the window: the body scrolls, and lines appear under the header and above the footer
    LongContent: () => (
      <Modal trigger={<Button label='Read the terms' variant='outline' state='neutral' />} title='Terms of service' description='Last updated 1 December 2026.' footer={<Button label='I agree' data-modal-close />}>
        <div className='flex flex-col gap-4 text-foreground-muted'>
          {Array.from({ length: 12 }, (_, i) => (
            <p key={i}>{i + 1}. You keep the rights to everything you upload. We store it to run the service, back it up in two regions, and delete it within 30 days of you asking. We never sell it or use it to train models.</p>
          ))}
        </div>
      </Modal>
    ),
    // a modal opened from a modal sits on top; Escape closes the top one first
    Nested: () => (
      <Modal
        trigger={<Button label='Team settings' variant='outline' state='neutral' />}
        title='Team settings'
        description='Northwind · 12 members'
        footer={
          <Modal
            size='sm'
            dismissible={false}
            closeButton={false}
            trigger={<Button label='Leave team' variant='outline' state='error' />}
            title='Leave Northwind?'
            description='You lose access to its projects until someone invites you again.'
            footer={
              <>
                <Button label='Stay' variant='outline' state='neutral' data-modal-close autoFocus />
                <Button label='Leave team' state='error' data-modal-close />
              </>
            }
          />
        }>
        <Input label='Team name' defaultValue='Northwind' />
      </Modal>
    ),
    // sm, md and lg: up to 384, 512 and 672px wide, always 16px from the window's edges
    Sizes: () => (
      <>
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <Modal key={size} size={size} trigger={<Button label={size} variant='outline' state='neutral' />} title={`Size ${size}`} description='Title, padding and width grow together.'>
            <p className='text-foreground-muted'>The body text stays 14px at every size.</p>
          </Modal>
        ))}
      </>
    ),
    Radius: () => (
      <>
        {(['none', 'sm', 'md', 'lg'] as const).map((radius) => (
          <Modal key={radius} radius={radius} trigger={<Button label={radius} variant='outline' state='neutral' />} title={`Radius ${radius}`}>
            <p className='text-foreground-muted'>All four corners are rounded.</p>
          </Modal>
        ))}
      </>
    ),
  },
})
