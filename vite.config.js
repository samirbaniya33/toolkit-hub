import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { pdfAssets } from './scripts/vite-pdf-assets'
import { internetSpeedEndpoint } from './scripts/vite-internet-speed'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), pdfAssets(), internetSpeedEndpoint()],
  optimizeDeps: {
    include: ['libheif-js/wasm-bundle.js', 'utif', 'gifuct-js', 'mediabunny'],
  },
})
