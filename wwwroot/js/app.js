import { settimane, tutteLeLezioni, carte, glossario } from '/js/corso.js';
import { h } from '/js/dom.js';

// Data locale, non UTC: dopo mezzanotte deve contare il giorno di chi studia.
const nomeSettimana = s => s.n ? `Settimana ${s.n}` : 'Introduzione';
const giorno = (piu = 0) => { const d = new Date(); d.setDate(d.getDate() + piu); return d.toLocaleDateString('sv-SE'); };

/* ---------- progresso ---------- */
// Se il server offre l'API, il progresso sta in un file sul server. Se non la offre (sito statico, o server condiviso)
// sta in questo browser. Un errore di rete non conta come "non la offre": va segnalato, non aggirato.
const CHIAVE = 'progresso';
let stato = { lezioni: {}, carte: {} };
let nelBrowser = false;
async function leggi() {
  if (!nelBrowser) {
    const r = await fetch('/api/progresso');
    // Molti hosting statici rispondono a un indirizzo sconosciuto con una pagina HTML e stato 200.
    const json = r.headers.get('Content-Type')?.includes('application/json');
    if (r.ok && json) return r.json();
    if (r.status !== 404 && !r.ok) throw new Error(`progresso non leggibile (${r.status})`);
    nelBrowser = true;
  }
  return JSON.parse(localStorage.getItem(CHIAVE) ?? '{}');
}
async function scrivi() {
  if (nelBrowser) return localStorage.setItem(CHIAVE, JSON.stringify(stato));
  const r = await fetch('/api/progresso', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(stato) });
  if (!r.ok) throw new Error(`salvataggio rifiutato (${r.status})`);
}
async function carica() { stato = { lezioni: {}, carte: {}, ...await leggi() }; }
let coda = Promise.resolve();
function salva(modifica) {
  // In coda: due clic ravvicinati non devono sovrascriversi.
  coda = coda.then(async () => {
    try {
      await carica(); // rileggo prima di scrivere: un'altra scheda può averlo cambiato
      modifica();
      await scrivi();
    } catch (e) {
      console.error(e);
      avvisa('Il progresso non è stato salvato: controlla che il sito sia ancora raggiungibile.');
    }
    menu();
  });
  return coda;
}
function avvisa(testo) {
  let a = document.querySelector('.foglio > .avviso');
  if (!a) document.querySelector('.foglio').prepend(a = h('p', { class: 'avviso', role: 'alert' }));
  a.textContent = testo;
}
const lezione = id => (stato.lezioni[id] ??= {});
const completata = id => !!stato.lezioni[id]?.completata;
const carteDaFare = () => carte.filter(c => completata(c.lezione) && (stato.carte[c.id]?.prossima ?? '') <= giorno());

/* ---------- menu laterale ---------- */
function voce(url, testo, { segno = '', classe = '', conto } = {}) {
  const qui = location.pathname === url || (url === '/' && location.pathname === '/index.html');
  return h('li', {}, h('a', { href: url, class: `voce ${classe}`, 'aria-current': qui && 'page' },
    segno && h('span', { class: 'segno', 'aria-hidden': 'true' }, segno), h('span', {}, testo),
    conto ? h('span', { class: 'conto', 'aria-label': `${conto} da ripassare` }, String(conto)) : null));
}
function menu() {
  const lato = document.querySelector('.lato');
  const scelta = localStorage.getItem('tema') ?? 'auto';
  const tema = h('select', { onchange: e => { localStorage.setItem('tema', e.target.value); window.applicaTema(); } },
    [['auto', 'come Windows'], ['chiaro', 'chiaro'], ['scuro', 'scuro']].map(([v, t]) => h('option', { value: v, selected: v === scelta }, t)));
  lato.replaceChildren(
    h('a', { class: 'marca', href: '/' }, 'Under the Hood'),
    h('button', { class: 'apri-menu', type: 'button', 'aria-expanded': String(lato.classList.contains('aperto')),
      onclick: e => e.currentTarget.setAttribute('aria-expanded', String(lato.classList.toggle('aperto'))) }, 'Menu'),
    h('nav', { class: 'menu', 'aria-label': 'Corso' },
      h('ul', {}, voce('/', 'Mappa del corso'), voce('/ripasso.html', 'Ripasso', { conto: carteDaFare().length }), voce('/glossario.html', 'Glossario')),
      settimane.filter(s => s.lezioni).flatMap(s => [
        h('p', { class: 'gruppo' }, s.n ? `${nomeSettimana(s)}: ${s.titolo}` : nomeSettimana(s)),
        h('ul', {}, s.lezioni.map(l => voce(l.url, l.titolo, completata(l.id) ? { segno: '✓', classe: 'fatto' } : { segno: l.id.endsWith('lab') ? 'L' : l.id.split('.')[1] })))
      ]),
      h('label', { class: 'tema' }, 'Tema', tema),
      nelBrowser && h('p', { class: 'gruppo' }, 'I tuoi progressi sono salvati solo in questo browser.')));
}

