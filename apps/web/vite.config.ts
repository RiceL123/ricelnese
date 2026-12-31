import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'

// public/clips is a symlink to packages/clips/media, so clips keep the plain URL <base>clips/<id>.mp4.
export default defineConfig({
  base: '/ricelnese/',
  plugins: [svelte()],
})
