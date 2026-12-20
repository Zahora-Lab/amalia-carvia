import { describe, expect, it } from 'vitest'
import { dayLabel, monthGrid, monthLabel } from './calendar'

describe('monthGrid', () => {
  it('empieza en lunes y completa las semanas', () => {
    // Noviembre de 2024 empezó en viernes: se ven 28–31 de octubre y el 1 de diciembre.
    const grid = monthGrid(2024, 11)
    expect(grid.leading).toEqual([28, 29, 30, 31])
    expect(grid.days).toHaveLength(30)
    expect(grid.trailing).toEqual([1])
  })

  it('no añade días de relleno a un mes que empieza en lunes', () => {
    expect(monthGrid(2024, 7).leading).toEqual([])
  })
})

describe('etiquetas', () => {
  it('escribe mes y día en castellano', () => {
    expect(monthLabel(2024, 11)).toBe('Noviembre 2024')
    expect(dayLabel(2024, 11, 14)).toBe('Jueves, 14 de noviembre')
  })
})
