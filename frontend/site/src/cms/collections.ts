import collections from '../../../../backend/app/modules/collections/collections.json'
import { emptyValues, type FieldSpec, type Values } from './catalog'

/**
 * Noticias, agenda y documentación: cada una en su tabla. Sus campos (las columnas) se definen en
 * `backend/app/modules/collections/collections.json`, que también usa la API para validar.
 */
type Collections = typeof collections
export type CollectionName = keyof Collections
export type CollectionItem<Name extends CollectionName> = { id: string } & Values<
  Collections[Name]['fields']
>

export const COLLECTION_NAMES = Object.keys(collections) as CollectionName[]

/** Campos de una colección, sin tipos literales, para recorrerlos. */
export const collectionFields = (name: CollectionName): Record<string, FieldSpec> =>
  collections[name].fields as Record<string, FieldSpec>

/** Rellena los campos que falten: lo guardado puede ser anterior a un campo nuevo. */
export function completeItem<Name extends CollectionName>(
  name: Name,
  id: string,
  content: object,
): CollectionItem<Name> {
  return { id, ...emptyValues(collectionFields(name)), ...content } as CollectionItem<Name>
}

/** El tipo que no sale en la web; su archivo va al bucket privado. */
export const INTERNAL = 'interno'
export const bucketFor = (type: string) => (type === INTERNAL ? 'cms-private' : 'cms')
