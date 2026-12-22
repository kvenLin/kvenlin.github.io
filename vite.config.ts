import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { journal } from './scripts/journal'

export default defineConfig({
  base: '/',
  plugins: [react(), journal()],
  server: { port: 3000, host: '127.0.0.1' },
  define: {
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
    __APP_VERSION__: JSON.stringify(process.env.npm_package_version || '2.0.0')
  }
})
