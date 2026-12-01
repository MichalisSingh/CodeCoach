import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ command, isPreview }) => ({
  // Served from https://michalissingh.github.io/CodeCoach/ on GitHub Pages
  base: command === 'build' || isPreview ? '/CodeCoach/' : '/',
  plugins: [react()],
}))
