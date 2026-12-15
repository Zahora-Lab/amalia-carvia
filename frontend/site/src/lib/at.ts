/** Elemento de una lista que sabemos que existe (datos estáticos de la web). */
export function at<T>(list: readonly T[], index: number): T {
  const item = list[index]
  if (item === undefined) {
    throw new Error(`Índice ${index} fuera de rango (${list.length} elementos)`)
  }
  return item
}
