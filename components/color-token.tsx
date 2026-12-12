'use client'

import { useEffect, useRef, useState } from 'react'
import { Moon, Sun } from 'lucide-react'

type ColorToken = {
  label: string
  className: string
  on?: string
  kind?: 'text'
  /** Backdrop for a text token, when the page background would hide it. */
  bg?: string
}

const colorTokens: Record<string, ColorToken[]> = {
  primitive: [
    { label: 'White', className: 'bg-white', on: 'text-black!' },
    { label: 'Black', className: 'bg-black', on: 'text-white!' },
    { label: 'Snow', className: 'bg-snow', on: 'text-eclipse!' },
    { label: 'Eclipse', className: 'bg-eclipse', on: 'text-snow!' },
  ],
  neutral: [
    { label: 'Default', className: 'bg-default' },
    { label: 'Hover', className: 'bg-default-hover' },
    { label: 'Foreground', className: 'bg-default-foreground', on: 'text-default!' },
  ],
  background: [
    { label: 'Main', className: 'bg-background-main' },
    { label: 'Primary', className: 'bg-background-primary' },
    { label: 'Secondary', className: 'bg-background-secondary' },
    { label: 'Tertiary', className: 'bg-background-tertiary' },
    { label: 'Inverse', className: 'bg-background-inverse', on: 'text-background-main!' },
  ],
  foreground: [
    { label: 'Primary', className: 'text-foreground-primary', kind: 'text' },
    { label: 'Muted', className: 'text-foreground-muted', kind: 'text' },
    { label: 'Segment', className: 'text-foreground-segment', kind: 'text', bg: 'bg-background-inverse' },
  ],
  brand: [
    { label: 'Brand', className: 'bg-brand', on: 'text-brand-foreground!' },
    { label: 'Hover', className: 'bg-brand-hover', on: 'text-brand-foreground!' },
    { label: 'Foreground', className: 'bg-brand-foreground', on: 'text-brand!' },
    { label: 'Alt', className: 'bg-brand-alt', on: 'text-brand-alt-foreground!' },
    { label: 'Alt hover', className: 'bg-brand-alt-hover', on: 'text-brand-alt-foreground!' },
    { label: 'Alt foreground', className: 'bg-brand-alt-foreground', on: 'text-brand-alt!' },
  ],
  success: [
    { label: 'Success', className: 'bg-success', on: 'text-success-foreground!' },
    { label: 'Hover', className: 'bg-success-hover', on: 'text-success-foreground!' },
    { label: 'Foreground', className: 'bg-success-foreground', on: 'text-success!' },
    { label: 'Alt', className: 'bg-success-alt', on: 'text-success-alt-foreground!' },
    { label: 'Alt hover', className: 'bg-success-alt-hover', on: 'text-success-alt-foreground!' },
    { label: 'Alt foreground', className: 'bg-success-alt-foreground', on: 'text-success-alt!' },
  ],
  warning: [
    { label: 'Warning', className: 'bg-warning', on: 'text-warning-foreground!' },
    { label: 'Hover', className: 'bg-warning-hover', on: 'text-warning-foreground!' },
    { label: 'Foreground', className: 'bg-warning-foreground', on: 'text-warning!' },
    { label: 'Alt', className: 'bg-warning-alt', on: 'text-warning-alt-foreground!' },
    { label: 'Alt hover', className: 'bg-warning-alt-hover', on: 'text-warning-alt-foreground!' },
    { label: 'Alt foreground', className: 'bg-warning-alt-foreground', on: 'text-warning-alt!' },
  ],
  danger: [
    { label: 'Error', className: 'bg-error', on: 'text-error-foreground!' },
    { label: 'Hover', className: 'bg-error-hover', on: 'text-error-foreground!' },
    { label: 'Foreground', className: 'bg-error-foreground', on: 'text-error!' },
    { label: 'Alt', className: 'bg-error-alt', on: 'text-error-alt-foreground!' },
    { label: 'Alt hover', className: 'bg-error-alt-hover', on: 'text-error-alt-foreground!' },
    { label: 'Alt foreground', className: 'bg-error-alt-foreground', on: 'text-error-alt!' },
  ],
  info: [
    { label: 'Info', className: 'bg-info', on: 'text-info-foreground!' },
    { label: 'Hover', className: 'bg-info-hover', on: 'text-info-foreground!' },
    { label: 'Foreground', className: 'bg-info-foreground', on: 'text-info!' },
    { label: 'Alt', className: 'bg-info-alt', on: 'text-info-alt-foreground!' },
    { label: 'Alt hover', className: 'bg-info-alt-hover', on: 'text-info-alt-foreground!' },
    { label: 'Alt foreground', className: 'bg-info-alt-foreground', on: 'text-info-alt!' },
  ],
  field: [
    { label: 'Background', className: 'bg-field-background', on: 'text-field-foreground!' },
    { label: 'Hover', className: 'bg-field-hover', on: 'text-field-foreground!' },
    { label: 'Focus', className: 'bg-field-focus', on: 'text-field-foreground!' },
    { label: 'Placeholder', className: 'bg-field-placeholder', on: 'text-field-background!' },
    { label: 'Foreground', className: 'bg-field-foreground', on: 'text-field-background!' },
  ],
  surface: [
    { label: 'Surface', className: 'bg-surface' },
    { label: 'Secondary', className: 'bg-surface-secondary' },
    { label: 'Tertiary', className: 'bg-surface-tertiary' },
  ],
  separator: [
    { label: 'Separator', className: 'bg-separator' },
    { label: 'Secondary', className: 'bg-separator-secondary' },
    { label: 'Tertiary', className: 'bg-separator-tertiary' },
  ],
  other: [
    { label: 'Border', className: 'bg-border' },
    { label: 'Backdrop', className: 'bg-backdrop', on: 'text-snow!' },
    { label: 'Overlay', className: 'bg-overlay' },
    { label: 'Segment', className: 'bg-segment' },
  ],
}

