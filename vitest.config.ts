/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

// getViteConfig carga la config de Astro, así Vitest puede compilar .astro y usar módulos virtuales.
// Entorno por defecto: node (componentes .astro vía Container API).
// Los tests de islas React declaran `// @vitest-environment jsdom` al inicio del archivo.
export default getViteConfig({
  test: {
    include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.test.{ts,tsx}'],
    setupFiles: ['./tests/setup.ts'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx,astro}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/env.d.ts'],
    },
  },
});
