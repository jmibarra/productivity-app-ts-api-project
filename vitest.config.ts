import { defineConfig } from 'vitest/config';

// Configuración de Vitest para las pruebas unitarias y de integración de la API
export default defineConfig({
  test: {
    environment: 'node',
    testTimeout: 30000,
    hookTimeout: 120000,
    fileParallelism: false,
    clearMocks: true,
  },
});
