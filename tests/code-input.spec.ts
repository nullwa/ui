import { type Locator, type Page, expect, test } from '@playwright/test'
import { example, openDocs } from './helpers'

/** #region Code input */

test('code input: typing fills the boxes, and drops what does not belong', async ({ page }) => {
  const { field, boxes } = await open(page, 'basic', 'Verification code')
  await type(field, '1')
  await expect(boxes.nth(1)).toHaveAttribute('data-active')
  await page.keyboard.type('2x 3')
  await expect(field).toHaveValue('123')
  await expect(boxes).toHaveText(['1', '2', '3', '', '', ''])
  await expect(boxes.nth(3)).toHaveAttribute('data-active')
  // no seventh character, and the last box stays the active one
  await page.keyboard.type('4567')
  await expect(field).toHaveValue('123456')
  await expect(boxes.nth(5)).toHaveAttribute('data-active')
})

test('code input: the arrows and a click pick a box, and typing there replaces its character', async ({ page }) => {
  const { field, boxes } = await open(page, 'basic', 'Verification code')
  await type(field, '123456')
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('ArrowLeft')
  await expect(boxes.nth(3)).toHaveAttribute('data-active')
  await page.keyboard.type('0')
  await expect(field).toHaveValue('123056')
  await expect(boxes.nth(4)).toHaveAttribute('data-active')

  const box = (await boxes.nth(1).boundingBox())!
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  await expect(boxes.nth(1)).toHaveAttribute('data-active')
  await page.keyboard.type('9')
  await expect(field).toHaveValue('193056')

  await page.keyboard.press('End')
  await page.keyboard.press('Backspace')
  await expect(field).toHaveValue('19305')
  await expect(boxes.nth(5)).toHaveAttribute('data-active')
  await field.blur()
  await expect(boxes.and(page.locator('[data-active]'))).toHaveCount(0)
})

test('code input: a pasted code fills every box, with or without a space', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const { field } = await open(page, 'basic', 'Verification code')
  await type(field, '99')
  for (const [copied, code] of [['123 456', '123456'], ['Code: 654-321', '654321']]) {
    await page.evaluate((text) => navigator.clipboard.writeText(text), copied)
    await page.keyboard.press('ControlOrMeta+v')
    await expect(field).toHaveValue(code)
  }
})

test('code input: a half code is an error, which goes once it is whole, and a reset empties the boxes', async ({ page }) => {
  const { root, field, boxes } = await open(page, 'validation', 'Verification code')
  await type(field, '12')
  await root.getByRole('button', { name: 'Verify' }).click()
  await expect(root.getByText('Enter the whole code.')).toBeVisible()
  await expect(field).toBeFocused()
  await expect(field).toHaveAttribute('aria-invalid', 'true')
  await page.keyboard.press('End')
  await page.keyboard.type('3456')
  await expect(root.getByText('Enter the whole code.')).toHaveCount(0)
  await root.getByRole('button', { name: 'Reset' }).click()
  await expect(boxes).toHaveText(['', '', '', '', '', ''])
})

test('code input: letters when asked for, and dots for a PIN', async ({ page }) => {
  const invite = await open(page, 'letters-and-digits', 'Invite code')
  await type(invite.field, 'aB-3')
  await expect(invite.field).toHaveValue('aB3')

  const pin = example(page, 'pin')
  await pin.getByLabel('Card PIN').fill('1234')
  await expect(pin.locator('[data-slot=code-box]')).toHaveText(['•', '•', '•', '•'])
})

/** #endregion */

/** #region Helpers */

/**
 * Opens the docs page and finds an example's field.
 *
 * @param page The browser page.
 * @param id The example's heading.
 * @param name The field's name.
 * @returns The example, its field and its boxes.
 */
async function open(page: Page, id: string, name: string) {
  await openDocs(page, 'code-input')
  const root = example(page, id)
  return { root, field: root.getByRole('textbox', { name }), boxes: root.locator('[data-slot=code-box]') }
}

/**
 * Clicks the field and types, again until React has taken over the page and the boxes follow.
 *
 * @param field The field.
 * @param text What to type.
 */
async function type(field: Locator, text: string) {
  const first = field.locator('xpath=..').locator('[data-slot=code-box]').first()
  await expect(async () => {
    await field.fill('')
    await field.click()
    await field.pressSequentially(text)
    await expect(first).toHaveText(text[0], { timeout: 500 })
    await expect(field).toHaveValue(text.replace(/-/g, ''), { timeout: 500 })
  }).toPass()
}

/** #endregion */
