import Link from 'next/link'
import type { CSSProperties, ReactNode } from 'react'
import { ArrowRight, ArrowUpRight, CircleUser, LoaderCircle, MousePointerClick, Tag, type LucideIcon } from 'lucide-react'
import { tm } from '@/core/utils/tw-merge'

/**
 * The docs home (docs/index.mdx), set as a landing page.
 * Real brand logos come from /public/icons (CC0 marks, see icons-credits.json).
 */

export function Landing() {
  return (
    <div className='not-prose -mt-4'>
      <Hero />
      <Features />
      <p className='mt-10 mb-2 text-center text-sm text-foreground-muted'>Product names and logos are trademarks of their owners.</p>
    </div>
  )
}

// #region hero
const Hero = () => (
  <section className='relative isolate overflow-hidden border-b border-border px-4 pt-10 pb-16 sm:pt-16 sm:pb-20'>
    <HeroGround />
    <h1 className='text-center text-[2.125rem] leading-[1.04] whitespace-nowrap font-semibold tracking-[-0.045em] text-foreground-primary sm:text-6xl lg:text-7xl'>
      <span className='landing-enter flex items-center justify-center gap-[0.2em]' style={delay(80)}>
        Never start
        <img src='/icons/react.svg' alt='' width={40} height={36} className='sticker landing-pop inline-block h-[0.82em] w-auto -rotate-6' style={delay(420)} />
        from
      </span>
      <span className='landing-enter flex items-center justify-center gap-[0.2em] text-foreground-muted' style={delay(160)}>
        scratch
        <Phone />
        again.
      </span>
    </h1>

    <p className='landing-enter mx-auto mt-7 max-w-xl text-center text-lg leading-relaxed text-foreground-muted' style={delay(240)}>
      A React component library with semantic colour tokens, a 14px type scale and light and dark themes from one file.
    </p>

    <div className='landing-enter mt-9 flex flex-wrap justify-center gap-2.5' style={delay(320)}>
      <Action href='/base/button' primary>
        Browse the components
      </Action>
      <Action href='/colors'>Read the foundations</Action>
    </div>

    <div className='landing-enter mt-14 flex flex-col items-center gap-4' style={delay(400)}>
      <span className='text-sm text-foreground-muted'>Built with</span>
      <ul className='flex flex-wrap items-center justify-center gap-x-8 gap-y-3'>
        {STACK.map((tool) => (
          <li key={tool.name} className='flex items-center gap-2 text-base font-medium text-foreground-primary'>
            <img src={tool.src} alt='' width={20} height={20} className='h-5 w-auto' />
            {tool.name}
          </li>
        ))}
      </ul>
    </div>
  </section>
)

const STACK = [
  { name: 'React', src: '/icons/react.svg' },
  { name: 'Tailwind CSS', src: '/icons/tailwindcss.svg' },
  { name: 'TypeScript', src: '/icons/typescript.svg' },
  { name: 'Figma', src: '/icons/figma.svg' },
]

/** a soft brand glow over a fine grid that fades out toward the edges */
const HeroGround = () => (
  <div aria-hidden className='pointer-events-none absolute inset-0 -z-10'>
    <div
      className='absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]'
      style={{
        backgroundImage: 'linear-gradient(var(--color-separator) 1px, transparent 1px), linear-gradient(90deg, var(--color-separator) 1px, transparent 1px)',
        backgroundSize: '44px 44px',
        backgroundPosition: 'center top',
      }}
    />
    <div className='absolute -top-40 left-1/2 h-[28rem] w-[56rem] max-w-[140%] -translate-x-1/2 rounded-full opacity-25 blur-3xl' style={{ background: 'radial-gradient(closest-side, var(--color-brand), transparent)' }} />
  </div>
)

