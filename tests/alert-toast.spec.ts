import { expect, test } from '@playwright/test'
import { example, openDocs } from './helpers'

/** #region Alert */

test('alert: an error is read out at once, the other states when the reader is free', async ({ page }) => {
  await openDocs(page, 'alert')
  const alerts = page.getByRole('tabpanel').filter({ hasText: 'Domain connected' }).locator('[data-slot=alert]')
  await expect(alerts).toHaveCount(6)
  for (const alert of await alerts.all()) await expect(alert).toHaveAttribute('role', (await alert.getAttribute('data-state')) === 'error' ? 'alert' : 'status')
})

test('alert: its × folds it away, and focus moves on', async ({ page }) => {
  await openDocs(page, 'alert')
  const alerts = example(page, 'dismissible').locator('[data-slot=alert]')
  await expect(alerts).toHaveCount(2)
  const close = alerts.getByRole('button', { name: 'Dismiss: Invite sent' })
  // retried: a click before React takes over the page does nothing
  await expect(async () => {
    if (await close.isVisible()) await close.click()
    await expect(alerts).toHaveCount(1, { timeout: 1000 })
  }).toPass()
  await expect(page.locator('body')).not.toBeFocused()
})

/** #endregion */

/** #region Toast */

test('toast: every state has its icon in its own colour, and an error is read out at once', async ({ page }) => {
  await openDocs(page, 'toast')
  const box = example(page, 'states')
  const colours = new Set<string>()
  for (const [name, state] of [
    ['Info', 'info'],
    ['Success', 'success'],
    ['Warning', 'warning'],
    ['Error', 'error'],
  ]) {
    await box.getByRole('button', { name, exact: true }).click()
    const toast = page.locator(`[data-slot=toast][data-state=${state}]`)
    await expect(toast).toHaveAttribute('role', state === 'error' ? 'alert' : 'status')
    colours.add(await toast.locator('svg').first().evaluate((el) => getComputedStyle(el).color))
  }
  expect(colours.size).toBe(4)
  // a plain toast shows no icon
  await box.getByRole('button', { name: 'Default', exact: true }).click()
  await expect(page.locator('[data-slot=toast][data-state=default] > div > span[aria-hidden]')).toHaveCount(0)
})

test('toast: the same id turns a loading toast into a success in place', async ({ page }) => {
  await openDocs(page, 'toast')
  const box = example(page, 'states')
  await box.getByRole('button', { name: 'Loading' }).click()
  await expect(page.locator('[data-slot=toast][data-state=loading]')).toHaveCount(1)
  await box.getByRole('button', { name: 'Finish upload' }).click()
  await expect(page.locator('[data-slot=toast]')).toHaveCount(1)
  await expect(page.locator('[data-slot=toast]')).toHaveAttribute('data-state', 'success')
})

/** #endregion */
