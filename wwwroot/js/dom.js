/* Crea un elemento: h('p', { class: 'nota', onclick: f }, 'testo', altroElemento) */
export function h(tag, attr = {}, ...figli) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attr)) {
    if (v === false || v == null) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...figli.flat(Infinity).filter(f => f != null && f !== false));
  return e;
}
