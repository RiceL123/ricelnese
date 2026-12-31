import adapter from '@sveltejs/adapter-static'
import { sveltekit } from '@sveltejs/kit/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    sveltekit({
      compilerOptions: { runes: true },
      // GitHub Pages serves 404.html for any page that does not exist.
      adapter: adapter({ fallback: '404.html' }),
      paths: { origin: 'https://ricel123.github.io', base: '/ricelnese' },
    }),
  ],
})
