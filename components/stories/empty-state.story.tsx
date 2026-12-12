import { FileText, Inbox, SearchX, Upload, WifiOff } from 'lucide-react'
import { defineStory } from '@/lib/story'
import { EmptyState } from '@/core/ui/empty-state'
import { Button } from '@/core/ui/button'

export const story = defineStory({
  file: import.meta.url,
  Component: EmptyState,
  args: {
    initial: { title: 'No invoices yet', description: 'Invoices you send appear here.', variant: 'dashed', size: 'md', radius: 'none' },
  },
  examples: {
    // nothing made yet: say what goes here and give the action that makes the first one
    Basic: () => (
      <EmptyState
        icon={<FileText />}
        title='No invoices yet'
        description='Invoices you send appear here, with their status and when they were paid.'
        actions={
          <>
            <Button label='Create invoice' />
            <Button label='Import' variant='outline' state='neutral' prefix={<Upload />} />
          </>
        }
      />
    ),
    // a search with no results: name the search, and offer a way out
    NoResults: () => <EmptyState icon={<SearchX />} title='No results for “quartely report”' description='Check the spelling, or search all folders.' actions={<Button label='Search all folders' variant='outline' state='neutral' />} />,
    // something failed: say what, and how to try again
    Error: () => <EmptyState icon={<WifiOff />} title='Couldn’t load your messages' description='You seem to be offline. We’ll try again when you’re back.' actions={<Button label='Try again' variant='outline' state='neutral' />} />,
    Variants: () => (
      <div className='grid w-full gap-3 sm:grid-cols-3'>
        <EmptyState variant='plain' size='sm' icon={<Inbox />} title='Plain' />
        <EmptyState variant='dashed' size='sm' icon={<Inbox />} title='Dashed' />
        <EmptyState variant='filled' size='sm' icon={<Inbox />} title='Filled' />
      </div>
    ),
    Sizes: () => (
      <div className='flex w-full flex-col gap-3'>
        <EmptyState variant='dashed' size='sm' icon={<Inbox />} title='Small' description='In a card or a side panel.' />
        <EmptyState variant='dashed' size='md' icon={<Inbox />} title='Medium' description='In a table or a list.' />
        <EmptyState variant='dashed' size='lg' icon={<Inbox />} title='Large' description='As the whole page.' />
      </div>
    ),
  },
})
