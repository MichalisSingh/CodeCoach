import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vendor chunks: CodeMirror changes far less often than the app, so it gets its own
// chunks that stay cached between deploys. It is split in two (the core editor, and
// the language/editing extensions) to keep each chunk under Vite's 500 kB warning.
const VENDOR_CHUNKS = [
  ['codemirror', /[\\/]node_modules[\\/](@codemirror[\\/](view|state)|crelt|style-mod|w3c-keyname|@marijn)[\\/]/],
  ['codemirror-lang', /[\\/]node_modules[\\/](@codemirror|@lezer|@uiw)[\\/]/],
  // React needs its own chunk too: it's a dependency of @uiw/react-codemirror, so Rollup
  // would otherwise put it inside a CodeMirror chunk and every page would preload the editor.
  ['react', /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/],
]

// https://vite.dev/config/
export default defineConfig(({ command, isPreview }) => ({
  // Served from https://michalissingh.github.io/CodeCoach/ on GitHub Pages
  base: command === 'build' || isPreview ? '/CodeCoach/' : '/',
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          return VENDOR_CHUNKS.find(([, pattern]) => pattern.test(id))?.[0]
        },
      },
    },
  },
}))
