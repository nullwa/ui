import { type Locator, type Page, expect, test } from '@playwright/test'
import { example, openDocs } from './helpers'

//#region Right-to-left

test('rtl: the knob of a switch stays in its track, on and off', async ({ page }) => {
  await openRtl(page, 'switch')
  const knobs = example(page, 'corner-radius').locator('[role=switch]')
  await expect(knobs.first()).toBeVisible()
  for (const on of [true, false]) {
    await expect(async () => {
      if ((await knobs.first().isChecked()) !== on) await knobs.first().press('Space')
      expect(await knobs.first().isChecked()).toBe(on)
      // on is the left end, off is the right one
      const { left, right } = await knobGaps(knobs.first())
      expect(left).toBeGreaterThanOrEqual(0)
      expect(right).toBeGreaterThanOrEqual(0)
      expect(left < right).toBe(on)
    }).toPass()
  }
})

test('rtl: the arrow keys follow the tabs, and the line stays under the chosen one', async ({ page }) => {
  const box = await openStory(page)
  const tabs = box.getByRole('tab')
  await expect(async () => {
    await tabs.nth(0).focus()
    await page.keyboard.press('ArrowLeft')
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true', { timeout: 500 })
  }).toPass()
  await page.keyboard.press('ArrowRight')
  await expect(tabs.nth(0)).toBeFocused()
  await expect(async () => {
    const [line, tab] = [await edges(box.getByRole('tablist').locator('[data-ready]')), await edges(tabs.nth(0))]
    expect(Math.abs(line.left - tab.left)).toBeLessThan(1.5)
    expect(Math.abs(line.right - tab.right)).toBeLessThan(1.5)
  }).toPass()
})

test('rtl: a row of tabs too long for its place scrolls to the chosen one', async ({ page }) => {
  const box = await openStory(page)
  const tabs = box.getByRole('tab')
  await box.locator('[data-slot=tabs]').evaluate((el) => (el.style.width = '110px'))
  const inView = async (i: number) => {
    const [row, tab] = [await edges(box.getByRole('tablist').locator('xpath=..')), await edges(tabs.nth(i))]
    return tab.left >= row.left - 1 && tab.right <= row.right + 1
  }
  await expect(async () => {
    await tabs.nth(0).focus()
    await page.keyboard.press('End')
    await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true', { timeout: 500 })
    expect(await inView(2)).toBe(true)
  }).toPass()
  await page.keyboard.press('Home')
  await expect.poll(() => inView(0)).toBe(true)
})

test('rtl: a slider starts at the right, for the pointer and the arrow keys', async ({ page }) => {
  const box = await openStory(page)
  const handle = box.getByRole('slider')
  await expect(async () => {
    await handle.focus()
    const before = Number(await handle.getAttribute('aria-valuenow'))
    await page.keyboard.press('ArrowLeft')
    await expect(handle).toHaveAttribute('aria-valuenow', String(before + 1), { timeout: 500 })
  }).toPass()
  const track = handle.locator('xpath=..')
  const { left, right } = await edges(track)
  await track.click({ position: { x: (right - left) * 0.9, y: 5 } })
  expect(Number(await handle.getAttribute('aria-valuenow'))).toBeLessThan(15)
  // the filled part runs from the right end to the handle
  await expect.poll(async () => Math.abs((await edges(track.locator('div > div').first())).right - right)).toBeLessThan(1)
  await track.click({ position: { x: (right - left) * 0.1, y: 5 } })
  expect(Number(await handle.getAttribute('aria-valuenow'))).toBeGreaterThan(85)
})

