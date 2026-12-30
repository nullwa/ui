import { expect, test } from '@playwright/test'
import { example, openDocs } from './helpers'

//#region Field

test('rating: the pointer previews and picks, the arrow keys move the score', async ({ page }) => {
  await openDocs(page, 'rating')
  const box = example(page, 'basic')
  const full = box.locator('[data-slot=rating-star][data-filled="1"]')
  await expect(full).toHaveCount(0)
  // retried: a hover before React takes over the page does nothing
  await expect(async () => {
    await page.mouse.move(0, 0)
    await box.getByRole('radio', { name: '4 stars' }).hover()
    await expect(full).toHaveCount(4, { timeout: 500 })
  }).toPass()
  await page.mouse.move(0, 0)
  await expect(full).toHaveCount(0)

  await box.getByRole('radio', { name: '3 stars' }).click()
  await page.mouse.move(0, 0)
  await expect(full).toHaveCount(3)
  await page.keyboard.press('ArrowRight')
  await expect(box.getByRole('radio', { name: '4 stars' })).toBeChecked()
  await expect(full).toHaveCount(4)
})

test('rating: halves are picked from each side of a star', async ({ page }) => {
  await openDocs(page, 'rating')
  const box = example(page, 'halves')
  await expect(box.getByRole('radio')).toHaveCount(10)
  await expect(box.locator('[data-filled="0.5"]')).toHaveCount(1)
  await box.scrollIntoViewIfNeeded()
  const second = (await box.locator('[data-slot=rating-star]').nth(1).boundingBox())!
  const y = second.y + second.height / 2
  await expect(async () => {
    await page.mouse.click(second.x + second.width * 0.25, y)
    await expect(box.getByRole('radio', { name: '1.5 stars' })).toBeChecked({ timeout: 500 })
    await expect(box.locator('[data-slot=rating-value]')).toHaveText('1.5', { timeout: 500 })
  }).toPass()
  await page.mouse.click(second.x + second.width * 0.75, y)
  await expect(box.getByRole('radio', { name: '2 stars' })).toBeChecked()
})

test('rating: `clearable` empties the score, from the pointer and the keyboard', async ({ page }) => {
  await openDocs(page, 'rating')
  const box = example(page, 'clearable')
  const four = box.getByRole('radio', { name: '4 stars' })
  await expect(async () => {
    if (await four.isChecked()) await four.click()
    await expect(box.locator('input:checked')).toHaveCount(0, { timeout: 500 })
  }).toPass()
  await four.click()
  await expect(four).toBeChecked()
  await page.keyboard.press('Space')
  await expect(box.locator('input:checked')).toHaveCount(0)
})

//#endregion

//#region Form

test('rating: `required` blocks the form until a star is picked, and a reset empties it', async ({ page }) => {
  await openDocs(page, 'rating')
  const box = example(page, 'validation')
  const group = box.getByRole('radiogroup', { name: 'Service' })
  await expect(async () => {
    await box.getByRole('button', { name: 'Send review' }).click()
    await expect(group).toHaveAttribute('aria-invalid', 'true', { timeout: 500 })
  }).toPass()
  await expect(box.getByRole('radio').first()).toBeFocused()
  await box.getByRole('radio', { name: '5 stars' }).click()
  await expect(group).not.toHaveAttribute('aria-invalid', 'true')
  expect(await box.locator('form').evaluate((form: HTMLFormElement) => new FormData(form).get('service'))).toBe('5')

  await box.getByRole('button', { name: 'Reset' }).click()
  await expect(box.locator('input:checked')).toHaveCount(0)
  await expect(box.locator('[data-filled="1"]')).toHaveCount(0)
})

//#endregion

//#region Read-only

test('rating: read-only is one image named by its score', async ({ page }) => {
  await openDocs(page, 'rating')
  const box = example(page, 'read-only')
  await expect(box.getByRole('img', { name: '4.3 out of 5 stars' })).toBeVisible()
  await expect(box.getByRole('radio')).toHaveCount(0)
})

//#endregion
