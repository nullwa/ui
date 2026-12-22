import { expect, test } from '@playwright/test'
import { example, openDocs } from './helpers'

/** #region Validation */

test('input: a message waits until the field is left, then goes once the value is right', async ({ page }) => {
  await openDocs(page, 'input')
  const email = example(page, 'validation').getByLabel('Email')
  // leaving it empty isn't a mistake yet
  await email.focus()
  await email.blur()
  await expect(email).not.toHaveAttribute('aria-invalid', 'true')
  await email.pressSequentially('ada')
  await expect(email).not.toHaveAttribute('aria-invalid', 'true')
  await email.blur()
  await expect(email).toHaveAttribute('aria-invalid', 'true')
  await email.fill('ada@example.com')
  await expect(email).not.toHaveAttribute('aria-invalid', 'true')
})

test('input: an error takes the hint’s place, also for screen readers', async ({ page }) => {
  await openDocs(page, 'input')
  const form = example(page, 'validation')
  const password = form.getByLabel('Password')
  await expect(password).toHaveAccessibleDescription('At least 8 characters.')
  await form.getByRole('button', { name: 'Create account' }).click()
  await expect(form.getByLabel('Email')).toBeFocused()
  await expect(password).toHaveAttribute('aria-invalid', 'true')
  await expect(form.getByText('At least 8 characters.')).toHaveCount(0)
  // every id it names is on the page
  const missing = await password.evaluate((el) => el.getAttribute('aria-describedby')!.split(' ').filter((id) => !document.getElementById(id)))
  expect(missing).toEqual([])
  await form.getByRole('button', { name: 'Reset' }).click()
  await expect(password).toHaveAccessibleDescription('At least 8 characters.')
})

test('textarea: shows its message on submit, and a reset brings the hint back', async ({ page }) => {
  await openDocs(page, 'textarea')
  const form = example(page, 'validation')
  const field = form.getByLabel('Feedback')
  await form.getByRole('button', { name: 'Send' }).click()
  await expect(field).toBeFocused()
  await expect(field).toHaveAttribute('aria-invalid', 'true')
  await field.pressSequentially('Long enough to be accepted')
  await expect(field).not.toHaveAttribute('aria-invalid', 'true')
  await form.getByRole('button', { name: 'Reset' }).click()
  await expect(field).toHaveValue('')
  await expect(field).toHaveAccessibleDescription('At least 20 characters.')
})

/** #endregion */

/** #region Stepper, count and height */

test('input: the stepper changes the value and stops at its limit', async ({ page }) => {
  await openDocs(page, 'input')
  const preview = example(page, 'number')
  const minus = preview.getByRole('button', { name: 'Decrease' }).first()
  await minus.click()
  await expect(preview.getByLabel('Guests')).toHaveValue('1')
  await expect(minus).toBeDisabled()
  await preview.getByRole('button', { name: 'Increase' }).first().click()
  await expect(preview.getByLabel('Guests')).toHaveValue('2')
  await expect(minus).toBeEnabled()
})

test('textarea: counts its characters', async ({ page }) => {
  await openDocs(page, 'textarea')
  const preview = example(page, 'character-count')
  // retried: text filled in before React takes over the page isn't counted
  await expect(async () => {
    await preview.getByLabel('Headline').fill('Hello')
    await expect(preview.getByText('5/80')).toBeVisible({ timeout: 1000 })
  }).toPass()
  await expect(preview.getByLabel('Headline')).toHaveAccessibleDescription('Keep it short. 5/80')
})

test('textarea: grows with its text and shrinks back', async ({ page }) => {
  await openDocs(page, 'textarea')
  const field = example(page, 'basic').getByRole('textbox')
  const height = async () => (await field.boundingBox())!.height
  const before = await height()
  await field.fill('line\n'.repeat(8))
  expect(await height()).toBeGreaterThan(before)
  await field.fill('')
  expect(await height()).toBe(before)
})

/** #endregion */

for (const name of ['input', 'textarea', 'date-picker', 'file-upload', 'select', 'radio', 'slider'])
  test(`${name}: its name is a Label, and it names the field`, async ({ page }) => {
    await openDocs(page, name)
    const label = page.getByRole('tabpanel').locator(`[data-slot^="${name}"] [data-slot="label"]`).first()
    await expect(label).toBeVisible()
    // a real label points at its field; a span is pointed at by it
    const named = await label.evaluate((el) => (el instanceof HTMLLabelElement ? !!el.control : !!document.querySelector(`[aria-labelledby~="${el.id}"]`)))
    expect(named).toBe(true)
  })

test('select: a click on its name focuses the field, without opening the list', async ({ page }) => {
  await openDocs(page, 'select')
  const select = page.getByRole('tabpanel').locator('[data-slot="select"][data-mode="select"]').filter({ has: page.locator('[data-slot="label"]') }).first()
  // retried: a click before React takes over the page does nothing
  await expect(async () => {
    await select.locator('[data-slot="label"]').click()
    await expect(select.getByRole('combobox').first()).toBeFocused({ timeout: 1000 })
  }).toPass()
  await expect(select.getByRole('combobox').first()).toHaveAttribute('aria-expanded', 'false')
})

for (const name of ['input', 'textarea', 'date-picker', 'file-upload', 'select', 'radio', 'slider', 'checkbox', 'switch'])
  test(`${name}: its hint is a Field message, read out with the field`, async ({ page }) => {
    await openDocs(page, name)
    const hint = page.getByRole('tabpanel').locator(`[data-slot^="${name}"] [data-slot="field-message"]`).first()
    await expect(hint).toBeVisible()
    await expect(page.locator(`[aria-describedby~="${await hint.getAttribute('id')}"]`).first()).toBeAttached()
  })

test('no field points at a message that isn’t on the page', async ({ page }) => {
  await page.goto('/forms')
  await page.getByRole('button', { name: 'Book room' }).click()
  await expect(page.getByRole('tabpanel').locator('[data-slot="field-message"][aria-live]').first()).toBeVisible()
  const dangling = await page.getByRole('tabpanel').evaluateAll((panels) =>
    panels.flatMap((p) => [...p.querySelectorAll('[aria-describedby]')].flatMap((el) => el.getAttribute('aria-describedby')!.split(' ').filter((id) => !document.getElementById(id))))
  )
  expect(dangling).toEqual([])
})
