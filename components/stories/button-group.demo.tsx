'use client'

import type { ComponentProps } from 'react'
import { AlignCenter, AlignLeft, AlignRight } from 'lucide-react'
import { Button } from '@/core/ui/button'
import { ButtonGroup } from '@/core/ui/button-group'

type DemoProps = Omit<ComponentProps<typeof ButtonGroup>, 'children'> & { iconOnly?: boolean }

/** a ButtonGroup filled with three buttons, so the story controls can drive the group's props */
export const ButtonGroupDemo = ({ iconOnly, ...props }: DemoProps) =>
  iconOnly ? (
    <ButtonGroup aria-label='Text alignment' {...props}>
      <Button prefix={<AlignLeft />} aria-label='Align left' />
      <Button prefix={<AlignCenter />} aria-label='Align centre' />
      <Button prefix={<AlignRight />} aria-label='Align right' />
    </ButtonGroup>
  ) : (
    <ButtonGroup aria-label='Time range' {...props}>
      <Button label='Day' />
      <Button label='Week' />
      <Button label='Month' />
    </ButtonGroup>
  )
