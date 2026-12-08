import { defineConfig, loadEnv } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'BACKEND_')

  // O Vite encaminha /api para o NestJS e remove esse prefixo.
  const proxy = {
    '/api': {
      target: env.BACKEND_URL || 'http://127.0.0.1:3000',
      changeOrigin: true,
      rewrite: (caminho) => caminho.replace(/^\/api/, ''),
    },
  }

  return {
    plugins: [svelte()],
    server: { proxy, strictPort: true },
    preview: { proxy },
  }
})
