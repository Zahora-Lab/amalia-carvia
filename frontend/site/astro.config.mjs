// @ts-check
import react from '@astrojs/react'
import { defineConfig } from 'astro/config'

export default defineConfig({
  output: 'static',
  trailingSlash: 'ignore',
  // Con 'class', un `class` que el padre pasa a un componente lleva su ámbito: sus estilos le llegan.
  scopedStyleStrategy: 'class',
  integrations: [react()],
  server: { port: 4321 },
  vite: {
    // React se sirve en CJS; sin preempaquetar, el navegador no ve `createRoot` y las islas no hidratan.
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
      ],
    },
    // Un único .env en la raíz del monorepo; solo se exponen las variables PUBLIC_.
    envDir: '../..',
    envPrefix: 'PUBLIC_',
  },
})
