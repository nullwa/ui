import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { openDocs } from './helpers'

const { pages } = JSON.parse(readFileSync(join(process.cwd(), 'docs/base/meta.json'), 'utf8')) as { pages: string[] }

// every component page renders, with no console error or uncaught exception
for (const name of pages) {
  test(`${name} page loads cleanly`, async ({ page }) => {
    const errors = await openDocs(page, name)
    await page.waitForLoadState('networkidle')
    expect(errors).toEqual([])
  })
}

test('the installation guide loads cleanly, and is linked from the home page', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto('/')
  await page.getByRole('link', { name: 'Get started' }).click()
  await expect(page).toHaveURL(/\/installation$/)
  await expect(page.getByRole('heading', { name: 'Installation', level: 1 })).toBeVisible()
  await page.getByRole('tab', { name: 'pnpm' }).click()
  await expect(page.getByText('pnpm dlx @nullwa/ui@latest add button')).toBeVisible()
  expect(errors).toEqual([])
})

test('the forms guide loads cleanly and blocks an empty submit', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto('/forms')
  await page.getByRole('button', { name: 'Book room' }).click()
  await expect(page.getByLabel('Full name')).toBeFocused()
  await expect(page.getByLabel('Full name')).toHaveAttribute('aria-invalid', 'true')
  expect(errors).toEqual([])
})
