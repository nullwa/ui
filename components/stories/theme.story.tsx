import { Bold, Italic, Plus, Underline } from 'lucide-react'
import { defineStory } from '@/lib/story'
import { ThemeProvider } from '@/core/ui/theme'
import { Avatar } from '@/core/ui/avatar'
import { Badge } from '@/core/ui/badge'
import { Button } from '@/core/ui/button'
import { ButtonGroup } from '@/core/ui/button-group'
import { Card } from '@/core/ui/card'
import { Checkbox } from '@/core/ui/checkbox'
import { Input } from '@/core/ui/input'
import { Select } from '@/core/ui/select'
import { Slider } from '@/core/ui/slider'
import { Switch } from '@/core/ui/switch'
import { Tab, Tabs } from '@/core/ui/tabs'

const sample = (
  <div className='flex w-full max-w-lg flex-col gap-4'>
    <div className='flex items-center gap-3'>
      <Avatar fallback='AO' alt='Amara Okafor' />
      <Badge label='Owner' state='brand' variant='filled' />
      <ButtonGroup aria-label='Text style' variant='outline' state='neutral' className='ms-auto'>
        <Button prefix={<Bold />} aria-label='Bold' />
        <Button prefix={<Italic />} aria-label='Italic' />
        <Button prefix={<Underline />} aria-label='Underline' />
      </ButtonGroup>
    </div>
    <Tabs aria-label='Settings' variant='segment' defaultValue='general'>
      <Tab value='general' label='General' />
      <Tab value='members' label='Members' />
    </Tabs>
    <Input label='Name' defaultValue='Design systems' />
    <Select
      label='Role'
      defaultValue='editor'
      options={[
        { value: 'editor', label: 'Editor' },
        { value: 'viewer', label: 'Viewer' },
      ]}
    />
    <Slider label='Storage' defaultValue={40} />
    <div className='flex gap-6'>
      <Checkbox label='Private' defaultChecked />
      <Switch label='Notifications' defaultChecked />
    </div>
    <Card title='Invite people' description='They get a link by email.' footer={<Button label='Invite' prefix={<Plus />} />} />
  </div>
)

export const story = defineStory({
  file: import.meta.url,
  Component: ThemeProvider,
  args: {
    initial: { size: 'normal', radius: 'smooth', children: sample },
    // what it applies to is not a control: the playground changes the theme only
    fixed: { children: sample },
  },
  examples: {
    Sizes: () => (
      <div className='flex flex-col gap-4'>
        {(['compact', 'normal', 'wide'] as const).map((size) => (
          <ThemeProvider key={size} size={size}>
            <div className='flex items-center gap-2'>
              <Input aria-label={`Search, ${size}`} placeholder={size} />
              <Button label='Search' />
              <Badge label='New' className='shrink-0' />
            </div>
          </ThemeProvider>
        ))}
      </div>
    ),
    Radius: () => (
      <div className='flex flex-col gap-4'>
        {(['sharp', 'soft', 'smooth', 'round', 'pill'] as const).map((radius) => (
          <ThemeProvider key={radius} radius={radius}>
            <div className='flex items-center gap-2'>
              <Input aria-label={`Search, ${radius}`} placeholder={radius} />
              <Button label='Search' />
              <Badge label='New' className='shrink-0' />
            </div>
          </ThemeProvider>
        ))}
      </div>
    ),
    // the inner provider changes the size only: the corners stay those of the outer one
    Nested: () => (
      <ThemeProvider radius='pill'>
        <Button label='Outside' />
        <ThemeProvider size='compact'>
          <Button label='Inside' />
          <Button label='Its own size' size='lg' />
        </ThemeProvider>
      </ThemeProvider>
    ),
  },
})
