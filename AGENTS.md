## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Tests (obligatorio)

Cada componente, layout, página o utilidad lleva su test. Sin test no se mergea.

- Componente `.astro`: `Nombre.test.ts` al lado del componente. Se renderiza con `renderAstro()` de `tests/helpers/render-astro.ts` (Container API + jsdom).
- Isla React (`.tsx`): `Nombre.test.tsx` al lado, con `// @vitest-environment jsdom` en la primera línea, Testing Library y `user-event`.
- Páginas: los tests van en `tests/pages/` y nunca en `src/pages/`, porque Astro convierte en ruta todo lo que está en `src/pages`.
- Todo test de componente termina con `expect(await axeViolations(html)).toEqual([])`.
- Colores nuevos: van en `src/design/tokens.ts` y en `@theme` de `global.css`. `tokens.test.ts` verifica que estén sincronizados y que cumplan contraste AA.
- Antes de hacer push: `npm run verify` (astro check, tests y build).
