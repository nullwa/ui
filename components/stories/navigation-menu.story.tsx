import { BarChart3, BookOpen, Boxes, CreditCard, FileText, FolderKanban, GraduationCap, House, Inbox, LifeBuoy, Newspaper, Settings, ShieldCheck, Users, Workflow } from 'lucide-react'
import { defineStory } from '@/lib/story'
import { NavigationMenu, type NavigationItem } from '@/core/ui/navigation-menu'

const MAIN: NavigationItem[] = [
  {
    value: 'product',
    label: 'Product',
    items: [
      { label: 'Analytics', href: '#analytics', description: 'Dashboards for every team, updated live.', prefix: <BarChart3 /> },
      { label: 'Automations', href: '#automations', description: 'Run work on a schedule or a trigger.', prefix: <Workflow /> },
      { label: 'Integrations', href: '#integrations', description: 'Connect the tools you already use.', prefix: <Boxes /> },
      { label: 'Security', href: '#security', description: 'SSO, audit logs and data residency.', prefix: <ShieldCheck /> },
    ],
    footer: (
      <a href='#product' className='font-medium text-foreground-primary underline-offset-4 hover:underline'>
        See everything in the product →
      </a>
    ),
  },
  {
    value: 'resources',
    label: 'Resources',
    items: [
      { label: 'Docs', href: '#docs', description: 'Guides and the API reference.', prefix: <BookOpen /> },
      { label: 'Academy', href: '#academy', description: 'Short courses, from first steps to admin.', prefix: <GraduationCap /> },
      { label: 'Blog', href: '#blog', description: 'Product news and how teams work.', prefix: <Newspaper /> },
    ],
  },
  { value: 'pricing', label: 'Pricing', href: '#pricing' },
  { value: 'changelog', label: 'Changelog', href: '#changelog' },
]

export const story = defineStory({
  file: import.meta.url,
  Component: NavigationMenu,
  args: {
    initial: {
      'items': MAIN,
      'size': 'md',
      'radius': 'none',
      'orientation': 'horizontal',
      'hover': true,
      'aria-label': 'Main',
    },
    // the items are not a control: the playground changes the menu's props only
    fixed: { items: MAIN },
  },
  examples: {
    // a click or a short rest opens a panel; moving to the next button while one is open switches at once
    Basic: () => <NavigationMenu items={MAIN} />,
    // in a header: the logo, the navigation, then actions
    InAHeader: () => (
      <header className='flex w-full items-center gap-6 border border-border bg-surface px-4 py-2'>
        <span className='font-semibold text-foreground-primary'>Northwind</span>
        <NavigationMenu items={MAIN} />
        <a href='#login' className='ms-auto text-base font-medium text-foreground-primary no-underline'>
          Log in
        </a>
      </header>
    ),
    // `orientation='vertical'`: a column for a sidebar; panels open beside it and travel up and down between items
    Vertical: () => (
      <aside className='w-60 border border-border bg-surface p-2'>
        <NavigationMenu
          orientation='vertical'
          aria-label='Workspace'
          items={[
            { value: 'home', label: 'Home', href: '#home', prefix: <House />, current: true },
            { value: 'inbox', label: 'Inbox', href: '#inbox', prefix: <Inbox /> },
            {
              value: 'projects',
              label: 'Projects',
              prefix: <FolderKanban />,
              items: [
                { label: 'Website relaunch', href: '#relaunch', description: 'Due 20 December, 12 open tasks.' },
                { label: 'Mobile app', href: '#mobile', description: 'In review, 4 open tasks.' },
                { label: 'Brand refresh', href: '#brand', description: 'Planning, no tasks yet.' },
              ],
              footer: (
                <a href='#projects' className='font-medium text-foreground-primary underline-offset-4 hover:underline'>
                  All projects →
                </a>
              ),
            },
            {
              value: 'team',
              label: 'Team',
              prefix: <Users />,
              items: [
                { label: 'Members', href: '#members', description: 'Invite people and set their roles.', prefix: <Users /> },
                { label: 'Billing', href: '#billing', description: 'Seats, plan and invoices.', prefix: <CreditCard /> },
              ],
            },
            { value: 'settings', label: 'Settings', href: '#settings', prefix: <Settings /> },
          ]}
        />
      </aside>
    ),
    // `current` marks the page you are on; a button whose panel holds it is marked too
    Current: () => (
      <NavigationMenu
        items={[
          {
            value: 'docs',
            label: 'Docs',
            items: [
              { label: 'Getting started', href: '#start', description: 'Install and set up a project.', prefix: <FileText /> },
              { label: 'Billing', href: '#billing', description: 'Plans, invoices and payment.', prefix: <CreditCard />, current: true },
              { label: 'Support', href: '#support', description: 'Talk to someone on the team.', prefix: <LifeBuoy /> },
            ],
          },
          { value: 'pricing', label: 'Pricing', href: '#pricing' },
          { value: 'blog', label: 'Blog', href: '#blog' },
        ]}
      />
    ),
    // `hover={false}`: panels open on a click only
    ClickOnly: () => <NavigationMenu hover={false} items={MAIN} />,
    // panels without icons or descriptions: plain lists of links
    Simple: () => (
      <NavigationMenu
        items={[
          {
            value: 'company',
            label: 'Company',
            items: [
              { label: 'About', href: '#about' },
              { label: 'Careers', href: '#careers' },
              { label: 'Press', href: '#press' },
            ],
          },
          { value: 'contact', label: 'Contact', href: '#contact' },
        ]}
      />
    ),
    // sm uses 12px text, md and lg 14px, like Button
    Sizes: () => (
      <div className='flex flex-col gap-4'>
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <NavigationMenu key={size} size={size} aria-label={`Main, ${size}`} items={MAIN} />
        ))}
      </div>
    ),
    Radius: () => (
      <div className='flex flex-col gap-4'>
        {(['none', 'md', 'rounded'] as const).map((radius) => (
          <NavigationMenu key={radius} radius={radius} aria-label={`Main, radius ${radius}`} items={MAIN} />
        ))}
      </div>
    ),
  },
})
