import { defineStory } from '@/lib/story'
import { Avatar } from '@/core/ui/avatar'

export const story = defineStory({
  file: import.meta.url,
  Component: Avatar,
  args: {
    initial: { src: '', alt: 'Sam Wells', fallback: 'SW', size: 'md', radius: 'none' },
  },
  examples: {
    // with no `src`, the avatar shows `fallback` on a tinted square
    Initials: () => (
      <>
        <Avatar alt='Sam Wells' fallback='SW' />
        <Avatar alt='Ada Brooks' fallback='AB' radius='md' />
        <Avatar alt='Lee Chen' fallback='LC' radius='rounded' />
      </>
    ),
    // `src` shows an image; `fallback` is still required, for when it fails to load
    Image: () => (
      <>
        <Avatar src='/icons/react.svg' alt='React' fallback='R' radius='md' />
        <Avatar src='/icons/typescript.svg' alt='TypeScript' fallback='TS' radius='md' />
        <Avatar src='/icons/tailwindcss.svg' alt='Tailwind CSS' fallback='TW' radius='md' />
        <Avatar src='/icons/figma.svg' alt='Figma' fallback='F' radius='md' />
      </>
    ),
    Sizes: () => (
      <>
        <Avatar alt='Sam Wells' fallback='SW' size='sm' />
        <Avatar alt='Sam Wells' fallback='SW' size='md' />
        <Avatar alt='Sam Wells' fallback='SW' size='lg' />
      </>
    ),
    Radius: () => (
      <>
        <Avatar alt='Sam Wells' fallback='SW' radius='none' />
        <Avatar alt='Sam Wells' fallback='SW' radius='sm' />
        <Avatar alt='Sam Wells' fallback='SW' radius='md' />
        <Avatar alt='Sam Wells' fallback='SW' radius='lg' />
        <Avatar alt='Sam Wells' fallback='SW' radius='rounded' />
      </>
    ),
    // overlap the avatars, and ring each one in the page colour so the edges stay clear
    Group: () => (
      <div className='flex -space-x-2'>
        <Avatar alt='Sam Wells' fallback='SW' radius='rounded' className='ring-2 ring-surface' />
        <Avatar alt='Ada Brooks' fallback='AB' radius='rounded' className='ring-2 ring-surface' />
        <Avatar alt='Lee Chen' fallback='LC' radius='rounded' className='ring-2 ring-surface' />
        <Avatar alt='3 more people' fallback='+3' radius='rounded' className='ring-2 ring-surface' />
      </div>
    ),
    // the name is shown beside the avatar, so `aria-hidden` stops screen readers reading it twice
    WithName: () => (
      <div className='flex items-center gap-3'>
        <Avatar alt='Sam Wells' fallback='SW' size='lg' radius='rounded' aria-hidden />
        <div className='flex flex-col'>
          <span className='text-sm font-medium text-foreground-primary'>Sam Wells</span>
          <span className='text-sm text-foreground-muted'>sam@example.com</span>
        </div>
      </div>
    ),
  },
})
