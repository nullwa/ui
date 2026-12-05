import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared'
import { appName, gitConfig } from './shared'

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      // JSX supported
      // own size so it stays 16px (`text-lg` in the shifted scale) in both the sidebar and the mobile header
      title: <span className='text-xl font-semibold'>{appName}</span>,
    },
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
  }
}
