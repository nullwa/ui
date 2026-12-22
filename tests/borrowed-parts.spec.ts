import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { openDocs } from './helpers'

/** #region Buttons */

test('modal: its × is a Button, and closes it', async ({ page }) => {
  await openDocs(page, 'modal')
  const modal = page.locator('dialog[open]')
  // retried: a click before React takes over the page does nothing
  await expect(async () => {
    if (!(await modal.count())) await page.getByRole('tabpanel').locator('[aria-haspopup=dialog]').first().click()
    await expect(modal).toBeVisible({ timeout: 1000 })
  }).toPass()
  const close = modal.getByRole('button', { name: 'Close', exact: true })
  await expect(close).toHaveAttribute('data-onlyicon', 'true')
  await close.click()
  await expect(modal).toHaveCount(0)
})

test('popover: its × is a Button that gives focus up to the content, and closes it', async ({ page }) => {
  await openDocs(page, 'popover')
  const panel = page.locator('[data-slot=popover]:popover-open')
  const close = panel.locator('[data-slot=popover-close]')
  const trigger = page.getByRole('tabpanel').locator('[data-slot=popover-trigger]', { has: page.locator('[data-slot=popover-close]') }).first().locator('[aria-haspopup=dialog]')
  await expect(async () => {
    if (!(await panel.count())) await trigger.click()
    await expect(close).toBeVisible({ timeout: 1000 })
  }).toPass()
  await expect(close).toHaveAttribute('data-onlyicon', 'true')
  await expect(close).not.toBeFocused()
  await close.click()
  await expect(panel).toHaveCount(0)
  await expect(trigger).toBeFocused()
})

test('file upload: its × is a Button that removes the file', async ({ page }) => {
  await openDocs(page, 'file-upload')
  const field = page.getByRole('tabpanel').locator('[data-slot=file-upload]').first()
  const remove = field.getByRole('button', { name: 'Remove notes.txt' })
  await expect(async () => {
    await field.locator('input[type=file]').setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') })
    await expect(remove.first()).toBeVisible({ timeout: 1000 })
  }).toPass()
  await expect(remove.first()).toHaveAttribute('data-onlyicon', 'true')
  const before = await remove.count()
  await remove.first().click()
  await expect(remove).toHaveCount(before - 1)
})

/** #endregion */

/** #region Lines and keys */

test('context menu: a Separator splits its groups', async ({ page }) => {
  await openDocs(page, 'context-menu')
  const menu = page.locator('[data-slot=context-menu]:popover-open')
  await expect(async () => {
    await page.getByRole('tabpanel').locator('[data-slot=context-menu-trigger]').first().click({ button: 'right' })
    await expect(menu).toBeVisible({ timeout: 1000 })
  }).toPass()
  const line = menu.getByRole('separator').first()
  await expect(line).toHaveAttribute('data-slot', 'separator')
  // edge to edge: as wide as the menu inside its border
  expect((await line.boundingBox())!.width).toBeCloseTo((await menu.boundingBox())!.width - 2, 0)
})

test('command palette: its hints are Kbd', async ({ page }) => {
  await openDocs(page, 'command-palette')
  const palette = page.locator('dialog[open]')
  await expect(async () => {
    if (!(await palette.count())) await page.getByRole('tabpanel').locator('[aria-haspopup=dialog]').first().click()
    await expect(palette).toBeVisible({ timeout: 1000 })
  }).toPass()
  await expect(palette.locator('[data-slot=kbd]', { hasText: 'Esc' })).toBeVisible()
})

/** #endregion */

/** #region Independence */

test('toast: stands on its own, with no other component to copy', () => {
  expect(readFileSync('core/ui/toast.tsx', 'utf8')).not.toContain('@/core/ui/')
})

/** #endregion */
