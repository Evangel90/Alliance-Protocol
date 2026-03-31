import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
  ],
  optimizeDeps: {
    // 1. Force pre-bundling of poseidon-lite to handle its CommonJS exports correctly
    include: ['poseidon-lite'],
    // 2. Exclude @mysten/sui to avoid the "outdated sui_client.js" issue and use direct ESM
    exclude: ['@mysten/sui'],
    esbuildOptions: {
      target: 'esnext',
      supported: { 'top-level-await': true },
    },
  },
  build: {
    target: 'esnext',
  }
})
