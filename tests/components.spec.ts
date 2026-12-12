import { expect, test } from '@playwright/test'
import { example, openDocs } from './helpers'

test('pagination moves the current page, keeps focus and its width', async ({ page }) => {
  await openDocs(page, 'pagination')
  const nav = example(page, 'basic').getByRole('navigation', { name: 'Pagination' })
  await expect(nav.locator('[aria-current=page]')).toHaveText('6')
  const width = (await nav.boundingBox())!.width
  const next = nav.getByRole('button', { name: 'Next page' })
  await next.click()
  await expect(nav.locator('[aria-current=page]')).toHaveText('7')
  await expect(next).toBeFocused()
  for (const n of [1]) {
    await nav.getByRole('button', { name: `Page ${n}`, exact: true }).click()
    await expect(nav.locator('[aria-current=page]')).toHaveText(String(n))
    expect(Math.abs((await nav.boundingBox())!.width - width)).toBeLessThan(24)
  }
  await expect(nav.getByRole('button', { name: 'Previous page' })).toBeDisabled()
})

test('pagination links change the address', async ({ page }) => {
  await openDocs(page, 'pagination')
  await example(page, 'links').getByRole('link', { name: 'Page 4', exact: true }).click()
  await expect(page).toHaveURL(/#page-4$/)
  await expect(example(page, 'links').locator('[aria-current=page]')).toHaveText('4')
})

test('the command palette opens with the shortcut, filters, runs and closes', async ({ page }) => {
  await openDocs(page, 'command-palette')
  await page.locator('body').click({ position: { x: 5, y: 300 } })
  await page.keyboard.press('Control+j')
  const dialog = page.getByRole('dialog', { name: 'Command palette' })
  await expect(dialog).toBeVisible()
  const box = dialog.getByRole('combobox')
  await expect(box).toBeFocused()
  await box.fill('invoice')
  // a keyword match
  await expect(dialog.getByRole('option')).toHaveCount(1)
  await expect(dialog.getByRole('option', { selected: true })).toContainText('Billing')
  // letters in order
  await box.fill('nwp')
  await expect(dialog.getByRole('option', { selected: true })).toContainText('New project')
  // the arrow keys move the highlight
  await box.fill('new')
  await page.keyboard.press('ArrowDown')
  await expect(dialog.getByRole('option', { selected: true })).toContainText('New project')
  await expect(box).toHaveAttribute('aria-activedescendant', /option-new-project/)
  // Escape clears, then closes
  await page.keyboard.press('Escape')
  await expect(box).toHaveValue('')
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  // a link item is followed
  await page.keyboard.press('Control+j')
  await box.fill('billing')
  await page.keyboard.press('Enter')
  await expect(dialog).toBeHidden()
  await expect(page).toHaveURL(/#billing$/)
})

test('the command palette shows a message when nothing matches', async ({ page }) => {
  await openDocs(page, 'command-palette')
  await example(page, 'basic').getByRole('button').click()
  const dialog = page.getByRole('dialog', { name: 'Command palette' })
  await dialog.getByRole('combobox').fill('zzzz')
  await expect(dialog.getByText('No results found.')).toBeVisible()
  await expect(dialog.getByRole('option')).toHaveCount(0)
})

test('a linked card is one link named by its title', async ({ page }) => {
  await openDocs(page, 'card')
  const links = example(page, 'link').getByRole('link')
  await expect(links).toHaveCount(2)
  await expect(links.first()).toHaveAccessibleName('Install')
  // the stretched link covers the card: a click near its corner follows it
  const card = example(page, 'link').locator('[data-slot=card]').first()
  await card.scrollIntoViewIfNeeded()
  const b = (await card.boundingBox())!
  await page.mouse.click(b.x + b.width - 8, b.y + b.height - 8)
  await expect(page).toHaveURL(/#install$/)
})
