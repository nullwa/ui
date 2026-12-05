import '@/styles/global.css'
import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import { RootProvider } from 'fumadocs-ui/provider/next'

const geist = Geist({
  subsets: ['latin'],
})

export const metadata: Metadata = {
  // absolute base for OG/Twitter image URLs; set NEXT_PUBLIC_SITE_URL in production
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
}

// Search-match highlight from Fumadocs. Kept out of the CSS pipeline, whose parser
// doesn't support `::highlight()` yet (see the `@source not` in styles/global.css).
const searchHighlight = '::highlight(fd-search){color:var(--color-fd-primary);text-decoration-line:underline}'

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang='en' className={geist.className} suppressHydrationWarning>
      <body className='flex flex-col min-h-screen'>
        <style>{searchHighlight}</style>
        <RootProvider>{children}</RootProvider>
      </body>
    </html>
  )
}