/** a phone in the brand colours, drawn as a sticker like the React mark beside it */
const Phone = () => (
  <svg viewBox='0 0 32 52' aria-hidden='true' className='sticker landing-pop inline-block h-[0.8em] w-auto rotate-[8deg]' style={delay(500)}>
    <defs>
      <linearGradient id='landing-phone' x1='0' y1='0' x2='1' y2='1'>
        <stop offset='0' style={{ stopColor: 'var(--color-brand-hover)' }} />
        <stop offset='1' style={{ stopColor: 'var(--color-brand)' }} />
      </linearGradient>
    </defs>
    <rect x='1' y='1' width='30' height='50' rx='10' fill='#fff' />
    <rect x='4.5' y='4.5' width='23' height='43' rx='7' fill='url(#landing-phone)' />
    <path d='M8 10c3-2.2 8.5-2.8 13.5-1.8' fill='none' stroke='#fff' strokeOpacity='.4' strokeWidth='1.6' strokeLinecap='round' />
    <rect x='11' y='40.5' width='10' height='2.4' rx='1.2' fill='#fff' />
  </svg>
)

const Action = ({ href, primary, children }: { href: string; primary?: boolean; children: ReactNode }) => (
  <Link
    href={href}
    className={tm(
      'group inline-flex h-10 items-center gap-2 rounded-full px-5 text-base font-medium no-underline transition-[background-color,box-shadow,transform] duration-150 active:scale-[0.97]',
      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground-primary',
      primary ? 'bg-background-inverse text-background-main shadow-skeuomorphic hover:opacity-90' : 'border border-border bg-surface text-foreground-primary hover:bg-surface-secondary'
    )}>
    {children}
    {primary && <ArrowRight className='size-4 transition-transform duration-150 group-hover:translate-x-0.5' />}
  </Link>
)

