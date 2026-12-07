import { defineConfig } from 'vitest/config';

// Tests sobre el sitio ya construido (dist/). Correr después de `npm run build`.
export default defineConfig({
  test: {
    include: ['tests/dist/**/*.test.ts'],
    environment: 'node',
  },
});
