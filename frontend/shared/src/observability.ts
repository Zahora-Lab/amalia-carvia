// Observabilidad del frontend. El resto del código solo usa estas funciones, así Sentry es un
// módulo opcional: sin él, los errores se muestran en la consola y nada más.

let initialized = false

/** Inicializa el envío de errores una sola vez (si hay proveedor configurado). */
export function initObservability(): void {
  if (initialized) return
  initialized = true
}

/** Proveedores a los que se envían los errores no previstos (cada uno devuelve un id). */
const reporters: ((error: unknown) => string | undefined)[] = []

/** Registra un error no previsto. Devuelve un identificador para mostrar al usuario. */
export function reportError(error: unknown): string | undefined {
  console.error(error)
  return reporters.map((report) => report(error)).find(Boolean)
}
