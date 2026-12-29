import { test, expect } from 'vitest'
import path from 'node:path'

const site = process.env.SITE || path.resolve(import.meta.dirname, '../website/src')
const file = path.join(site, 'calc.js').replaceAll('\\', '/')
const { getTotal } = await import(/* @vite-ignore */ file)

test('total mein quantity count hoti hai', () => {
  const items = [
    { price: 50, quantity: 3 },
    { price: 10, quantity: 5 },
  ]
  expect(getTotal(items)).toBe(200)
})

test('khaali list ka total 0 hai', () => {
  expect(getTotal([])).toBe(0)
})