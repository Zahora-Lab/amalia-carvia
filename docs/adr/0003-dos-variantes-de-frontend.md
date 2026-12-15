# 0003 · Dos variantes de frontend: Astro y SPA

**Contexto.** Hay proyectos pequeños o con SEO (webs, landings) y apps de gestión tras login.

**Decisión.** Dos variantes que comparten `frontend/shared`: `site` (Astro + islas React) y
`app` (React + Vite + react-router). Se elige al crear el proyecto (`npm run init-project`).
Para evitar los problemas de islas aisladas de days2fix, Supabase, la sesión y el QueryClient
son singletons de módulo y toda isla se monta dentro de `IslandRoot`.

**Consecuencias.** Un mismo código de auth, API, i18n y componentes sirve a ambas variantes.
