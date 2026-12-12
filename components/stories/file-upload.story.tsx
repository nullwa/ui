import { defineStory } from '@/lib/story'
import { FileUpload } from '@/core/ui/file-upload'
import { Button } from '@/core/ui/button'

export const story = defineStory({
  file: import.meta.url,
  Component: FileUpload,
  args: {
    initial: {
      label: 'Attachments',
      hint: 'or click to browse',
      description: 'Images or PDF, up to 10 MB',
      accept: 'image/*,.pdf',
      maxSize: 10 * 1024 * 1024,
      multiple: true,
      required: false,
      disabled: false,
      variant: 'outline',
      state: 'default',
      size: 'md',
      radius: 'none',
      className: 'max-w-md',
    },
  },
  examples: {
    // without `action`, the files are only collected and checked
    Basic: () => <FileUpload label='Attachments' hint='or click to browse' description='Images or PDF, up to 10 MB' accept='image/*,.pdf' maxSize={10 * 1024 * 1024} className='max-w-md' />,
    // `action` uploads each good file as it's added: a server action gets the FormData, a URL gets a POST with real progress
    Upload: () => (
      <FileUpload
        label='Photos'
        hint='or click to browse'
        name='photo'
        description='Images, up to 5 MB each. Files named "fail" are refused, to show a retry.'
        accept='image/*'
        maxSize={5 * 1024 * 1024}
        action={async (data: FormData) => {
          'use server'
          const file = data.get('photo') as File
          await new Promise((resolve) => setTimeout(resolve, 1500))
          if (file.name.toLowerCase().includes('fail')) throw new Error('Refused')
        }}
        className='max-w-md'
      />
    ),
    // one file: a new pick replaces it
    Single: () => <FileUpload label='Avatar' hint='PNG or JPG' description='A square PNG or JPG, up to 2 MB' accept='image/png,image/jpeg' maxSize={2 * 1024 * 1024} multiple={false} className='max-w-md' />,
    // files that break a rule stay listed with the reason, and are never uploaded
    Limits: () => <FileUpload label='Receipts' hint='PDF only' description='Up to 3 PDFs, 1 MB each' accept='.pdf' maxSize={1024 * 1024} maxFiles={3} className='max-w-md' />,
    // `name` sends the good files with the form; `required` blocks the submit until there's one
    Form: () => (
      <form method='dialog' className='flex w-full max-w-md flex-col items-start gap-3'>
        <FileUpload label='Resume' name='resume' hint='or click to browse' description='PDF or Word, up to 5 MB' accept='.pdf,.doc,.docx' maxSize={5 * 1024 * 1024} multiple={false} required />
        <div className='flex gap-2'>
          <Button type='submit' label='Apply' />
          <Button type='reset' variant='outline' label='Reset' />
        </div>
      </form>
    ),
    // as on Input: `outline` sits on the page, `filled` sits in a panel
    Variants: () => (
      <div className='flex w-full max-w-md flex-col gap-4'>
        <FileUpload variant='outline' label='Outline' description='The default' />
        <FileUpload variant='filled' label='Filled' description='A tinted field' />
      </div>
    ),
    // `state` colours the focus ring and the dropzone while files are over it; `error` replaces the description
    States: () => (
      <div className='flex w-full max-w-md flex-col gap-4'>
        <FileUpload state='brand' label='Brand' description='Drag a file over to see the colour' />
        <FileUpload state='success' label='Success' description='Checked and ready' />
        <FileUpload label='Contract' description='PDF only' accept='.pdf' error='Add the signed contract to continue.' />
        <FileUpload disabled label='Disabled' description='Uploads are paused' />
      </div>
    ),
    Sizes: () => (
      <div className='flex w-full max-w-md flex-col gap-4'>
        <FileUpload size='sm' label='Small' description='Dense places: tables, side panels' />
        <FileUpload size='md' label='Medium' description='The default' />
        <FileUpload size='lg' label='Large' description='The main task on the page' />
      </div>
    ),
    Radius: () => (
      <div className='flex w-full max-w-md flex-col gap-4'>
        <FileUpload radius='none' aria-label='None' placeholder='None' />
        <FileUpload radius='md' aria-label='Medium' placeholder='Medium' />
        <FileUpload radius='lg' aria-label='Large' placeholder='Large' />
      </div>
    ),
  },
})
