// @ts-check
import { defineConfig } from 'astro/config'

export default defineConfig({
  output: 'static',
  integrations: [],
  server: { port: 4321 },
  vite: {
    // Un único .env en la raíz del monorepo; solo se exponen las variables PUBLIC_.
    envDir: '../..',
    envPrefix: 'PUBLIC_',
  },
})
