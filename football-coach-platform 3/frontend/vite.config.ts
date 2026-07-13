import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Required for GitHub Pages: the site is served from
  // https://saveerraniga.github.io/Coach-Finder/ , not the domain root.
  base: '/Coach-Finder/',
})
