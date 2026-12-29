import { test, expect } from 'vitest'
import { chromium } from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import path from 'node:path'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'

const ROOT = path.resolve(import.meta.dirname, '..')
const site = process.env.SITE || path.join(ROOT, 'website/src')

test('all text has readable contrast', async () => {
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
  } finally {
    await browser.close()
    await server.close()
  }
}, 60000)