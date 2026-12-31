import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'
import { api } from './server/api.ts'

export default defineConfig({
  publicDir: '../../packages/clips/media',
  // This page runs programs and writes files, so only this machine may reach it.
  server: { host: '127.0.0.1', port: 5180, strictPort: true, watch: { ignored: ['**/admin/cache/**', '**/admin/drafts/**'] } },
  plugins: [svelte(), { name: 'admin-api', configureServer: (server) => void server.middlewares.use('/api', api) }],
})
