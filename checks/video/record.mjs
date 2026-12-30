import { chromium } from 'playwright'
import path from 'node:path'

const URL = 'http://localhost:5173'
const NOTE = process.argv[2] || 'The total is wrong, quantity is not counted'

const browser = await chromium.launch({ headless: false })
const context = await browser.newContext({
  viewport: { width: 1280, height: 720 },
  recordVideo: { dir: path.join(import.meta.dirname, 'out'), size: { width: 1280, height: 720 } },
})
const page = await context.newPage()
const getReports = async () => (await page.request.get(`${URL}/api/reports`)).json()

try {
  await page.goto(URL)
  await page.waitForTimeout(3000)
  const before = (await getReports()).length

  const total = await page.locator('h2').boundingBox()
  const body = await page.locator('body').boundingBox()

  await page.getByRole('button', { name: 'Report a bug' }).click()
  const canvas = page.locator('canvas')
  await page.waitForFunction(w => document.querySelector('canvas')?.width >= w, body.width - 1)

  // scroll so the total is in view, then draw a circle around its amount
  await canvas.evaluate((c, y) => {
    const box = c.getBoundingClientRect()
    document.querySelector('.overlay').scrollTop += box.top + y * box.width / c.width - 360
  }, total.y - body.y + total.height / 2)

  const box = await canvas.boundingBox()
  const scale = box.width / body.width
  const cx = box.x + (total.x - body.x + total.width - 90) * scale
  const cy = box.y + (total.y - body.y + total.height / 2) * scale
  await page.mouse.move(cx + 90, cy)
  await page.mouse.down()
  for (let i = 1; i <= 40; i++) {
    const a = (i / 40) * 2 * Math.PI
    await page.mouse.move(cx + 90 * Math.cos(a), cy + 40 * Math.sin(a))
    await page.waitForTimeout(30)
  }
  await page.mouse.up()
  await page.waitForTimeout(1500)

  await page.locator('textarea').pressSequentially(NOTE, { delay: 60 })
  await page.waitForTimeout(1000)
  await page.getByRole('button', { name: 'Send' }).click()

  const end = Date.now() + 6 * 60 * 1000
  let report
  while (Date.now() < end) {
    report = (await getReports())[before]
    if (report && ['fixed', 'not fixed'].includes(report.status)) break
    await page.waitForTimeout(2000)
  }
  console.log('Result:', report?.status, report?.message)

  await page.waitForTimeout(4000)
  await page.locator('section').scrollIntoViewIfNeeded()
  await page.mouse.wheel(0, 2000)
  await page.waitForTimeout(5000)
} finally {
  await context.close()
  await browser.close()
}