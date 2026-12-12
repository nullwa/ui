import { Bell, CreditCard, FilePlus, FolderPlus, Moon, Search, Settings, UserPlus, Users } from 'lucide-react'
import { defineStory } from '@/lib/story'
import { CommandPalette, type CommandPaletteItem } from '@/core/ui/command-palette'
import { Button } from '@/core/ui/button'
import { Kbd } from '@/core/ui/kbd'

const ITEMS: CommandPaletteItem[] = [
  { value: 'new-file', label: 'New document', prefix: <FilePlus />, suffix: 'Ctrl N', group: 'Create', keywords: ['add', 'page'] },
  { value: 'new-project', label: 'New project', prefix: <FolderPlus />, group: 'Create', keywords: ['add', 'folder'] },
  { value: 'invite', label: 'Invite people', prefix: <UserPlus />, group: 'Create', keywords: ['member', 'team', 'share'] },
  { value: 'members', label: 'Members', description: 'Who is in Northwind, and their roles', prefix: <Users />, href: '#members', group: 'Go to' },
  { value: 'billing', label: 'Billing', description: 'Plan, invoices and payment method', prefix: <CreditCard />, href: '#billing', group: 'Go to', keywords: ['invoice', 'payment', 'plan'] },
  { value: 'notifications', label: 'Notifications', prefix: <Bell />, href: '#notifications', group: 'Go to', keywords: ['email', 'alerts'] },
  { value: 'settings', label: 'Settings', prefix: <Settings />, suffix: 'Ctrl ,', href: '#settings', group: 'Go to', keywords: ['preferences'] },
  { value: 'theme', label: 'Switch to dark theme', prefix: <Moon />, group: 'Preferences', keywords: ['appearance', 'mode', 'colour'] },
]

export const story = defineStory({
  file: import.meta.url,
  Component: CommandPalette,
  args: {
    initial: { items: ITEMS, shortcut: false, hints: true, size: 'md', radius: 'none', trigger: <Button label='Open command palette' variant='outline' state='neutral' /> },
    fixed: { items: ITEMS },
  },
  examples: {
    // a search button in a header; here ⌘J or Ctrl+J opens it from anywhere on the page, since ⌘K opens the docs search
    Basic: () => (
      <CommandPalette
        items={ITEMS}
        shortcut='mod+j'
        trigger={
          <Button variant='outline' state='neutral' prefix={<Search />} label='Search…' suffix={<Kbd size='sm' keys={['Ctrl', 'J']} separator={null} />} className='w-64 justify-start text-foreground-muted [&_span:has(>kbd)]:ms-auto' />
        }
      />
    ),
    // no groups, no hints, opened only by its trigger
    Simple: () => (
      <CommandPalette
        shortcut={false}
        hints={false}
        size='sm'
        items={[
          { value: 'members', label: 'Members', href: '#members' },
          { value: 'billing', label: 'Billing', href: '#billing' },
          { value: 'settings', label: 'Settings', href: '#settings' },
        ]}
        trigger={<Button label='Jump to…' variant='outline' state='neutral' />}
      />
    ),
    Radius: () => <CommandPalette items={ITEMS} shortcut={false} radius='lg' trigger={<Button label='Rounded corners' variant='outline' state='neutral' radius='lg' />} />,
  },
})