test('rtl: panels line up with the right edge of what opens them', async ({ page }) => {
  const box = await openStory(page)
  const button = box.getByRole('button', { name: 'شروط الإلغاء' })
  const panel = page.locator('[popover]:popover-open')
  await expect(async () => {
    await button.click()
    await expect(panel).toHaveCount(1, { timeout: 500 })
  }).toPass()
  await expect.poll(async () => Math.abs((await edges(panel)).right - (await edges(button)).right)).toBeLessThan(2)
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)

  await box.locator('[data-slot=date-picker] button, button[aria-haspopup=dialog]').first().click()
  await expect(panel).toHaveCount(1)
  const field = box.locator('input[type=text]').first().locator('xpath=..')
  await expect.poll(async () => Math.abs((await edges(panel)).right - (await edges(field)).right)).toBeLessThan(3)
})

test('rtl: the arrows between breadcrumb levels point to the left', async ({ page }) => {
  const box = await openStory(page)
  const arrow = box.getByRole('navigation').locator('li[role=presentation] svg').first()
  expect(await arrow.evaluate((el) => getComputedStyle(el).scale)).toMatch(/^-1/)
})

//#endregion

//#region Arabic numbers

test('arabic: Arabic digits are read by the date picker and the code input', async ({ page }) => {
  await openDocs(page, 'date-picker')
  const date = page.getByRole('textbox', { name: 'Check-in' }).first()
  await expect(async () => {
    await date.fill('١٢/٣١/٢٠٢٦')
    await date.press('Enter')
    await expect(date).toHaveValue('12/31/2026', { timeout: 500 })
  }).toPass()

  await openDocs(page, 'code-input')
  const code = example(page, 'basic').getByRole('textbox')
  await expect(async () => {
    await code.fill('')
    await code.focus()
    // the last three are Persian
    await page.keyboard.insertText('١٢٣۴۵۶')
    await expect(code).toHaveValue('123456', { timeout: 500 })
  }).toPass()
})

test('arabic: a date keeps the order it is typed in', async ({ page }) => {
  const box = await openStory(page)
  const date = box.locator('input[type=text]').first()
  await expect(date).toHaveValue('18/12/2026')
  await expect(async () => {
    await date.fill('٢٠/١٢/٢٠٢٦')
    await date.press('Enter')
    await expect(date).toHaveValue('20/12/2026', { timeout: 500 })
  }).toPass()
})

test('arabic: the theme’s locale reaches the numbers, and the page has no mismatch', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(String(e)))
  const box = await openStory(page)
  await expect(box.locator('[data-slot=rating-value]')).toHaveText('٤')
  await expect(box.locator('[data-slot=slider]')).toContainText('٤٠')
  await page.waitForLoadState('networkidle')
  expect(errors).toEqual([])
})

//#endregion

//#region Helpers

/**
 * Opens a component's page with its text running from right to left.
 *
 * @param page The page.
 * @param name The component's name in the address.
 */
async function openRtl(page: Page, name: string) {
  await openDocs(page, name)
  await page.evaluate(() => (document.documentElement.dir = 'rtl'))
}

/**
 * Opens the Arabic example of the theme's page.
 *
 * @param page The page.
 * @returns The example's preview.
 */
async function openStory(page: Page) {
  await page.goto('/theme')
  const box = page.locator('div[dir=rtl][lang=ar]')
  await box.scrollIntoViewIfNeeded()
  await expect(box).toBeVisible()
  return box
}

/**
 * Finds where an element starts and ends across the window.
 *
 * @param el The element.
 * @returns Its left and right edges, in px.
 */
const edges = (el: Locator) =>
  el.evaluate((node) => {
    const { left, right } = node.getBoundingClientRect()
    return { left, right }
  })

/**
 * Measures the room beside the knob of a switch.
 *
 * @param input The switch.
 * @returns The px between the knob and each end of its track; below 0 when it sticks out.
 */
const knobGaps = (input: Locator) =>
  input.evaluate((el) => {
    const track = el.parentElement!.getBoundingClientRect()
    const knob = el.parentElement!.querySelector('span.aspect-square')!.getBoundingClientRect()
    return { left: knob.left - track.left, right: track.right - knob.right }
  })

//#endregion
