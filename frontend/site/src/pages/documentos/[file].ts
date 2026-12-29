import type { APIRoute, GetStaticPaths } from 'astro'
import { getBlock, getCollection } from '../../cms/content'
import { type DocumentItem, documentText, generatedDocuments } from '../../lib/documents'

/** Documentos de transparencia sin archivo adjunto, como texto (se generan al construir). */
export const getStaticPaths = (async () => {
  const block = await getBlock('nosotras.documents')
  const documents = block ? await getCollection('documents') : []
  return generatedDocuments(documents).map(({ item, fileName }) => ({
    params: { file: fileName },
    props: { item },
  }))
}) satisfies GetStaticPaths

export const GET: APIRoute<{ item: DocumentItem }> = ({ props }) =>
  new Response(documentText(props.item), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
