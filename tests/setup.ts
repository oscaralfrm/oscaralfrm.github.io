import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';

// Testing Library solo limpia sola si Vitest corre con `globals: true`; acá lo hacemos explícito.
afterEach(async () => {
  if (typeof document !== 'undefined') {
    const { cleanup } = await import('@testing-library/react');
    cleanup();
  }
});
