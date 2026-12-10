import { defineStory } from '@/lib/story'
import { Tabs, Tab } from '@/core/ui/tabs'
import { Badge } from '@/core/ui/badge'

const Icon = ({ d }: { d: string }) => (
  <svg viewBox='0 0 16 16' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
    <path d={d} />
  </svg>
)
const USER = 'M8 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM3 13.5c.6-2.3 2.6-3.5 5-3.5s4.4 1.2 5 3.5'
const BELL = 'M4 11.5V7a4 4 0 0 1 8 0v4.5l1 1H3zM6.5 13.5a1.5 1.5 0 0 0 3 0'
const LOCK = 'M3.5 7.5h9v6h-9zM5.5 7.5V5.5a2.5 2.5 0 0 1 5 0v2'
const CARD = 'M2 4h12v8H2zM2 6.5h12'

const Panel = ({ title, children }: { title: string; children: string }) => (
  <div className='flex flex-col gap-1'>
    <span className='font-medium text-foreground-primary'>{title}</span>
    <p className='text-foreground-muted'>{children}</p>
  </div>
)

const tabs = (
  <>
    <Tab value='overview' label='Overview'>
      <Panel title='Overview'>A summary of the project: its owner, its status and what changed this week.</Panel>
    </Tab>
    <Tab value='activity' label='Activity'>
      <Panel title='Activity'>Every comment, commit and review, newest first.</Panel>
    </Tab>
    <Tab value='settings' label='Settings'>
      <Panel title='Settings'>The project's name, its members and who can see it.</Panel>
    </Tab>
  </>
)

export const story = defineStory({
  file: import.meta.url,
  Component: Tabs,
  args: {
    initial: { 'variant': 'underline', 'state': 'default', 'size': 'md', 'radius': 'none', 'orientation': 'horizontal', 'activation': 'auto', 'fullWidth': false, 'aria-label': 'Project', 'className': 'w-full max-w-lg', 'children': tabs },
    fixed: { children: tabs },
  },
  examples: {
    // click a tab, or focus the row and use the arrow keys
    Basic: () => (
      <Tabs aria-label='Project' className='w-full max-w-lg'>
        <Tab value='overview' label='Overview'>
          <Panel title='Overview'>A summary of the project: its owner, its status and what changed this week.</Panel>
        </Tab>
        <Tab value='activity' label='Activity'>
          <Panel title='Activity'>Every comment, commit and review, newest first.</Panel>
        </Tab>
        <Tab value='settings' label='Settings'>
          <Panel title='Settings'>The project's name, its members and who can see it.</Panel>
        </Tab>
      </Tabs>
    ),
    // a tray with a sliding tile, like a segmented control
    Segment: () => (
      <Tabs variant='segment' radius='md' aria-label='Billing period' defaultValue='monthly' className='w-full max-w-sm'>
        <Tab value='monthly' label='Monthly'>
          <Panel title='€12 a month'>Billed every month. Cancel any time.</Panel>
        </Tab>
        <Tab value='yearly' label='Yearly' suffix={<Badge label='−20%' state='success' variant='filled' size='sm' />}>
          <Panel title='€115 a year'>Billed once a year: two months free.</Panel>
        </Tab>
      </Tabs>
    ),
    Pill: () => (
      <Tabs variant='pill' radius='rounded' aria-label='Filter' className='w-full max-w-lg'>
        <Tab value='all' label='All' />
        <Tab value='open' label='Open' />
        <Tab value='review' label='In review' />
        <Tab value='closed' label='Closed' />
      </Tabs>
    ),
    // icons and counts beside the labels
    Icons: () => (
      <Tabs aria-label='Account' className='w-full max-w-lg'>
        <Tab value='profile' label='Profile' prefix={<Icon d={USER} />}>
          <Panel title='Profile'>Your name, photo and the email people see.</Panel>
        </Tab>
        <Tab value='notifications' label='Notifications' prefix={<Icon d={BELL} />} suffix={<Badge count={3} state='brand' size='sm' />}>
          <Panel title='Notifications'>Choose what we email you about.</Panel>
        </Tab>
        <Tab value='security' label='Security' prefix={<Icon d={LOCK} />}>
          <Panel title='Security'>Password, two-factor authentication and sessions.</Panel>
        </Tab>
      </Tabs>
    ),
    // the tabs share the row's width
    FullWidth: () => (
      <Tabs variant='segment' fullWidth aria-label='Sign in or sign up' className='w-full max-w-sm'>
        <Tab value='in' label='Sign in'>
          <Panel title='Welcome back'>Sign in with your email and password.</Panel>
        </Tab>
        <Tab value='up' label='Create account'>
          <Panel title='New here?'>It takes a minute, and the first project is free.</Panel>
        </Tab>
      </Tabs>
    ),
    // tabs down the side, for settings pages
    Vertical: () => (
      <Tabs orientation='vertical' aria-label='Settings' className='w-full max-w-lg'>
        <Tab value='profile' label='Profile' prefix={<Icon d={USER} />}>
          <Panel title='Profile'>Your name, photo and the email people see.</Panel>
        </Tab>
        <Tab value='notifications' label='Notifications' prefix={<Icon d={BELL} />}>
          <Panel title='Notifications'>Choose what we email you about.</Panel>
        </Tab>
        <Tab value='billing' label='Billing' prefix={<Icon d={CARD} />}>
          <Panel title='Billing'>Your plan, invoices and payment method.</Panel>
        </Tab>
        <Tab value='security' label='Security' prefix={<Icon d={LOCK} />} disabled>
          <Panel title='Security'>Managed by your organization.</Panel>
        </Tab>
      </Tabs>
    ),
    // `state` colours the underline and the pill
    States: () => (
      <div className='flex w-full max-w-lg flex-col gap-4'>
        {(['default', 'brand', 'info', 'success'] as const).map((state) => (
          <Tabs key={state} state={state} variant={state === 'default' || state === 'info' ? 'underline' : 'pill'} radius='md' aria-label={state}>
            <Tab value='a' label={state} />
            <Tab value='b' label='Second' />
            <Tab value='c' label='Third' />
          </Tabs>
        ))}
      </div>
    ),
    Sizes: () => (
      <div className='flex w-full max-w-lg flex-col gap-4'>
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <Tabs key={size} size={size} variant='segment' aria-label={`Size ${size}`}>
            <Tab value='a' label={`Size ${size}`} />
            <Tab value='b' label='Second' />
            <Tab value='c' label='Third' />
          </Tabs>
        ))}
      </div>
    ),
    // a long row scrolls sideways, and the chosen tab scrolls into view
    Overflow: () => (
      <Tabs aria-label='Months' defaultValue='sep' className='w-full max-w-xs'>
        {['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].map((m) => (
          <Tab key={m} value={m} label={m} />
        ))}
      </Tabs>
    ),
  },
})
