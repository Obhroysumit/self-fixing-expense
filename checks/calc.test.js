import { test, expect } from 'vitest'
import { getTotal } from '../website/src/calc.js'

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