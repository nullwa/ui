import { expect, test } from '@playwright/test'
import { example, openDocs } from './helpers'

test('a required checkbox stops the form, shows why, and clears once checked', async ({ page }) => {
  await openDocs(page, 'checkbox')
  const box = example(page, 'required')
  const input = box.getByRole('checkbox')
  await box.getByRole('button', { name: 'Create account' }).click()
  await expect(input).toBeFocused()
  await expect(input).toHaveAttribute('aria-invalid', 'true')
  const id = await input.getAttribute('aria-describedby')
  await expect(page.locator(`[id="${id}"]`)).not.toBeEmpty()
  await input.check()
  await expect(input).not.toHaveAttribute('aria-invalid', 'true')
})

test('a required switch stops the form until it is on', async ({ page }) => {
  await openDocs(page, 'switch')
  const box = example(page, 'validation')
  const input = box.getByRole('switch')
  await box.getByRole('button', { name: 'Turn on updates' }).click()
  await expect(input).toBeFocused()
  await expect(input).toHaveAttribute('aria-invalid', 'true')
  await input.check()
  await expect(input).not.toHaveAttribute('aria-invalid', 'true')
})

test('a required radio group stops the form until one is picked', async ({ page }) => {
  await openDocs(page, 'radio')
  const box = example(page, 'validation')
  const group = box.getByRole('radiogroup', { name: 'Plan' })
  await box.getByRole('button', { name: 'Continue' }).click()
  await expect(group).toHaveAttribute('aria-invalid', 'true')
  await expect(group.getByRole('radio').first()).toBeFocused()
  await group.getByRole('radio', { name: 'Pro' }).check()
  await expect(group).not.toHaveAttribute('aria-invalid', 'true')
})

test('a radio group error from outside shows at once', async ({ page }) => {
  await openDocs(page, 'radio')
  const group = example(page, 'invalid').getByRole('radiogroup')
  await expect(group).toHaveAttribute('aria-invalid', 'true')
  await expect(example(page, 'invalid')).toContainText('We don’t ship express')
})

test('a slider hint and error are linked to its thumb', async ({ page }) => {
  await openDocs(page, 'slider')
  const sliders = example(page, 'hint-and-error').getByRole('slider')
  await expect(sliders.nth(0)).toHaveAccessibleDescription(/Spending stops/)
  await expect(sliders.nth(1)).toHaveAccessibleDescription(/2 seats/)
  await expect(sliders.nth(1)).toHaveAttribute('aria-invalid', 'true')
})

test('a radio is named by its label alone, and described by its hint', async ({ page }) => {
  await page.goto('/forms')
  const radio = page.getByRole('radio', { name: 'Continental', exact: true })
  await expect(radio).toHaveAccessibleDescription('€12 a day')
  await expect(radio).toHaveAccessibleName('Continental')
})

test('every hint and error is 12px, whatever field it goes with', async ({ page }) => {
  const sizes = () => page.locator('[data-slot=field-message]').evaluateAll((els) => els.map((el) => getComputedStyle(el).fontSize))
  await page.goto('/forms')
  await expect(async () => {
    await page.getByRole('button', { name: 'Book room' }).click()
    // name, email, room, stay, breakfast and terms
    await expect(page.locator('[data-slot=field-message][aria-live]')).toHaveCount(6, { timeout: 500 })
  }).toPass()
  expect(new Set(await sizes())).toEqual(new Set(['12px']))
  for (const name of ['checkbox', 'switch', 'radio']) {
    await openDocs(page, name)
    expect(new Set(await sizes())).toEqual(new Set(['12px']))
  }
})
