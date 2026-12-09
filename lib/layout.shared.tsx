import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared'
import { appName, gitConfig } from './shared'

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      // JSX supported
      // own size so it stays 16px (`text-lg` in the shifted scale) in both the sidebar and the mobile header
      title: (
        <span className='flex items-center gap-2 text-xl font-semibold'>
          {/* the mono mark as a mask, painted with the text colour, so it follows light and dark mode */}
          <span aria-hidden='true' className='h-[0.9em] w-[1em] shrink-0 bg-current [mask:url(/brand/byrsa-logo-mono.png)_center/contain_no-repeat]' />
          {appName}
        </span>
      ),
    },
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
  }
}
