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

for (const { name, open, title } of [
  { name: 'modal', open: 'Invite people', title: 'Invite people' },
  { name: 'drawer', open: 'Edit profile', title: 'Edit profile' },
]) {
  test(`${name}: a press that starts inside and ends on the page doesn’t close it`, async ({ page }) => {
    await openDocs(page, name)
    await example(page, 'basic').getByRole('button', { name: open }).click()
    const dialog = page.getByRole('dialog', { name: title })
    const body = (await dialog.locator(`[data-slot=${name}-body]`).boundingBox())!
    await page.mouse.move(body.x + 30, body.y + 5)
    await page.mouse.down()
    await page.mouse.move(8, 8, { steps: 4 })
    await page.mouse.up()
    await page.waitForTimeout(400)
    await expect(dialog).toBeVisible()
    // a press and release on the page still does
    await page.mouse.click(8, 8)
    await expect(dialog).toBeHidden()
  })

  test(`${name}: its trigger says what it opens, and its × closes it`, async ({ page }) => {
    await openDocs(page, name)
    const trigger = example(page, 'basic').getByRole('button', { name: open })
    await expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await trigger.click()
    const dialog = page.getByRole('dialog', { name: title })
    await expect(dialog).toHaveAttribute('id', (await page.locator('[aria-expanded=true][aria-haspopup=dialog]').getAttribute('aria-controls'))!)
    await dialog.getByRole('button', { name: 'Close' }).click()
    await expect(dialog).toBeHidden()
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })
}

test('a drawer dragged by its header springs back from a short drag, and closes from a long one', async ({ page }) => {
  await openDocs(page, 'drawer')
  await example(page, 'basic').getByRole('button', { name: 'Edit profile' }).click()
  const drawer = page.getByRole('dialog', { name: 'Edit profile' })
  await expect.poll(async () => Math.round((await drawer.boundingBox())!.x + (await drawer.boundingBox())!.width)).toBeLessThanOrEqual(1300)
  const drag = async (by: number) => {
    const box = (await drawer.locator('[data-slot=drawer-header] h2').boundingBox())!
    await page.mouse.move(box.x + 5, box.y + 5)
    await page.mouse.down()
    await page.mouse.move(box.x + 5 + by, box.y + 5, { steps: 6 })
    // held still, so it isn't a flick
    await page.waitForTimeout(150)
    await page.mouse.up()
  }
  await drag(40)
  await page.waitForTimeout(400)
  await expect(drawer).toBeVisible()
  await drag(200)
  await expect(drawer).toBeHidden()
})
