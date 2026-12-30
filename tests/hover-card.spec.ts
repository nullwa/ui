import { expect, type Locator, type Page, test } from '@playwright/test'
import { example, openDocs } from './helpers'

//#region Pointer

test('hover card: rests open under the pointer, and closes once it leaves', async ({ page }) => {
  await openDocs(page, 'hover-card')
  const box = example(page, 'links-and-buttons')
  const card = box.locator('[data-slot=hover-card]')
  await hoverOpen(page, box.getByRole('link'), card)
  // across the gap, onto the card
  await card.getByRole('button', { name: 'Follow' }).hover()
  await page.waitForTimeout(400)
  await expect(card).toBeVisible()
  // a click inside keeps it; leaving afterwards still closes it
  await card.getByRole('button', { name: 'Follow' }).click()
  await expect(card).toBeVisible()
  await page.mouse.move(0, 0)
  await expect(card).toBeHidden()
})

test('hover card: passing over it opens nothing, and a press closes it', async ({ page }) => {
  await openDocs(page, 'hover-card')
  const box = example(page, 'sides')
  const button = box.getByRole('button', { name: 'Bottom' })
  const card = box.locator('[data-slot=hover-card]').nth(2)
  await hoverOpen(page, button, card)
  await page.mouse.down()
  await expect(card).toBeHidden()
  await page.mouse.up()
  await page.mouse.move(0, 0)

  await button.hover()
  await page.waitForTimeout(100)
  await page.mouse.move(0, 0)
  await page.waitForTimeout(700)
  await expect(card).toBeHidden()
})

//#endregion

//#region Keyboard

test('hover card: Tab opens it and goes into it, Escape gives focus back without opening it again', async ({ page }) => {
  await openDocs(page, 'hover-card')
  const box = example(page, 'links-and-buttons')
  const link = box.getByRole('link')
  const card = box.locator('[data-slot=hover-card]')
  await expect(async () => {
    await link.blur()
    await link.focus()
    await expect(card).toBeVisible({ timeout: 1000 })
  }).toPass()
  await expect(link).toHaveAttribute('aria-details', (await card.getAttribute('id'))!)
  await page.keyboard.press('Tab')
  await expect(card.getByRole('button', { name: 'Follow' })).toBeFocused()
  await page.waitForTimeout(400)
  await expect(card).toBeVisible()

  await page.keyboard.press('Escape')
  await expect(card).toBeHidden()
  await expect(link).toBeFocused()
  await page.waitForTimeout(700)
  await expect(card).toBeHidden()
})

test('hover card: tabbing out of it closes it', async ({ page }) => {
  await openDocs(page, 'hover-card')
  const box = example(page, 'links-and-buttons')
  const card = box.locator('[data-slot=hover-card]')
  await expect(async () => {
    await box.getByRole('link').blur()
    await box.getByRole('link').focus()
    await expect(card).toBeVisible({ timeout: 1000 })
  }).toPass()
  for (let i = 0; i < 3; i++) await page.keyboard.press('Tab')
  await expect(card).toBeHidden()
})

//#endregion

//#region Helpers

/**
 * Rests the pointer on a trigger until its card opens.
 * Retried: a hover before React takes over the page opens nothing.
 *
 * @param page The page.
 * @param trigger What to hover.
 * @param card The card that should open.
 */
async function hoverOpen(page: Page, trigger: Locator, card: Locator) {
  await expect(async () => {
    await page.mouse.move(0, 0)
    await trigger.hover()
    await expect(card).toBeVisible({ timeout: 1500 })
  }).toPass()
}

//#endregion