/* ---------- codice colorato ---------- */
const chiavi = {
  csharp: 'abstract as base bool break case catch class const continue decimal default do double else enum false finally float for foreach if in int interface internal is long namespace new null object out override params private protected public readonly record ref return sealed static string struct switch this throw true try using var void while yield',
  sql: 'SELECT FROM JOIN ON GROUP BY SUM AS WHERE ORDER INSERT INTO VALUES UPDATE STATISTICS CREATE TABLE AND OR'
};
function colora(el) {
  const lingua = [...el.classList].find(c => c.startsWith('language-'))?.slice(9);
  if (!chiavi[lingua]) return;
  const parole = new Set(chiavi[lingua].split(' '));
  const commento = lingua === 'sql' ? '--[^\\n]*' : '\\/\\/[^\\n]*';
  const pezzi = new RegExp(`(${commento})|("(?:[^"\\\\\\n]|\\\\.)*")|(\\b\\d[\\d_.]*\\b)|([A-Za-z_]\\w*)`, 'g');
  const testo = el.textContent, nuovi = [];
  let fine = 0;
  for (const m of testo.matchAll(pezzi)) {
    const classe = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'm' : parole.has(m[4]) ? 'k' : null;
    if (!classe) continue;
    nuovi.push(testo.slice(fine, m.index), h('span', { class: classe }, m[0]));
    fine = m.index + m[0].length;
  }
  el.replaceChildren(...nuovi, testo.slice(fine));
}

/* ---------- formule ---------- */
function formule(el) {
  window.renderMathInElement(el, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false });
}

/* ---------- quiz ---------- */
// Ogni domanda: d = testo, o = opzioni, g = indice della giusta, p = perché è giusta, a = indizio se si sbaglia.
function quiz(contenitore, id, domande) {
  domande.forEach((q, i) => {
    const perche = h('div', { class: 'perche', 'aria-live': 'polite' });
    const opzioni = q.o.map((testo, j) => h('label', {},
      h('input', { type: 'radio', name: `q${i}`, value: j, onchange: () => { mostra(j); salva(() => { (lezione(id).quiz ??= {})[i] = j; }); } }),
      h('span', {}, testo)));
    function mostra(scelta) {
      const ok = scelta === q.g;
      opzioni.forEach((o, j) => {
        o.className = j !== scelta ? '' : ok ? 'giusta' : 'sbagliata';
        o.querySelector('input').checked = j === scelta;
      });
      perche.replaceChildren(h('b', { class: ok ? 'si' : 'no' }, ok ? '✓ Giusto. ' : '✗ Non è questa. '), ok ? q.p : q.a);
      formule(perche);
    }
    const campo = h('fieldset', {}, h('legend', {}, `${i + 1}. ${q.d}`), h('div', {}, opzioni), perche);
    contenitore.append(campo);
    formule(campo);
    const data = stato.lezioni[id]?.quiz?.[i];
    if (data != null) mostra(data);
  });
}

/* ---------- pagina di lezione ---------- */
async function paginaLezione(foglio) {
  const id = foglio.dataset.lezione;
  const indice = tutteLeLezioni.findIndex(l => l.id === id);
  const l = tutteLeLezioni[indice], s = settimane.find(x => x.lezioni?.includes(l));
  foglio.querySelector('.dove').textContent = `${nomeSettimana(s)}, ${id.endsWith('lab') ? 'laboratorio' : 'lezione ' + id.split('.')[1]} · circa ${l.minuti} minuti`;

  foglio.querySelectorAll('a.g').forEach(a => {
    const v = glossario[a.dataset.k];
    if (!v) return console.error('Voce di glossario mancante:', a.dataset.k);
    a.href = `/glossario.html#${a.dataset.k}`; a.title = v[2];
  });

  const dati = foglio.querySelector('script.domande');
  if (dati) quiz(foglio.querySelector('.quiz'), id, JSON.parse(dati.textContent));

  const prossima = tutteLeLezioni[indice + 1];
  const chiusura = h('div', { class: 'chiusura' });
  const disegna = () => chiusura.replaceChildren(
    h('button', { type: 'button', class: completata(id) ? '' : 'forte', onclick: async () => {
      await salva(() => { const x = lezione(id); if (x.completata) delete x.completata; else x.completata = giorno(); });
      disegna();
    } }, completata(id) ? '✓ Completata (annulla)' : 'Segna come completata'),
    prossima ? h('a', { class: `bottone ${completata(id) ? 'forte' : ''}`, href: prossima.url }, 'Vai alla prossima')
             : h('a', { class: 'bottone', href: '/' }, 'Torna alla mappa'));
  disegna();
  foglio.append(chiusura);

  const figure = [...foglio.querySelectorAll('[data-fig]')];
  if (figure.length) {
    const modulo = await import(`/js/figure-${String(s.n).padStart(2, '0')}.js`);
    for (const f of figure) modulo.figure[f.dataset.fig](f);
  }
}

