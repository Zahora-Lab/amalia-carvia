# 0007 · Biome, Husky y Conventional Commits

**Contexto.** Salvida usaba ESLint y tenía Biome en evaluación; ninguno de los proyectos tenía
hooks de git ni CI.

**Decisión.** Biome para lint y formato del frontend (un solo `biome.json`), ruff para el
backend, Husky + lint-staged para los hooks y commitlint con Conventional Commits.

**Consecuencias.** Una herramienta rápida en lugar de dos. Biome no hace lint basado en tipos:
lo cubre `tsc` estricto. Los hooks se saltan en CI, donde corren las mismas comprobaciones.
