// Caricato nell'head, prima della pagina: così il tema giusto c'è già al primo disegno.
const scuroSistema = matchMedia('(prefers-color-scheme: dark)');
function applicaTema() {
  const scelta = localStorage.getItem('tema') ?? 'auto';
  document.documentElement.dataset.tema = scelta === 'auto' ? (scuroSistema.matches ? 'scuro' : 'chiaro') : scelta;
  dispatchEvent(new Event('tema'));
}
applicaTema();
scuroSistema.addEventListener('change', applicaTema);
