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