/* ---------- home ---------- */
function paginaHome(foglio) {
  const fatte = tutteLeLezioni.filter(l => completata(l.id)).length;
  const prossima = tutteLeLezioni.find(l => !completata(l.id));
  const daFare = carteDaFare().length;
  foglio.querySelector('.azioni').append(...[
    prossima ? h('a', { class: 'bottone forte', href: prossima.url }, fatte ? 'Riprendi dalla prossima lezione' : 'Comincia dalla prima lezione') : h('span', {}, 'Hai finito tutte le lezioni disponibili.'),
    daFare ? h('a', { class: 'bottone', href: '/ripasso.html' }, `Ripassa ${daFare} ${daFare === 1 ? 'carta' : 'carte'}`) : null].filter(Boolean));
  foglio.querySelector('.mappa-corso').append(...settimane.map(s => {
    const tot = s.lezioni?.length ?? 0, ok = s.lezioni?.filter(l => completata(l.id)).length ?? 0;
    return h('li', { class: s.lezioni && 'aperta' }, h('div', { class: 'num' }, String(s.n)), h('div', {},
      h('h2', {}, s.titolo + (s.facoltativa ? ' (facoltativa)' : '')), h('p', {}, s.domanda),
      s.lezioni
        ? [h('div', { class: 'barra', role: 'progressbar', 'aria-label': nomeSettimana(s), 'aria-valuemin': 0, 'aria-valuemax': tot, 'aria-valuenow': ok }, h('div', { style: `width:${100 * ok / tot}%` })),
           h('ul', {}, s.lezioni.map(l => h('li', {}, h('span', { class: 'segno' }, completata(l.id) ? '✓' : ''), h('a', { href: l.url }, l.titolo), h('span', { class: 'min' }, `${l.minuti} min`))))]
        : h('p', {}, `In preparazione. Laboratorio: ${s.laboratorio}.`)));
  }));
}

/* ---------- ripasso a intervalli crescenti ---------- */
const intervalli = [1, 3, 7, 16, 35, 70];
function paginaRipasso(foglio) {
  const posto = foglio.querySelector('.posto');
  const daFare = carteDaFare(), totale = daFare.length;
  function avanti() {
    const c = daFare[0];
    if (!c) {
      const prossime = carte.filter(x => completata(x.lezione)).map(x => stato.carte[x.id]?.prossima).filter(Boolean).sort();
      posto.replaceChildren(h('p', {}, totale ? 'Finito per oggi. ' : 'Oggi non c’è niente da ripassare. ',
        prossime[0] ? `Prossimo ripasso: ${new Date(prossime[0] + 'T12:00').toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })}.`
                    : 'Le carte compaiono quando segni una lezione come completata.'));
      return;
    }
    const esito = async sapevo => {
      await salva(() => {
        const livello = sapevo ? Math.min((stato.carte[c.id]?.livello ?? -1) + 1, intervalli.length - 1) : 0;
        stato.carte[c.id] = { livello, prossima: giorno(intervalli[livello]) };
      });
      daFare.shift(); avanti();
    };
    const risposta = h('div', { hidden: true }, h('p', {}, c.r), h('div', { class: 'gruppo-bottoni' },
      h('button', { type: 'button', onclick: () => esito(false) }, 'Non la sapevo'), h('button', { type: 'button', class: 'forte', onclick: () => esito(true) }, 'La sapevo')));
    const scopri = h('button', { type: 'button', class: 'forte', onclick: () => { risposta.hidden = false; scopri.remove(); risposta.querySelector('.forte').focus(); } }, 'Mostra la risposta');
    posto.replaceChildren(h('p', { class: 'sotto-titolo' }, `${totale - daFare.length + 1} di ${totale} · lezione ${c.lezione}`),
      h('div', { class: 'carta' }, h('p', { class: 'domanda' }, c.d), scopri, risposta));
  }
  avanti();
}

/* ---------- glossario ---------- */
function paginaGlossario(foglio) {
  const voci = Object.entries(glossario).sort((a, b) => a[1][0].localeCompare(b[1][0], 'it'));
  const righe = voci.map(([k, [t, en, d, lez]]) => h('div', { id: k }, h('dt', {}, t, ' ', h('small', {}, en)),
    h('dd', {}, d, ' ', h('a', { href: tutteLeLezioni.find(l => l.id === lez).url }, `Lezione ${lez}`))));
  foglio.querySelector('.glossario').append(...righe);
  foglio.querySelector('input[type="search"]').addEventListener('input', e => {
    const cerca = e.target.value.trim().toLowerCase();
    righe.forEach(r => { r.hidden = !r.textContent.toLowerCase().includes(cerca); });
  });
  if (location.hash) location.replace(location.hash); // le voci nascono ora: ripeto il salto, così vale anche :target
}

/* ---------- avvio ---------- */
const foglio = document.querySelector('.foglio');
foglio.querySelectorAll('pre code').forEach(colora);
formule(foglio);
try { await carica(); } catch (e) { console.error(e); avvisa('Non riesco a leggere il progresso salvato: controlla che il sito sia ancora raggiungibile.'); }
menu();
if (foglio.dataset.lezione) await paginaLezione(foglio);
else ({ home: paginaHome, ripasso: paginaRipasso, glossario: paginaGlossario })[foglio.dataset.pagina]?.(foglio);
