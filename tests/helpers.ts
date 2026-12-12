import { expect, type Page } from '@playwright/test'

/** opens a component's docs page; the returned list collects console errors and uncaught exceptions */
export async function openDocs(page: Page, name: string) {
  const errors: string[] = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto(`/base/${name}`)
  await expect(page.locator('h1').first()).toBeVisible()
  return errors
}

/** the live preview under an example's heading, by the heading's id (`### Hint and error` → `hint-and-error`) */
export const example = (page: Page, id: string) => page.locator(`[id="${id}"]`).locator('xpath=following-sibling::div[1]').getByRole('tabpanel')
