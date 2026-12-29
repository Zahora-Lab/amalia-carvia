import { beforeEach, describe, expect, it, vi } from 'vitest'

const { upload, createSignedUrl } = vi.hoisted(() => ({
  upload: vi.fn(),
  createSignedUrl: vi.fn(),
}))
vi.mock('@repo/shared/supabase', () => ({
  getSupabase: () => ({
    storage: {
      from: () => ({
        upload,
        createSignedUrl,
        getPublicUrl: (path: string) => ({ data: { publicUrl: `https://x.test/${path}` } }),
      }),
    },
  }),
}))

import { attachmentUrl, uploadAttachment, uploadMedia } from './upload'

describe('subida de archivos', () => {
  beforeEach(() => upload.mockReset().mockResolvedValue({ error: null }))

  it('sube con un nombre propio y distingue foto de vídeo', async () => {
    const photo = await uploadMedia(new File(['a'], 'Mi Foto.JPG'))
    expect(photo).toMatchObject({ type: 'image', alt: '' })
    expect(photo.src).toMatch(/^https:\/\/x\.test\/[0-9a-f-]{36}\.jpg$/)
    expect((await uploadMedia(new File(['a'], 'v.mp4'))).type).toBe('video')
  })

  it('conserva el nombre original de los adjuntos', async () => {
    expect(await uploadAttachment(new File(['abc'], 'Acta.pdf'), 'cms-private')).toMatchObject({
      bucket: 'cms-private',
      name: 'Acta.pdf',
      size: 3,
    })
  })

  it('rechaza formatos no admitidos sin subir nada', async () => {
    const problem = { problem: 'badType', fileName: 'x.svg' }
    await expect(uploadMedia(new File(['a'], 'x.svg'))).rejects.toMatchObject(problem)
    await expect(uploadAttachment(new File(['a'], 'x.html'), 'cms')).rejects.toThrow()
    expect(upload).not.toHaveBeenCalled()
  })

  it('los internos se abren con una dirección firmada', async () => {
    createSignedUrl.mockResolvedValue({
      data: { signedUrl: 'https://x.test/firmada' },
      error: null,
    })
    const file = { path: 'a.pdf', name: 'a.pdf', size: 1 }
    expect(await attachmentUrl({ ...file, bucket: 'cms-private' })).toBe('https://x.test/firmada')
    expect(await attachmentUrl({ ...file, bucket: 'cms' })).toBe('https://x.test/a.pdf')
  })

  it('avisa si el servidor la rechaza', async () => {
    upload.mockResolvedValueOnce({ error: new Error('403') })
    await expect(uploadMedia(new File(['a'], 'a.png'))).rejects.toMatchObject({ problem: 'failed' })
  })
})
