import type { ComponentType, FC, ReactNode } from 'react'
import { defineStoryFactory, type Story, type StoryOptions } from '@fumadocs/story/next/client'
import { createPreview, type PreviewProps } from '@/components/preview'

const factory = defineStoryFactory()

type Examples = Record<string, () => ReactNode>

type Options<C extends ComponentType<any>, E extends Examples> = StoryOptions<C> & {
  /** `import.meta.url`, needed with `examples`: the Code tab reads each example's source from this file */
  file?: string
  /**
   * Examples rendered with `<story.WithExample.Name />`, each one a preview and a Code tab.
   * Write each as `Name: () => (<jsx />)`: the Code tab shows the JSX and the imports it uses.
   * The story file runs on the server, so examples can't call hooks.
   */
  examples?: E
}

/**
 * `@fumadocs/story`'s `defineStory`, plus examples.
 * Keep the call as `export const story = defineStory({ … })` with an object literal: the build plugin looks for exactly that.
 */
export function defineStory<C extends ComponentType<any>, E extends Examples = {}>({ file, examples, ...options }: Options<C, E>) {
  const story = factory.defineStory(options)

  if (examples && !file) throw new Error('[story] pass `file: import.meta.url` to defineStory() to use `examples`')

  const WithExample = {} as { [K in keyof E]: FC<PreviewProps> }
  for (const name of Object.keys(examples ?? {}) as (keyof E & string)[]) {
    WithExample[name] = createPreview({ file: file!, name, render: examples![name] })
  }

  return Object.assign(story, { WithExample }) as Story<C> & { WithExample: typeof WithExample }
}
