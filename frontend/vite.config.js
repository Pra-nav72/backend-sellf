import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  server:{
    proxy:{
      '/api': 'http://localhost:8000',//for all url starts with /api this string is appended as prefix
    }
  },
  plugins: [react()],
})
