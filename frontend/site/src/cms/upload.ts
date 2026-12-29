import { getSupabase } from '@repo/shared/supabase'
import type { Attachment, MediaItem } from './catalog'

const BUCKET = 'cms'
const MAX_BYTES = 50 * 1024 * 1024

/** Formatos admitidos (los mismos que el bucket `cms`). Por extensión: algunos no traen tipo. */
const MEDIA_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  avif: 'image/avif',
  gif: 'image/gif',
  mp4: 'video/mp4',
  webm: 'video/webm',
}
const FILE_TYPES: Record<string, string> = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  odt: 'application/vnd.oasis.opendocument.text',
  ods: 'application/vnd.oasis.opendocument.spreadsheet',
}

const accept = (types: Record<string, string>) =>
  Object.keys(types)
    .map((extension) => `.${extension}`)
    .join(',')
export const MEDIA_ACCEPT = accept(MEDIA_TYPES)
export const FILE_ACCEPT = accept(FILE_TYPES)

export type UploadProblem = 'badType' | 'tooBig' | 'failed'

export class UploadError extends Error {
  constructor(
    readonly problem: UploadProblem,
    readonly fileName: string,
  ) {
    super(problem)
  }
}

async function upload(file: File, types: Record<string, string>) {
  const extension = file.name.split('.').at(-1)?.toLowerCase() ?? ''
  const contentType = types[extension]
  if (!contentType) throw new UploadError('badType', file.name)
  if (file.size > MAX_BYTES) throw new UploadError('tooBig', file.name)

  // Nombre propio: dos archivos llamados igual no se pisan y la dirección no revela el original.
  const path = `${crypto.randomUUID()}.${extension}`
  const bucket = getSupabase().storage.from(BUCKET)
  // Se envía como Blob para que el tipo sea el de la lista y no el que diga el navegador.
  const body = new Blob([file], { type: contentType })
  const { error } = await bucket.upload(path, body, { contentType, cacheControl: '31536000' })
  if (error) throw new UploadError('failed', file.name)
  return { url: bucket.getPublicUrl(path).data.publicUrl, contentType }
}

export async function uploadMedia(file: File): Promise<MediaItem> {
  const { url, contentType } = await upload(file, MEDIA_TYPES)
  const type = contentType.startsWith('video/') ? 'video' : 'image'
  return { type, src: url, alt: '', title: '', subtitle: '' }
}

export async function uploadAttachment(file: File): Promise<Attachment> {
  const { url } = await upload(file, FILE_TYPES)
  return { url, name: file.name.slice(-200), size: file.size }
}
