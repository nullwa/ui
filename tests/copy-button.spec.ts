import { expect, test } from '@playwright/test'
import { example, openDocs } from './helpers'

/** #region Copy button */

test('copy button: copies its text, shows a check, says so, and goes back', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await openDocs(page, 'copy-button')
  const button = example(page, 'basic').getByRole('button', { name: 'Copy command' })
  // retried: a click before React takes over the page does nothing
  await expect(async () => {
    await button.click()
    await expect(button).toHaveAttribute('data-result', 'copied', { timeout: 500 })
  }).toPass()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('bun add tailwind-merge')
  await expect(page.locator('[data-slot=copy-status]')).toHaveText('Copied')
  await expect(button).toHaveAccessibleName('Copy command')
  await expect(button).toBeFocused()
  await expect(button).toHaveAttribute('data-result', 'idle')
})

test('copy button: without the clipboard API it copies the older way, and keeps focus', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await openDocs(page, 'copy-button')
  const button = example(page, 'with-a-label').getByRole('button', { name: 'Copy link' })
  await expect(async () => {
    await button.click()
    await expect(button).toHaveAttribute('data-result', 'copied', { timeout: 500 })
  }).toPass()
  // what a page on plain http has: writeText isn't there
  await page.evaluate(async () => {
    await navigator.clipboard.writeText('something else')
    Object.defineProperty(navigator.clipboard, 'writeText', { value: undefined })
  })
  await expect(button).toHaveAttribute('data-result', 'idle')
  await button.click()
  await expect(button).toHaveAttribute('data-result', 'copied')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('https://example.com/invite/7f3k')
  await expect(button).toBeFocused()

  // refused both ways: it says so instead of showing a check
  await page.evaluate(() => (document.execCommand = () => false))
  await button.click()
  await expect(button).toHaveAttribute('data-result', 'failed')
  await expect(page.locator('[data-slot=copy-status]')).toHaveText('Couldn’t copy')
})

/** #endregion */
