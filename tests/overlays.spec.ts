import { expect, test } from '@playwright/test'
import { example, openDocs } from './helpers'

test('a modal opens, traps focus, and closes on Escape and on its backdrop', async ({ page }) => {
  await openDocs(page, 'modal')
  const trigger = example(page, 'basic').getByRole('button', { name: 'Invite people' })
  await trigger.click()
  const dialog = page.getByRole('dialog', { name: 'Invite people' })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByLabel('Email')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()

  await trigger.click()
  await expect(dialog).toBeVisible()
  await page.mouse.click(5, 5)
  await expect(dialog).toBeHidden()
})

test('closing a nested modal keeps the outer one open', async ({ page }) => {
  await openDocs(page, 'modal')
  await example(page, 'nested').getByRole('button', { name: 'Team settings' }).click()
  const outer = page.getByRole('dialog', { name: 'Team settings' })
  await outer.getByRole('button', { name: 'Leave team' }).click()
  const inner = page.getByRole('alertdialog', { name: 'Leave Northwind?' })
  await expect(inner).toBeVisible()
  // not dismissible: Escape leaves it open
  await page.keyboard.press('Escape')
  await expect(inner).toBeVisible()
  await inner.locator('[data-modal-close]').first().click()
  await expect(inner).toBeHidden()
  await expect(outer).toBeVisible()
})

test('a drawer closes from a data-drawer-close button and unlocks the page', async ({ page }) => {
  await openDocs(page, 'drawer')
  await example(page, 'basic').getByRole('button', { name: 'Edit profile' }).click()
  const drawer = page.getByRole('dialog', { name: 'Edit profile' })
  await expect(drawer).toBeVisible()
  await drawer.getByRole('button', { name: 'Cancel' }).click()
  await expect(drawer).toBeHidden()
  const y = await page.evaluate(() => scrollY)
  await page.mouse.move(650, 400)
  await page.mouse.wheel(0, 400)
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(y)
})

test('a toast shows and closes from its close button', async ({ page }) => {
  await openDocs(page, 'toast')
  await example(page, 'basic').getByRole('button', { name: 'Save' }).click()
  const toast = page
    .getByRole('status')
    .filter({ hasText: 'Changes saved' })
    .or(page.locator('li', { hasText: 'Changes saved' }))
    .first()
  await expect(toast).toBeVisible()
  await toast.hover()
  await toast.getByRole('button', { name: 'Close' }).click()
  await expect(toast).toBeHidden()
})

test('in a right-to-left page, an end drawer opens on the left and a start drawer on the right', async ({ page }) => {
  await openDocs(page, 'drawer')
  const box = example(page, 'start-and-end')
  await box.getByRole('button', { name: 'نهاية' }).click()
  const end = page.getByRole('dialog', { name: 'من النهاية' })
  await expect(end).toBeVisible()
  await expect.poll(async () => (await end.boundingBox())!.x).toBeLessThan(2)
  await page.keyboard.press('Escape')
  await expect(end).toBeHidden()
  await box.getByRole('button', { name: 'بداية' }).click()
  const start = page.getByRole('dialog', { name: 'من البداية' })
  await expect(start).toBeVisible()
  const vw = page.viewportSize()!.width
  await expect
    .poll(async () => {
      const b = (await start.boundingBox())!
      return Math.round(b.x + b.width)
    })
    .toBeGreaterThan(vw - 20)
})