// theme.css switches tokens on `.light` / `.dark`, so each panel forces its own mode
// regardless of the page's current theme.
const MODES = {
  light: { className: 'light', label: 'Light', Icon: Sun },
  dark: { className: 'dark', label: 'Dark', Icon: Moon },
} as const

// Checkerboard behind swatches, so translucent tokens (e.g. `*-alt-hover`, `backdrop`) read as translucent.
const CHECKER = {
  backgroundImage: 'repeating-conic-gradient(rgb(128 128 128 / 0.18) 0% 25%, transparent 0% 50%)',
  backgroundSize: '12px 12px',
}

export function ColorTokens({ group, single = false }: { group: keyof typeof colorTokens; single?: boolean }) {
  const tokens = colorTokens[group]
  const modes = single ? (['light'] as const) : (['light', 'dark'] as const)

  return (
    <div className='not-prose my-6 grid gap-4'>
      {modes.map((mode) => {
        const { className, label, Icon } = MODES[mode]

        return (
          <section key={mode} className={`${className} rounded-xl border border-border bg-background-main p-4`}>
            {!single && (
              <div className='mb-4 inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-sm font-medium text-foreground-primary!'>
                <Icon className='size-3.5' />
                {label}
              </div>
            )}

            <div className='grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-3'>
              {tokens.map((token) => (
                <TokenCard key={token.className} token={token} />
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}

const TokenCard = ({ token }: { token: ColorToken }) => {
  const isText = token.kind === 'text'
  const [ref, value] = useResolvedColor<HTMLDivElement & HTMLSpanElement>(isText ? 'color' : 'backgroundColor')

  return (
    <div className='overflow-hidden rounded-lg border border-border bg-surface'>
      {isText ?
        <div className={`${token.bg ?? 'bg-background-main'} flex h-20 items-center px-3`}>
          <span ref={ref} className={`${token.className} text-2xl font-semibold tracking-tight`}>
            Aa
          </span>
        </div>
      : <div style={CHECKER}>
          <div ref={ref} className={`${token.className} ${token.on ?? 'text-foreground-primary!'} flex h-20 items-end px-3 py-2 text-base`}>
            {token.label}
          </div>
        </div>
      }
      <div className='space-y-0.5 px-3 py-2'>
        {isText && <div className='text-base text-foreground-primary!'>{token.label}</div>}
        <div className='font-mono text-sm text-foreground-primary!'>{token.className}</div>
        <div title={value?.raw} className='font-mono text-sm text-foreground-muted! tabular-nums'>
          {value?.hex ?? ' '}
        </div>
      </div>
    </div>
  )
}

// resolved values

/** Reads the color the browser actually applied (after var() and theme resolution) and formats it as hex. */
const useResolvedColor = <T extends HTMLElement>(property: 'color' | 'backgroundColor') => {
  const ref = useRef<T>(null)
  const [value, setValue] = useState<{ hex: string; raw: string }>()

  useEffect(() => {
    if (!ref.current) return
    const raw = getComputedStyle(ref.current)[property]
    setValue({ raw, hex: toHex(raw) })
  }, [property])

  return [ref, value] as const
}

let canvasCtx: CanvasRenderingContext2D | null = null

/** Converts any CSS color (oklch, color-mix, …) to #rrggbb, or #rrggbb · 20% when translucent. */
const toHex = (cssColor: string) => {
  canvasCtx ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })
  if (!canvasCtx) return cssColor

  canvasCtx.clearRect(0, 0, 1, 1)
  canvasCtx.fillStyle = cssColor
  canvasCtx.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = canvasCtx.getImageData(0, 0, 1, 1).data

  const hex = '#' + [r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('')
  return a === 255 ? hex : `${hex} · ${Math.round((a / 255) * 100)}%`
}
