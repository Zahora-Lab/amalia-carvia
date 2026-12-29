import { ApiError } from '@repo/shared/api'

/** Quita los párrafos vacíos que quedan al dejar varias líneas en blanco. */
export function cleanContent(content: Record<string, unknown>): Record<string, unknown> {
  const clean = (fields: Record<string, unknown>) =>
    Array.isArray(fields.paragraphs)
      ? {
          ...fields,
          paragraphs: fields.paragraphs.map((text) => String(text).trim()).filter(Boolean),
        }
      : fields
  return Array.isArray(content.items)
    ? { ...clean(content), items: content.items.map(clean) }
    : clean(content)
}

/** Campos que ha rechazado la API: `["body", "content", "items", 0, "title"]` → la ruta del campo. */
export function serverErrorPaths(error: unknown): (string | number)[][] {
  if (!(error instanceof ApiError) || error.status !== 422 || !Array.isArray(error.details)) {
    return []
  }
  return error.details
    .map((detail: { loc?: (string | number)[] }) => detail.loc?.slice(2) ?? [])
    .filter((path) => path.length > 0)
}

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso))

/** Hoy como `AAAA-MM-DD`, en la hora local. */
export const today = () => new Intl.DateTimeFormat('sv').format(new Date())
