# 0008 · Proyectos generados con solo los módulos necesarios

**Contexto.** Los proyectos del equipo van desde una landing estática hasta una app de gestión
con backend, roles y tareas programadas. Copiar un boilerplate completo y borrar a mano lo que
sobra deja restos (dependencias, variables, workflows) y cada proyecto acaba distinto.

**Decisión.** El boilerplate es un catálogo de módulos (`astro`, `spa`, `react`, `api`,
`supabase`, `auth`, `audit`, `jobs`, `email`, `sentry`, `e2e`, `example`) y un generador que crea
el proyecto solo con los elegidos. Cada fichero, dependencia, script, variable y paso de CI
pertenece a uno o varios módulos. Un workflow del boilerplate genera y comprueba varias
combinaciones en cada cambio; knip y deptry fallan si sobra algo.

**Consecuencias.** Un proyecto nuevo arranca sin código muerto y con documentación, CI y skills
adaptados. `boilerplate.json` registra los módulos y el commit del boilerplate usado; para añadir
un módulo más tarde, se trae desde el boilerplate (o se regenera el proyecto y se compara).