const delay = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` })
// #endregion

// #region features
const Features = () => (
  <section className='pt-14'>
    <div className='mx-auto max-w-2xl text-center'>
      <h2 className='text-3xl font-semibold tracking-tight text-foreground-primary sm:text-4xl'>One theme file behind every component</h2>
      <p className='mt-4 text-lg leading-relaxed text-foreground-muted'>Colours, type and radius live in tokens. Components read them, so a change in the theme reaches the whole interface.</p>
    </div>

    <div className='mt-12 grid gap-3 md:grid-cols-6'>
      <Tile className='md:col-span-4' href='/colors' title='Semantic colours' body='Each fill comes with its own foreground, hover and tint, named by intent, not by hue.'>
        <TokenPairs />
      </Tile>
      <Tile className='md:col-span-2' href='/colors' title='Readable in both themes' body='Every text and background pair clears WCAG AA.'>
        <Contrast />
      </Tile>
      <Tile className='md:col-span-2' href='/colors' title='Light and dark' body='The same classes switch with a single .dark class.'>
        <Modes />
      </Tile>
      <Tile className='md:col-span-2' href='/typography' title='A tighter type scale' body="Tailwind's names, each 2px smaller. Body text is 14px.">
        <TypeLadder />
      </Tile>
      <Tile className='md:col-span-2' href='/base/button' title='Variants as props' body='State, variant, size and radius are set with props, not classes.'>
        <Code>
          <Tok c='text-foreground-muted'>{'<'}</Tok>
          <Tok c='text-brand-alt-foreground'>Button</Tok>
          {'\n  '}
          <Tok c='text-info-alt-foreground'>state</Tok>=<Tok c='text-success-alt-foreground'>&apos;brand&apos;</Tok>
          {'\n  '}
          <Tok c='text-info-alt-foreground'>variant</Tok>=<Tok c='text-success-alt-foreground'>&apos;outline&apos;</Tok>
          {'\n'}
          <Tok c='text-foreground-muted'>{'/>'}</Tok>
        </Code>
      </Tile>
    </div>
  </section>
)

const Tile = ({ href, title, body, className, children }: { href: string; title: string; body: string; className?: string; children: ReactNode }) => (
  <Link
    href={href}
    className={tm(
      'group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface no-underline transition-[transform,border-color,box-shadow] duration-200',
      'hover:border-separator-tertiary hover:shadow-lg motion-safe:hover:-translate-y-0.5',
      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground-primary',
      className
    )}>
    <div aria-hidden className='flex min-h-44 flex-1 items-center justify-center overflow-hidden bg-background-main p-6'>
      <div className='flex w-full justify-center transition-transform duration-300 ease-out motion-safe:group-hover:scale-[1.03]'>{children}</div>
    </div>
    <div className='border-t border-border px-6 py-5'>
      <h3 className='flex items-center gap-1.5 text-lg font-semibold tracking-tight text-foreground-primary'>
        {title}
        <ArrowUpRight className='size-4 -translate-x-1 text-foreground-muted opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-x-0 group-hover:opacity-100' />
      </h3>
      <p className='mt-1 text-base text-foreground-muted'>{body}</p>
    </div>
  </Link>
)

const PAIRS = ['brand', 'success', 'warning', 'error', 'info'] as const
const PAIR_CLASS: Record<(typeof PAIRS)[number], { solid: string; alt: string }> = {
  brand: { solid: 'bg-brand text-brand-foreground', alt: 'bg-brand-alt text-brand-alt-foreground' },
  success: { solid: 'bg-success text-success-foreground', alt: 'bg-success-alt text-success-alt-foreground' },
  warning: { solid: 'bg-warning text-warning-foreground', alt: 'bg-warning-alt text-warning-alt-foreground' },
  error: { solid: 'bg-error text-error-foreground', alt: 'bg-error-alt text-error-alt-foreground' },
  info: { solid: 'bg-info text-info-foreground', alt: 'bg-info-alt text-info-alt-foreground' },
}

const TokenPairs = () => (
  <div className='grid w-full max-w-lg grid-cols-5 gap-2'>
    {PAIRS.map((name) => (
      <div key={name} className='flex flex-col gap-2'>
        <div className={tm('grid h-16 place-items-end rounded-lg p-2 text-sm font-medium', PAIR_CLASS[name].solid)}>Aa</div>
        <div className={tm('grid h-10 place-items-end rounded-lg p-2 text-sm font-medium', PAIR_CLASS[name].alt)}>Aa</div>
        <span className='truncate font-mono text-sm text-foreground-muted'>{name}</span>
      </div>
    ))}
  </div>
)

const Contrast = () => (
  <div className='flex flex-col items-center gap-2'>
    <span className='text-5xl font-semibold tracking-tight text-foreground-primary tabular-nums'>4.5:1</span>
    <span className='rounded-full bg-success-alt px-2.5 py-0.5 text-sm font-medium text-success-alt-foreground'>WCAG AA</span>
  </div>
)

const Modes = () => (
  <div className='grid h-28 w-full max-w-56 grid-cols-2 overflow-hidden rounded-xl border border-border'>
    {(['light', 'dark'] as const).map((mode) => (
      <div key={mode} className={tm(mode, 'flex flex-col justify-between bg-background-main p-3')}>
        <span className='h-1.5 w-10 rounded-full bg-foreground-primary' />
        <span className='h-1.5 w-14 rounded-full bg-foreground-muted/60' />
        <span className='h-5 w-12 rounded-md bg-brand' />
      </div>
    ))}
  </div>
)

const TypeLadder = () => (
  <div className='flex items-baseline gap-3 font-semibold tracking-tight text-foreground-primary'>
    {['text-4xl', 'text-2xl', 'text-lg', 'text-base'].map((size) => (
      <span key={size} className={size}>
        Aa
      </span>
    ))}
  </div>
)

const Code = ({ children }: { children: ReactNode }) => <pre className='w-full max-w-56 rounded-xl border border-border bg-surface p-4 font-mono text-sm leading-relaxed whitespace-pre text-foreground-primary'>{children}</pre>
const Tok = ({ c, children }: { c: string; children: ReactNode }) => <span className={c}>{children}</span>
// #endregion
