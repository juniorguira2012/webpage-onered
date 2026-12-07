import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
<<<<<<< HEAD
        target: 'http://localhost:3001',
        changeOrigin: true,
=======
        target: 'http://127.0.0.1:3001',
        changeOrigin: false,
>>>>>>> d5f47b2 (Nuevo banner, server, panel administrativo)
        secure: false,
      },
      // Si vas a llamar directamente a bancard o puntoagil desde Vite
      '/bancard': {
        target: 'https://mikrowisp.oneredrd.com',
        changeOrigin: true,
        secure: false,
      },
      '/puntoagil': {
        target: 'https://mikrowisp.oneredrd.com',
        changeOrigin: true,
        secure: false,
      }
    },
  },
})

// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'

// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [react()],
// })