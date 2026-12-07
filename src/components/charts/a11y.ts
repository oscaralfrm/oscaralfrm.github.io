/**
 * Observable Plot pone `aria-label` en cada <g> interno ("bar", "x-axis tick", …): ARIA no lo permite
 * en elementos sin rol y axe lo marca. Dejamos un solo nombre accesible —el del <svg role="img">— y
 * movemos esas etiquetas a `data-mark`, útiles para estilos y tests.
 */
export function finalizeChartA11y(svg: Element) {
  svg.setAttribute('role', 'img');
  svg.querySelectorAll('[aria-label]').forEach((node) => {
    node.setAttribute('data-mark', node.getAttribute('aria-label')!);
    node.removeAttribute('aria-label');
  });
  svg.querySelectorAll('[aria-description]').forEach((node) => node.removeAttribute('aria-description'));
  return svg;
}
