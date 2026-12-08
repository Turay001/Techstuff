import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  assetsInclude: ['**/*.vert', '**/*.frag', '**/*.glsl'],
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        portal: 'os-masterclass/index.html',
      },
    },
  },
})
