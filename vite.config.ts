import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: '/zhongjikuaiji-liuyang/',
  plugins: [react(), tailwindcss()],
  server: {
    allowedHosts: true,
  },
})
