import { ApiError } from '@repo/shared/api'
import { describe, expect, it } from 'vitest'
import { cleanContent, serverErrorPaths } from './content'

describe('contenido del panel', () => {
  it('quita párrafos vacíos en los elementos', () => {
    const content = { title: 'a', items: [{ id: '1', paragraphs: ['Uno ', '', '\n', 'Dos'] }] }
    expect(cleanContent(content)).toEqual({
      title: 'a',
      items: [{ id: '1', paragraphs: ['Uno', 'Dos'] }],
    })
  })

  it('traduce los errores de la API a campos del formulario', () => {
    const details = [{ loc: ['body', 'content', 'items', 0, 'title'] }]
    const error = new ApiError({ status: 422, code: 'validation_error', message: '', details })
    expect(serverErrorPaths(error)).toEqual([['items', 0, 'title']])
    expect(serverErrorPaths(new Error('x'))).toEqual([])
  })
})
