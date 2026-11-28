import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configuración de Vite (servidor de desarrollo, compilación) y de Vitest (pruebas)
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './tests/setup.js'
  }
});
