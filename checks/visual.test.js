import { test, expect } from 'vitest'
import { chromium } from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import path from 'node:path'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'

const ROOT = path.resolve(import.meta.dirname, '..')
const site = process.env.SITE || path.join(ROOT, 'website/src')

test('page is readable and totals are correct', async () => {
  const vite = await import(pathToFileURL(path.join(ROOT, 'website/node_modules/vite/dist/node/index.js')).href)
  const server = await vite.createServer({
    root: path.resolve(site, '..'),
    cacheDir: path.join(tmpdir(), 'vite-check-cache'),
    logLevel: 'silent',
    server: { port: 5199, fs: { strict: false } },
  })
  await server.listen()
  const browser = await chromium.launch()
  try {
    const context = await browser.newContext()
    const page = await context.newPage()
    await page.route('**/api/**', route => route.fulfill({ json: [] }))
    await page.goto(server.resolvedUrls.local[0])
    await page.waitForSelector('h1')

    const result = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze()
    expect(result.violations).toEqual([])

    for (const row of await page.locator('tbody tr').all()) {
      const cells = await row.locator('td').allInnerTexts()
      const [price, qty, amount] = cells.slice(1).map(t => Number(t.replace('₹', '')))
      expect(amount).toBe(price * qty)
    }

    await page.getByPlaceholder('Item name').fill('Bag')
    await page.getByPlaceholder('Price').fill('7')
    await page.getByPlaceholder('Qty').fill('2')
    await page.getByRole('button', { name: 'Add item' }).click()

    let sum = 0
    for (const row of await page.locator('tbody tr').all()) {
      const cells = await row.locator('td').allInnerTexts()
      sum += Number(cells[3].replace('₹', ''))
    }
    await expect.poll(() => page.locator('h2').innerText()).toBe(`Total: ₹${sum}`)
  } finally {
    await browser.close()
    await server.close()
  }
}, 60000)