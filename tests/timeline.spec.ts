import { expect, test } from '@playwright/test'
import { example, openDocs } from './helpers'

//#region Structure

test('timeline: a list of events, with dates machines can read', async ({ page }) => {
  await openDocs(page, 'timeline')
  const items = example(page, 'basic').getByRole('list').getByRole('listitem')
  await expect(items).toHaveCount(3)
  await expect(items.first().locator('time')).toHaveAttribute('datetime', '2026-12-30T14:05')
  // the last event ends the line
  await expect(items.first().locator('[data-slot=timeline-line]')).toBeVisible()
  await expect(items.last().locator('[data-slot=timeline-line]')).toBeHidden()
  // a time with no date is plain text
  await expect(example(page, 'times-on-the-side').locator('time')).toHaveCount(2)
})

test('timeline: the current and upcoming events are told apart without the colours', async ({ page }) => {
  await openDocs(page, 'timeline')
  const items = example(page, 'status').getByRole('listitem')
  await expect(items.nth(1)).toHaveAttribute('aria-current', 'step')
  await expect(items.nth(2)).toContainText('On its way, upcoming')
  const lines = items.locator('[data-slot=timeline-line]')
  await expect(lines.nth(0)).toHaveCSS('border-inline-start-style', 'solid')
  await expect(lines.nth(1)).toHaveCSS('border-inline-start-style', 'dashed')
})

//#endregion

//#region Layout

test('timeline: markers share one axis, level with their titles', async ({ page }) => {
  await openDocs(page, 'timeline')
  for (const id of ['basic', 'status', 'times-on-the-side']) {
    const off = await example(page, id)
      .getByRole('listitem')
      .evaluateAll((items) => {
        const middle = (el: Element) => {
          const { x, y, width, height } = el.getBoundingClientRect()
          return { x: x + width / 2, y: y + height / 2 }
        }
        const axis = middle(items[0].querySelector('[data-slot=timeline-marker]')!).x
        return items.flatMap((item) => {
          const marker = middle(item.querySelector('[data-slot=timeline-marker]')!)
          const range = document.createRange()
          range.selectNodeContents(item.querySelector('[data-slot=timeline-content] > p')!.firstChild!)
          const text = range.getBoundingClientRect()
          return [Math.abs(marker.x - axis), Math.abs(marker.y - (text.y + text.height / 2))]
        })
      })
    for (const px of off) expect(px, id).toBeLessThanOrEqual(1)
  }
})

//#endregion
