import { FileCode, FileText, Folder, Lock } from 'lucide-react'
import { defineStory } from '@/lib/story'
import { Tree } from '@/core/ui/tree'
import { Badge } from '@/core/ui/badge'
import { Button } from '@/core/ui/button'

const files = [
  {
    value: 'app',
    label: 'app',
    prefix: <Folder />,
    items: [
      { value: 'app/layout.tsx', label: 'layout.tsx', prefix: <FileCode /> },
      { value: 'app/page.tsx', label: 'page.tsx', prefix: <FileCode /> },
    ],
  },
  {
    value: 'core',
    label: 'core',
    prefix: <Folder />,
    items: [
      {
        value: 'core/ui',
        label: 'ui',
        prefix: <Folder />,
        items: [
          { value: 'core/ui/button.tsx', label: 'button.tsx', prefix: <FileCode /> },
          { value: 'core/ui/tree.tsx', label: 'tree.tsx', prefix: <FileCode /> },
        ],
      },
      { value: 'core/index.ts', label: 'index.ts', prefix: <FileCode /> },
    ],
  },
  { value: 'README.md', label: 'README.md', prefix: <FileText /> },
]

const permissions = [
  {
    value: 'bookings',
    label: 'Bookings',
    items: [
      { value: 'bookings.view', label: 'View' },
      { value: 'bookings.edit', label: 'Edit' },
      { value: 'bookings.cancel', label: 'Cancel' },
    ],
  },
  {
    value: 'billing',
    label: 'Billing',
    items: [
      { value: 'billing.invoices', label: 'Invoices' },
      { value: 'billing.refunds', label: 'Refunds' },
    ],
  },
  { value: 'reports', label: 'Reports' },
]

export const story = defineStory({
  file: import.meta.url,
  Component: Tree,
  args: {
    initial: { 'aria-label': 'Files', 'items': files, 'mode': 'single', 'defaultValue': 'core/ui/tree.tsx', 'defaultExpanded': 'all', 'lines': true, 'state': 'default', 'size': 'md', 'radius': 'sm' },
    // the items are not a control: the playground changes the tree's look only
    fixed: { items: files },
  },
  examples: {
    Basic: () => <Tree aria-label='Files' items={files} defaultExpanded={['core', 'core/ui']} defaultValue='core/ui/button.tsx' className='max-w-xs' />,
    // `mode='multiple'`: a folder's checkbox stands for everything in it
    Multiple: () => <Tree mode='multiple' aria-label='Permissions' items={permissions} defaultExpanded='all' defaultValue={['bookings.view', 'bookings.edit', 'reports']} state='brand' className='max-w-xs' />,
    Lines: () => <Tree aria-label='Files' items={files} defaultExpanded='all' lines className='max-w-xs' />,
    // `suffix` sits at the end of the row; an empty list of items is a folder with nothing in it
    Suffix: () => (
      <Tree
        aria-label='Mailboxes'
        defaultExpanded={['inbox', 'archive']}
        className='max-w-xs'
        items={[
          {
            value: 'inbox',
            label: 'Inbox',
            suffix: <Badge count={12} size='sm' variant='filled' state='neutral' />,
            items: [
              { value: 'bookings', label: 'Bookings', suffix: '8' },
              { value: 'support', label: 'Support', suffix: '4' },
            ],
          },
          { value: 'archive', label: 'Archive', items: [] },
        ]}
      />
    ),
    // a disabled folder dims everything in it, and still opens
    Disabled: () => (
      <Tree
        mode='multiple'
        aria-label='Shared folders'
        defaultExpanded='all'
        defaultValue={['contracts', 'brand']}
        className='max-w-xs'
        items={[
          {
            value: 'team',
            label: 'Team',
            items: [
              { value: 'brand', label: 'Brand' },
              { value: 'research', label: 'Research' },
              { value: 'contracts', label: 'Contracts', suffix: <Lock />, disabled: true },
            ],
          },
          { value: 'finance', label: 'Finance', disabled: true, items: [{ value: 'payroll', label: 'Payroll' }] },
        ]}
      />
    ),
    States: () => (
      <div className='grid w-full max-w-lg grid-cols-2 gap-3'>
        {(['default', 'brand', 'info', 'success', 'warning', 'error'] as const).map((state) => (
          <Tree key={state} aria-label={state} state={state} defaultValue='picked' items={[{ value: 'picked', label: state[0].toUpperCase() + state.slice(1), prefix: <Folder /> }]} />
        ))}
      </div>
    ),
    Sizes: () => (
      <div className='grid w-full max-w-lg grid-cols-3 gap-4'>
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <Tree
            key={size}
            aria-label={`Size ${size}`}
            size={size}
            radius={size}
            defaultExpanded='all'
            defaultValue='page'
            items={[
              {
                value: 'app',
                label: size,
                prefix: <Folder />,
                items: [
                  { value: 'layout', label: 'layout.tsx' },
                  { value: 'page', label: 'page.tsx' },
                ],
              },
            ]}
          />
        ))}
      </div>
    ),
    // `name` sends one field per checked item, and Reset brings the first ones back
    Form: () => (
      <form method='dialog' className='flex w-full max-w-xs flex-col gap-4'>
        <Tree mode='multiple' name='permission' aria-label='Role permissions' items={permissions} defaultExpanded={['bookings']} defaultValue={['bookings.view']} />
        <div className='flex gap-2'>
          <Button type='submit' label='Save role' />
          <Button type='reset' variant='outline' state='neutral' label='Reset' />
        </div>
      </form>
    ),
  },
})
