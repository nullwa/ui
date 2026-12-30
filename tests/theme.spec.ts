import { expect, type Page, test } from '@playwright/test'
import { example } from './helpers'

//#region Theme

test('theme: sets the size and the corners, and pill falls back where there is none', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto('/theme')
  const heights = await preview(page, 'Search, compact')
    .getByRole('button', { name: 'Search' })
    .evaluateAll((all) => all.map((el) => (el as HTMLElement).offsetHeight))
  expect(heights).toEqual([28, 32, 36])

  const corners = await preview(page, 'Search, sharp')
    .getByRole('button', { name: 'Search' })
    .evaluateAll((all) => all.map((el) => parseFloat(getComputedStyle(el).borderTopLeftRadius)))
  expect(corners[0]).toBe(0)
  for (let i = 1; i < corners.length; i++) expect(corners[i]).toBeGreaterThan(corners[i - 1])
  expect(errors).toEqual([])
})

test('theme: a nested one changes only what it sets, and a prop wins over both', async ({ page }) => {
  await page.goto('/theme')
  const box = example(page, 'nesting')
  const look = (name: string) => box.getByRole('button', { name }).evaluate((el) => ({ height: (el as HTMLElement).offsetHeight, round: parseFloat(getComputedStyle(el).borderTopLeftRadius) > 100 }))
  expect(await look('Outside')).toEqual({ height: 32, round: true })
  expect(await look('Inside')).toEqual({ height: 28, round: true })
  expect(await look('Its own size')).toEqual({ height: 36, round: true })
})

test('theme: joined buttons stay square inside, and take the corners outside', async ({ page }) => {
  await page.goto('/theme')
  const group = page.getByRole('group', { name: 'Text style' })
  const corners = await group.getByRole('button').evaluateAll((all) => all.map((el) => [getComputedStyle(el).borderTopLeftRadius, getComputedStyle(el).borderTopRightRadius].map(parseFloat)))
  expect(corners[0][0]).toBeGreaterThan(0)
  expect(corners[0][1]).toBe(0)
  expect(corners[1]).toEqual([0, 0])
  expect(corners[2][0]).toBe(0)
  expect(corners[2][1]).toBeGreaterThan(0)
})

test('theme: with no provider, components are normal and soft', async ({ page }) => {
  await page.goto('/base/button')
  const button = example(page, 'colour-states').getByRole('button').first()
  const look = await button.evaluate((el) => {
    const probe = Object.assign(document.createElement('i'), { className: 'rounded-sm' })
    el.after(probe)
    const soft = getComputedStyle(probe).borderTopLeftRadius
    probe.remove()
    return { height: (el as HTMLElement).offsetHeight, soft: soft !== '0px' && getComputedStyle(el).borderTopLeftRadius === soft }
  })
  expect(look).toEqual({ height: 32, soft: true })
})

test('theme: a wrapped button in a group takes the corners of its place', async ({ page }) => {
  await page.goto('/theme')
  // what a popover or a tooltip around a button does: a span between it and the group
  const corners = await page.getByRole('group', { name: 'Text style' }).evaluate((group) =>
    [...group.children].map((button) => {
      const wrapper = document.createElement('span')
      button.replaceWith(wrapper)
      wrapper.append(button)
      const { borderTopLeftRadius, borderTopRightRadius } = getComputedStyle(button)
      return [borderTopLeftRadius, borderTopRightRadius].map((r) => parseFloat(r) > 0)
    })
  )
  expect(corners).toEqual([
    [true, false],
    [false, false],
    [false, true],
  ])
})

//#endregion

//#region Helpers

/**
 * Finds an example by a field in it.
 * A table stands between these examples and their heading, so the heading can't lead to them.
 *
 * @param page The theme's page.
 * @param field The name of a field in the example.
 * @returns The example's preview.
 */
const preview = (page: Page, field: string) => page.getByRole('tabpanel').filter({ has: page.getByRole('textbox', { name: field }) })

//#endregion
