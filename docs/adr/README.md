# Decisiones de arquitectura (ADR)

Una decisión por fichero, numerada: contexto, decisión y consecuencias, en pocas líneas.
Se escriben cuando se toma una decisión difícil de revertir o que alguien podría cuestionar.

| ADR | Decisión |
| --- | --- |
| [0001](0001-supabase-como-base.md) | Supabase como base, con acceso a datos portable |
| [0002](0002-fastapi.md) | FastAPI para la API |
| [0003](0003-dos-variantes-de-frontend.md) | Astro para webs y SPA para apps |
| [0004](0004-ant-design.md) | Ant Design como única librería de componentes |
| [0005](0005-auth-jwt-local-y-roles-en-app-metadata.md) | JWT verificado en local y roles en `app_metadata` |
| [0007](0007-biome-y-husky.md) | Biome, Husky y Conventional Commits |
| [0008](0008-boilerplate-modular.md) | Proyectos generados con solo los módulos necesarios |
| [0009](0009-web-desde-ai-studio-con-tailwind.md) | ~~Islas React con Tailwind (diseño de AI Studio), sin Ant Design~~ (sustituido por 0010) |
| [0010](0010-astro-puro-y-formularios-con-ant-design.md) | Astro puro para el contenido y Ant Design solo en formularios |
| [0011](0011-cms-propio-por-bloques.md) | CMS propio por bloques, con la web estática |
