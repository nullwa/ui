import { source } from '@/lib/source';
import { notFound } from 'next/navigation';
import { generateOGImage } from 'fumadocs-ui/og';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { appName, getPageImageUrl } from '@/lib/shared';

// the brand mark, inlined so the image renders without fetching from a running server
const logo = `data:image/png;base64,${readFileSync(join(process.cwd(), 'public/brand/byrsa-logo-brand.png')).toString('base64')}`;

export const revalidate = false;

export async function GET(_req: Request, { params }: RouteContext<'/og/docs/[...slug]'>) {
  const { slug } = await params;
  const page = source.getPage(slug.slice(0, -1));
  if (!page) notFound();

  return generateOGImage({
    title: page.data.title,
    description: page.data.description,
    site: appName,
    icon: <img src={logo} width={40} height={36} alt='' />,
    // --color-brand, as hex (the image renderer doesn't read oklch)
    primaryColor: '#0272d5',
    primaryTextColor: '#ffffff',
  });
}

export function generateStaticParams() {
  return source.getPages().map((page) => ({
    lang: page.locale,
    slug: getPageImageUrl(page).segments,
  }));
}
