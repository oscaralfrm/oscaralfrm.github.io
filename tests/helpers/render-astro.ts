import { experimental_AstroContainer as AstroContainer, type ContainerRenderOptions } from 'astro/container';
import { loadRenderers } from 'astro:container';
import { getContainerRenderer as reactContainerRenderer } from '@astrojs/react/container-renderer';
import { JSDOM } from 'jsdom';
import axe from 'axe-core';

type AstroComponent = Parameters<AstroContainer['renderToString']>[0];

let containerPromise: Promise<AstroContainer> | undefined;

function getContainer() {
  containerPromise ??= (async () => {
    const renderers = await loadRenderers([reactContainerRenderer()]);
    return AstroContainer.create({ renderers });
  })();
  return containerPromise;
}

const isFullDocument = (html: string) => /^\s*(<!doctype|<html)/i.test(html);

/** Envuelve un fragmento en un documento mínimo y válido para que axe lo evalúe en contexto. */
function toDocument(html: string) {
  return isFullDocument(html)
    ? html
    : `<!doctype html><html lang="es"><head><title>Test</title></head><body><main>${html}</main></body></html>`;
}

/**
 * Renderiza un componente .astro a HTML (Container API) y lo parsea con jsdom.
 * Devuelve el HTML crudo, el `document` y `root` (el <main> que envuelve un fragmento, o <body> si es una página).
 */
export async function renderAstro(Component: AstroComponent, options: ContainerRenderOptions = {}) {
  const container = await getContainer();
  const html = await container.renderToString(Component, options);
  const { window } = new JSDOM(toDocument(html));
  const document = window.document;
  const root = (isFullDocument(html) ? document.body : document.querySelector('main')) as HTMLElement;
  return { html, document, root };
}

/**
 * Corre axe-core (reglas WCAG 2.1 A/AA) sobre el HTML y devuelve las violaciones en un formato legible.
 * `color-contrast` se desactiva porque jsdom no calcula estilos; el contraste se cubre en tokens.test.ts.
 */
export async function axeViolations(html: string) {
  const dom = new JSDOM(toDocument(html), { runScripts: 'outside-only' });
  dom.window.eval(axe.source);
  const results = await (dom.window as unknown as { axe: typeof axe }).axe.run(dom.window.document, {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
    rules: { 'color-contrast': { enabled: false } },
  });
  dom.window.close();
  return results.violations.map((v) => ({
    id: v.id,
    help: v.help,
    nodes: v.nodes.map((n) => n.html),
  }));
}
