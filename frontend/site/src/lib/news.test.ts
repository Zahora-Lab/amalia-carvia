import { expect, it } from 'vitest'
import { readTime, shortDate } from './news'

it('escribe la fecha corta en castellano', () => {
  expect(shortDate('2024-10-30')).toBe('30 oct 2024')
})

it('calcula el tiempo de lectura', () => {
  expect(readTime([])).toBe('1 min de lectura')
  expect(readTime([Array(700).fill('palabra').join(' ')])).toBe('4 min de lectura')
})
