import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import type { FC, ReactNode } from 'react'
import { ServerCodeBlock } from 'fumadocs-ui/components/codeblock.rsc'
import { Tab, Tabs } from 'fumadocs-ui/components/tabs'
import { tm } from '@/core/utils/tw-merge'

export type PreviewProps = {
  /** layout of the preview area */
  align?: 'center' | 'start'
  className?: string
}

type Options = {
  /** `import.meta.url` of the story file */
  file: string
  /** the key of the example in `examples` */
  name: string
  render: () => ReactNode
}

/**
 * Build `story.WithExample.<name>`: a live preview and, in a second tab, its code.
 * The code is cut from the story file itself, so the preview and the code can't drift apart.
 */
export function createPreview({ file, name, render }: Options): FC<PreviewProps> {
  async function Preview({ align = 'center', className }: PreviewProps) {
    const source = await readFile(fileURLToPath(file), 'utf8')

    return (
      <Tabs items={['Preview', 'Code']}>
        <Tab value='Preview'>
          <div className={tm('not-prose flex min-h-20 flex-wrap items-center gap-3 p-6', align === 'center' ? 'justify-center' : 'justify-start', className)}>{render()}</div>
        </Tab>
        <Tab value='Code'>
          <ServerCodeBlock code={extractExample(source, name)} lang='tsx' />
        </Tab>
      </Tabs>
    )
  }
  Preview.displayName = `WithExample.${name}`
  return Preview as FC<PreviewProps>
}

/**
 * Cut the example `name: () => …` out of the story file: the comment lines right above it,
 * then its JSX, dedented, with only the imports that JSX uses.
 * Relies on the formatter: a multi-line example ends at the first line back at the key's indent.
 */
function extractExample(source: string, name: string) {
  const lines = source.split(/\r?\n/)
  const start = lines.findIndex((line) => new RegExp(`^\\s*${name}:\\s*\\(\\)\\s*=>`).test(line))
  if (start === -1) throw new Error(`[story] no example \`${name}: () => …\` found in the story file`)
  const indent = /^\s*/.exec(lines[start])![0]

  // comment lines right above the key
  let first = start
  while (first > 0 && lines[first - 1].trim().startsWith('//')) first--
  const comments = lines.slice(first, start).map((line) => line.trim())

  // the expression after `=>`: one line, or up to the closing line at the key's indent
  const head = lines[start].slice(lines[start].indexOf('=>') + 2).trim()
  let jsx: string
  if (head === '(') {
    const end = lines.findIndex((line, i) => i > start && line.startsWith(indent) && /^[)\]}]/.test(line.slice(indent.length)))
    jsx = dedent(lines.slice(start + 1, end))
  } else {
    jsx = head.replace(/,$/, '')
  }

  const imports: string[] = []
  for (const [, names, from] of source.matchAll(/^import \{([^}]+)\} from '([^']+)'/gm)) {
    if (from === '@/lib/story') continue
    const used = names
      .split(',')
      .map((n) => n.trim())
      .filter((n) => n && !n.startsWith('type ') && new RegExp(`\\b${n}\\b`).test(jsx))
    if (used.length > 0) imports.push(`import { ${used.join(', ')} } from '${from}'`)
  }

  return [imports.join('\n'), [...comments, jsx].join('\n')].filter(Boolean).join('\n\n')
}

function dedent(lines: string[]) {
  const width = Math.min(...lines.filter((l) => l.trim()).map((l) => /^\s*/.exec(l)![0].length))
  return lines.map((l) => l.slice(width)).join('\n')
}
