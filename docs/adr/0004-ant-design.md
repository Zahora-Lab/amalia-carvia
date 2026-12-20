# 0004 · Ant Design como única librería de componentes

**Contexto.** Salvida mezclaba Ant Design con CSS suelto y days2fix con un design system propio.

**Decisión.** Ant Design es la única librería de componentes. Los tokens de marca viven en
`frontend/shared/src/theme.ts` y los estilos propios en CSS Modules.

**Consecuencias.** Coherencia visual y menos dependencias. Nada de Tailwind ni otras librerías
de componentes en paralelo.
