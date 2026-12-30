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
- Datos de prueba compartidos: `tests/fixtures/`. Las páginas que leen la colección se testean mockeando `astro:content` (ver `tests/pages/index.test.ts`).
- `tests/dist/` corre sobre el build (`npm run test:dist`): enlaces internos, anclas, H1 y versión en el otro idioma de cada página.
- Antes de hacer push: `npm run verify` (astro check, tests, build y test:dist).

## Proyectos (contenido)

- Un MDX por idioma, con el mismo slug: `src/content/projects/es/<slug>.mdx` y `src/content/projects/en/<slug>.mdx`.
- El esquema está en `src/content/schema.ts`. `area` y `status` son claves neutras (`ml`, `in-progress`) y sus etiquetas salen del i18n.
- En el frontmatter, `context`: 2 o 3 oraciones sobre el problema; se muestra en una tarjeta debajo del zorro, antes de la fase 1.
- El cuerpo sigue las 6 fases del análisis de datos (Google): `## 1. Preguntar`, `## 2. Preparar`, `## 3. Procesar`, `## 4. Analizar`, `## 5. Compartir`, `## 6. Actuar` (en inglés: Ask, Prepare, Process, Analyze, Share, Act). Las notas van con `<Callout>`; si está en curso, `<Callout tone="progress">`.
- Código: `<NotebookWindow>` (de `src/components/ui`) con `code` (y `output` si la celda tiene salida) copiados del repo en `src/data/code/<slug>.ts`, con su test. `lang` resalta Python (por defecto), SQL o JavaScript.
- Imágenes del caso: en `src/assets/projects/<slug>/`, con sintaxis Markdown y texto alternativo descriptivo.
- Gráficos: `<BarChart>` y `<DotPlot>` (de `src/components/charts`) se importan en el propio MDX, siempre con `client:visible`. Sus datos viven en `src/data/charts/<slug>.ts`, copiados de las salidas del notebook y con su test de consistencia. Cada gráfico lleva título con la conclusión, resumen, fuente y tabla de datos.
- Colores de gráficos: `chartSeries` y `chartInk` en `tokens.ts`. Una paleta nueva se valida antes con el script del skill dataviz.
- Proyecto en equipo: `teamSize` en el frontmatter es opcional (muestra "Equipo N personas"). Oscar decide si se menciona; en Petróleo y gas no se menciona (el detalle está en el repo).
- No se inventan métricas: cada número tiene que venir del CV, del notebook o de la fuente del dataset.
