import type { APIRoute, GetStaticPaths } from 'astro'
import { DOCUMENTS } from '../../data/nosotras'
import { documentText } from '../../lib/documents'

/** Documentos de transparencia como ficheros de texto estáticos (se generan al construir). */
export const getStaticPaths = (() =>
  DOCUMENTS.map((doc) => ({
    params: { file: doc.fileName },
    props: { id: doc.id },
  }))) satisfies GetStaticPaths

export const GET: APIRoute<{ id: (typeof DOCUMENTS)[number]['id'] }> = ({ props }) =>
  new Response(documentText(props.id), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
