import { defineStory } from '@/lib/story'
import { Pagination } from '@/core/ui/pagination'

export const story = defineStory({
  file: import.meta.url,
  Component: Pagination,
  args: {
    initial: { count: 20, defaultPage: 1, siblings: 1, boundaries: 1, variant: 'ghost', size: 'md', radius: 'none' },
  },
  examples: {
    // the first and last pages, the pages around the current one, and "…" between
    Basic: () => <Pagination count={20} defaultPage={6} />,
    // few pages: all of them
    Few: () => <Pagination count={5} defaultPage={2} />,
    // `href` makes each page a link, for pages the server renders
    Links: () => <Pagination count={12} defaultPage={3} href='#page-{page}' />,
    // more pages on each side of the current one, and at each end
    Siblings: () => <Pagination count={50} defaultPage={25} siblings={2} boundaries={2} />,
    Variants: () => (
      <div className='flex flex-col items-center gap-4'>
        <Pagination count={10} defaultPage={4} variant='ghost' />
        <Pagination count={10} defaultPage={4} variant='outline' />
      </div>
    ),
    Sizes: () => (
      <div className='flex flex-col items-center gap-4'>
        <Pagination count={10} defaultPage={4} size='sm' />
        <Pagination count={10} defaultPage={4} size='md' />
        <Pagination count={10} defaultPage={4} size='lg' />
      </div>
    ),
    Radius: () => (
      <div className='flex flex-col items-center gap-4'>
        <Pagination count={10} defaultPage={4} variant='outline' radius='md' />
        <Pagination count={10} defaultPage={4} variant='outline' radius='rounded' />
      </div>
    ),
  },
})
