// Figure della settimana 1. I dati sono inventati: tempo di una query (ms) in funzione delle righe lette (migliaia).
import { h } from '/js/dom.js';
import { Grafico, casuale, fmt, cursore, spunta, bottone, scelta, letture, legenda, comandi, monta, animazione } from '/js/viz.js';

const C = { dati: 'var(--testo)', modello: 'var(--modello)', errore: 'var(--errore)', confronto: 'var(--confronto)' };
const unaCifra = v => Math.round(v * 10) / 10;

export function generaDati(n, seme) {
  const c = casuale(seme);
  return Array.from({ length: n }, () => { const x = 2 + 46 * c.u(); return [unaCifra(x), unaCifra(Math.max(3, 20 + 3 * x + 14 * c.normale()))]; });
}
const dati = generaDati(24, 7);

const media = v => v.reduce((a, b) => a + b, 0) / v.length;
const mse = (d, w, b) => media(d.map(([x, y]) => (w * x + b - y) ** 2));
const mae = (d, w, b) => media(d.map(([x, y]) => Math.abs(w * x + b - y)));
/* Minimi quadrati: la soluzione esatta, che con una retta si può calcolare direttamente. */
export function migliore(d) {
  const mx = media(d.map(p => p[0])), my = media(d.map(p => p[1]));
  const w = d.reduce((a, [x, y]) => a + (x - mx) * (y - my), 0) / d.reduce((a, [x]) => a + (x - mx) ** 2, 0);
  return { w, b: my - w * mx };
}
/* Retta con il minimo errore assoluto: passa sempre per due dei punti, quindi le provo tutte. */
function miglioreMae(d) {
  let top = { e: Infinity };
  for (let i = 0; i < d.length; i++) for (let j = i + 1; j < d.length; j++) {
    if (d[i][0] === d[j][0]) continue;
    const w = (d[j][1] - d[i][1]) / (d[j][0] - d[i][0]), b = d[i][1] - w * d[i][0], e = mae(d, w, b);
    if (e < top.e) top = { w, b, e };
  }
  return top;
}
function gradiente(d, w, b) {
  let dw = 0, db = 0;
  for (const [x, y] of d) { const e = w * x + b - y; dw += 2 * e * x; db += 2 * e; }
  return [dw / d.length, db / d.length];
}
/* L'MSE di una retta è un paraboloide: con cinque medie si calcola in un attimo in ogni punto della mappa. */
function superficie(d) {
  const xx = media(d.map(([x]) => x * x)), x1 = media(d.map(([x]) => x)), y1 = media(d.map(([, y]) => y));
  const xy = media(d.map(([x, y]) => x * y)), yy = media(d.map(([, y]) => y * y));
  return (w, b) => w * w * xx + 2 * w * b * x1 + b * b - 2 * w * xy - 2 * b * y1 + yy;
}
const livelli = min => [1.05, 1.3, 2, 4, 9, 20, 45].map(k => k * min);
const tipQuery = d => `${fmt(d[0], 1)} mila righe: ${fmt(d[1], 1)} ms`;
const assiQuery = { xNome: 'righe lette (migliaia)', yNome: 'tempo (ms)' };
const retta = (w, b, x = [0, 50]) => x.map(v => [v, w * v + b]);

/* ---------- 1.1: regola la retta a mano ---------- */
function figRetta(fig) {
  let w = 1, b = 90, errori = true, record = Infinity;
  const g = new Grafico(document.createElement('div'), { ...assiQuery, x: [0, 50], y: [0, 200], descrizione: 'Tempi di 24 query e la retta che prova a prevederli' });
  const cw = cursore('Peso w (ms ogni mille righe)', { min: -1, max: 7, passo: .05, valore: w, cambia: v => { w = v; disegna(); } });
  const cb = cursore('Bias b (ms con zero righe)', { min: -40, max: 120, passo: 1, valore: b, mostra: v => fmt(v, 0), cambia: v => { b = v; disegna(); } });
  const l = letture('MSE, l’errore da ridurre', 'Il tuo record', 'Errore medio in ms');
  const msg = h('p', { class: 'messaggio', 'aria-live': 'polite' });
  const top = migliore(dati), minimo = mse(dati, top.w, top.b);
  function disegna() {
    const e = mse(dati, w, b);
    record = Math.min(record, e);
    g.set('errori', errori && { tipo: 'segmenti', dati: dati.map(([x, y]) => [x, y, x, w * x + b]), colore: C.errore })
      .set('modello', { tipo: 'linea', dati: retta(w, b), colore: C.modello })
      .set('dati', { tipo: 'punti', dati, colore: C.dati, tip: d => `${tipQuery(d)}, previsti ${fmt(w * d[0] + b, 1)}` }).disegna();
    l.scrivi(fmt(e, 0), fmt(record, 0), fmt(mae(dati, w, b), 1));
    msg.textContent = e < minimo * 1.02 ? `Sei praticamente al minimo possibile, che è ${fmt(minimo, 0)}. Non si può arrivare a zero: i punti non stanno su una retta.`
      : e < minimo * 1.5 ? 'Ci sei vicino. Prova a spostare un cursore alla volta, di poco.' : '';
  }
  monta(fig, comandi(cw.el, cb.el), legenda(['query osservate', C.dati, 'p'], ['previsione del modello', C.modello], ['errore', C.errore]), g.box, l, msg,
    comandi(spunta('Mostra gli errori', true, v => { errori = v; disegna(); }),
      bottone('Mostra la retta migliore', () => { w = cw.valore = Math.round(top.w * 20) / 20; b = cb.valore = Math.round(top.b); disegna(); })));
  disegna();
}

/* ---------- 1.1: l'effetto di un outlier ---------- */
function figOutlier(fig) {
  const g = new Grafico(document.createElement('div'), { ...assiQuery, x: [0, 50], y: [0, 600], descrizione: 'Due rette, una che minimizza MSE e una che minimizza MAE, con un punto anomalo regolabile' });
  let y = 140;
  const l = letture('Retta MSE: previsione a 45 mila righe', 'Retta MAE: previsione a 45 mila righe');
  function disegna() {
    const d = [...dati, [42, y]], q = migliore(d), a = miglioreMae(d);
    const inMezzo = y < 215; // finché è fra gli altri punti, l'etichetta sta sopra e non di lato
    g.set('a', { tipo: 'linea', dati: retta(a.w, a.b), colore: C.confronto })
      .set('q', { tipo: 'linea', dati: retta(q.w, q.b), colore: C.modello })
      .set('dati', { tipo: 'punti', dati, colore: C.dati, tip: tipQuery })
      .set('o', { tipo: 'punti', dati: [[42, y]], colore: C.errore, r: 7, tip: tipQuery })
      .set('t', { tipo: 'testo', x: 42, y, testo: 'query bloccata da un lock', ...(inMezzo ? { dy: -34, ancora: 'middle' } : { dx: -13, dy: 5, ancora: 'end' }) }).disegna();
    l.scrivi(`${fmt(q.w * 45 + q.b, 0)} ms`, `${fmt(a.w * 45 + a.b, 0)} ms`);
  }
  const c = cursore('Durata della query bloccata', { min: 140, max: 580, passo: 5, valore: y, mostra: v => `${fmt(v, 0)} ms`, cambia: v => { y = v; disegna(); } });
  monta(fig, comandi(c.el), legenda(['minimizza MSE', C.modello], ['minimizza MAE', C.confronto], ['outlier', C.errore, 'p']), g.box, l);
  disegna();
}

/* ---------- 1.2: secante, tangente, derivata ---------- */
function figDerivata(fig) {
  const b = 20, f = w => mse(dati, w, b), der = w => gradiente(dati, w, b)[0];
  let w = 0.5, e = 1.5;
  const curva = Array.from({ length: 121 }, (_, i) => { const v = -1 + i * 8 / 120; return [v, f(v)]; });
  const g = new Grafico(document.createElement('div'), { x: [-1, 7], y: [0, 16000], xNome: 'peso w (con b fermo a 20)', yNome: 'loss (MSE)', descrizione: 'La loss in funzione del peso, con la retta che ne misura la pendenza' });
  const l = letture('Pendenza misurata con h', 'Derivata esatta');
  const msg = h('p', { class: 'messaggio' });
  const passo = () => 10 ** e / 10; // h va da 3 circa a 0,001
  const cw = cursore('Peso w', { min: -1, max: 7, passo: .05, valore: w, cambia: v => { w = v; disegna(); } });
  const ch = cursore('Distanza h fra i due punti', { min: -2, max: 1.5, passo: .05, valore: e, mostra: v => fmt(10 ** v / 10, 3), cambia: v => { e = v; disegna(); } });
  function disegna() {
    const k = passo(), m = (f(w + k) - f(w)) / k, d = der(w);
    g.set('curva', { tipo: 'linea', dati: curva, colore: C.modello, tip: p => `w = ${fmt(p[0])}: loss ${fmt(p[1], 0)}` })
      .set('sec', { tipo: 'linea', dati: [-1, 7].map(v => [v, f(w) + m * (v - w)]), colore: C.errore })
      .set('p2', { tipo: 'punti', dati: [[w + k, f(w + k)]], colore: C.errore, r: 6 })
      .set('p1', { tipo: 'maniglia', x: w, y: f(w), colore: C.dati, sposta: x => { w = cw.valore = Math.max(-1, Math.min(7, x)); w = cw.valore; disegna(); } }).disegna();
    l.scrivi(fmt(m, 0), fmt(d, 0));
    msg.textContent = Math.abs(d) < 60 ? 'Qui la curva è quasi piatta: sei vicino al minimo.'
      : `Derivata ${d < 0 ? 'negativa: aumentando w la loss scende, quindi conviene aumentarlo' : 'positiva: aumentando w la loss sale, quindi conviene diminuirlo'}.`;
  }
  monta(fig, comandi(cw.el, ch.el), g.box, l, msg);
  disegna();
}

/* ---------- 1.2: discesa del gradiente ---------- */
function figDiscesa(fig) {
  const mx = media(dati.map(p => p[0])), sx = Math.sqrt(media(dati.map(p => (p[0] - mx) ** 2)));
  const spazi = {
    grezzi: { d: dati, inizio: [0, 80], lr: -3.5, x: [-1, 7], y: [-60, 100], nomi: ['peso w', 'bias b'] },
    norm: { d: dati.map(([x, y]) => [(x - mx) / sx, y]), inizio: [0, 80], lr: -1, x: [-20, 100], y: [45, 145], nomi: ['peso w (x normalizzata)', 'bias b'] }
  };
  for (const z of Object.values(spazi)) { const t = migliore(z.d); z.top = [t.w, t.b]; z.min = mse(z.d, t.w, t.b); z.f = superficie(z.d); }
  let z = spazi.grezzi, p, storia, cammino, n, lr = 10 ** z.lr, esito;

  const sx1 = h('div', {}, h('p', { class: 'sotto-titolo' }, 'Lo spazio dei parametri: l’errore cresce di fascia in fascia')), dx1 = h('div', {}, h('p', { class: 'sotto-titolo' }, 'La retta corrispondente'));
  const gm = new Grafico(sx1, { alt: 320, descrizione: 'Mappa della loss con il percorso della discesa del gradiente' });
  const gr = new Grafico(dx1, { alt: 320, ...assiQuery, x: [0, 50], y: [0, 200], descrizione: 'I dati e la retta con i parametri attuali' });
  const giu = h('div', {}, h('p', { class: 'sotto-titolo' }, 'La loss passo dopo passo (scala logaritmica)'));
  const gl = new Grafico(giu, { alt: 220, yLog: true, x: [0, 20], y: [100, 10000], xNome: 'passi', yNome: 'loss', descrizione: 'Andamento della loss' });
  const l = letture('Passi', 'Loss', 'Minimo possibile'), msg = h('p', { class: 'messaggio', 'aria-live': 'polite' });

  function azzera() {
    p = [...z.inizio]; n = 0; storia = [[0, z.f(...p)]]; cammino = [[...p]]; esito = null;
    gm.o.x = z.x; gm.o.y = z.y; [gm.o.xNome, gm.o.yNome] = z.nomi;
    gm.strati.clear();
    gm.set('mappa', { tipo: 'mappa', fn: z.f, livelli: livelli(z.min) })
      .set('min', { tipo: 'testo', x: z.top[0], y: z.top[1], dy: 5, ancora: 'middle', testo: '×' });
    disegna();
  }
  function passo() {
    if (esito) return false;
    const g = gradiente(z.d, ...p);
    p = [p[0] - lr * g[0], p[1] - lr * g[1]]; n++;
    const e = z.f(...p);
    storia.push([n, e]); cammino.push([...p]);
    if (!(e < 1e12)) esito = `Esplosa dopo ${n} passi: ogni passo scavalca il minimo e finisce più in alto di prima. Azzera e abbassa il learning rate.`;
    else if (e < z.min * 1.005) esito = `Arrivato al minimo in ${fmt(n, 0)} passi.`;
    else if (n >= 6000) esito = `Dopo ${fmt(n, 0)} passi la loss è ${fmt(e, 0)} e il minimo è ${fmt(z.min, 0)}: scende ancora, ma lentissima.`;
    return !esito;
  }
  function disegna() {
    const e = storia.at(-1)[1], k = Math.ceil(storia.length / 600), dirada = v => v.filter((_, i) => i % k === 0 || i === v.length - 1);
    gm.set('cammino', { tipo: 'linea', dati: dirada(cammino), colore: C.dati, alone: true })
      .set('qui', { tipo: 'punti', dati: n < 60 ? cammino : [p], colore: C.dati, r: n < 60 ? 4 : 6 }).disegna();
    const w = z === spazi.norm ? p[0] / sx : p[0], b = z === spazi.norm ? p[1] - p[0] * mx / sx : p[1];
    gr.set('m', { tipo: 'linea', dati: retta(w, b), colore: C.modello }).set('d', { tipo: 'punti', dati, colore: C.dati, tip: tipQuery }).disegna();
    const alto = Math.max(...storia.map(v => v[1]));
    gl.o.x = [0, Math.max(20, n)]; gl.o.y = [100, 10 ** Math.max(4, Math.min(12, Math.ceil(Math.log10(alto))))];
    gl.set('l', { tipo: 'linea', dati: dirada(storia), colore: C.errore, tip: v => `passo ${fmt(v[0], 0)}: loss ${fmt(v[1], 0)}` }).disegna();
    l.scrivi(fmt(n, 0), fmt(e, 0), fmt(z.min, 0));
    msg.textContent = esito ?? '';
  }
  // Accelera col passare dei passi: i primi si seguono uno a uno, gli altri scorrono.
  const anim = animazione(() => { let vivo = true; for (let i = 0; i <= n / 25 && vivo; i++) vivo = passo(); disegna(); return vivo; }, 90,
    acceso => { avvia.textContent = acceso ? 'Pausa' : 'Avvia'; });
  const avvia = bottone('Avvia', () => { if (anim.attiva) return anim.ferma(); if (esito) azzera(); anim.avvia(); }, true);
  const clr = cursore('Learning rate', { min: -5, max: .15, passo: .05, valore: z.lr, mostra: v => fmt(10 ** v, v < -3 ? 5 : v < -1.05 ? 4 : 2), cambia: v => { lr = 10 ** v; anim.ferma(); azzera(); } });
  monta(fig, comandi(clr.el, spunta('Normalizza gli input', false, v => {
    anim.ferma(); z = v ? spazi.norm : spazi.grezzi; clr.valore = z.lr; lr = 10 ** z.lr; azzera();
  })), comandi(h('div', { class: 'gruppo-bottoni' }, avvia, bottone('Un passo', () => { anim.ferma(); passo(); disegna(); }), bottone('Azzera', () => { anim.ferma(); azzera(); }))),
    l, msg, h('div', { class: 'affianco' }, sx1, dx1), giu);
  azzera();
}

/* ---------- 1.3: prodotto scalare ---------- */
function figScalare(fig) {
  const a = [3, 1];
  let ang = 75, lung = 3;
  const riquadro = h('div');
  const g = new Grafico(riquadro, { alt: 420, y: [-4.2, 4.2], isometrico: true, descrizione: 'Due vettori e il loro prodotto scalare' });
  const l = letture('a · b', 'Coseno dell’angolo', 'Angolo fra i due'), msg = h('p', { class: 'messaggio' });
  const ca = cursore('Direzione di b', { min: -180, max: 180, passo: 1, valore: ang, mostra: v => `${fmt(v, 0)}°`, cambia: v => { ang = v; disegna(); } });
  const cl = cursore('Lunghezza di b', { min: .5, max: 4, passo: .1, valore: lung, mostra: v => fmt(v, 1), cambia: v => { lung = v; disegna(); } });
  function disegna() {
    const r = ang * Math.PI / 180, b = [lung * Math.cos(r), lung * Math.sin(r)], p = a[0] * b[0] + a[1] * b[1];
    const la = Math.hypot(...a), cos = p / (la * lung), pr = [a[0] / la * lung * cos, a[1] / la * lung * cos];
    g.set('assi', { tipo: 'segmenti', dati: [[-20, 0, 20, 0], [0, -20, 0, 20]], colore: 'var(--asse)' })
      .set('giu', { tipo: 'linea', dati: [b, pr], colore: 'var(--testo-2)', tratteggio: true })
      .set('a', { tipo: 'freccia', da: [0, 0], a, colore: C.dati })
      .set('pr', { tipo: 'linea', dati: [[0, 0], pr], colore: C.confronto, alone: true, spessore: 5 }).set('b', { tipo: 'freccia', da: [0, 0], a: b, colore: C.modello, maniglia: true })
      .set('ta', { tipo: 'testo', x: a[0], y: a[1], dx: 10, dy: 5, testo: 'a' })
      .set('tb', { tipo: 'testo', x: b[0], y: b[1], dx: b[0] < 0 ? -24 : 16, dy: b[1] < 0 ? 20 : -8, testo: 'b' })
      .set('m', { tipo: 'maniglia', x: b[0], y: b[1], colore: C.modello, sposta: (x, y) => {
        ang = ca.valore = Math.round(Math.atan2(y, x) * 180 / Math.PI); lung = cl.valore = Math.hypot(x, y); lung = cl.valore; disegna();
      } }).disegna();
    l.scrivi(fmt(p), fmt(cos), `${fmt(Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI, 0)}°`);
    msg.textContent = `(${fmt(a[0], 1)} × ${fmt(b[0], 1)}) + (${fmt(a[1], 1)} × ${fmt(b[1], 1)}) ≈ ${fmt(p, 1)}. ` +
      (Math.abs(cos) < .05 ? 'Perpendicolari: nessuna relazione.' : cos > .95 ? 'Quasi la stessa direzione.' : cos < -.95 ? 'Direzioni opposte.' : cos > 0 ? 'Concordi, almeno in parte.' : 'Discordi, almeno in parte.');
  }
  monta(fig, comandi(ca.el, cl.el), legenda(['a', C.dati], ['b', C.modello], ['parte di b nella direzione di a', C.confronto]), riquadro, l, msg);
  disegna();
}

/* ---------- 1.3: prodotto fra matrici, cella per cella ---------- */
function figMatrici(fig) {
  const A = [[2, 1, 0], [5, 0, 3], [1, 4, 2], [3, 2, 1]], B = [[3, 1], [10, 4], [2, 0]];
  const tot = A.length * B[0].length;
  let k = 0;
  const griglia = (m, nome) => {
    const celle = m.map(r => r.map(v => h('div', {}, String(v))));
    return { celle, el: h('div', {}, h('p', { class: 'sotto-titolo' }, nome), h('div', { class: 'matrice', style: `--col:${m[0].length}` }, celle)) };
  };
  const R = A.map(r => B[0].map((_, j) => r.reduce((t, v, i) => t + v * B[i][j], 0)));
  const ga = griglia(A, 'X: 4 query × 3 feature'), gb = griglia(B, 'W: 3 feature × 2 uscite'), gr = griglia(R, 'Risultato: 4 query × 2 uscite');
  const msg = h('p', { class: 'messaggio', 'aria-live': 'polite' });
  function disegna() {
    const i = Math.floor((k - 1) / 2), j = (k - 1) % 2;
    ga.celle.forEach((r, a) => r.forEach(c => c.classList.toggle('acceso', k > 0 && a === i)));
    gb.celle.forEach(r => r.forEach((c, b) => c.classList.toggle('acceso', k > 0 && b === j)));
    gr.celle.forEach((r, a) => r.forEach((c, b) => { c.classList.toggle('vuoto', a * 2 + b >= k); c.classList.toggle('acceso', k > 0 && a === i && b === j); }));
    msg.textContent = k ? `Riga ${i + 1} di X con colonna ${j + 1} di W: ${A[i].map((v, n) => `${v}×${B[n][j]}`).join(' + ')} = ${R[i][j]}` : 'Premi “Prossima cella”.';
  }
  const anim = animazione(() => { k++; disegna(); return k < tot; }, 1100, a => { avvia.textContent = a ? 'Pausa' : 'Avvia'; });
  const avvia = bottone('Avvia', () => { if (anim.attiva) return anim.ferma(); if (k >= tot) k = 0; anim.avvia(); });
  monta(fig, h('div', { class: 'matrici' }, ga.el, h('span', {}, '×'), gb.el, h('span', {}, '='), gr.el), msg,
    h('div', { class: 'gruppo-bottoni' }, bottone('Prossima cella', () => { anim.ferma(); k = k >= tot ? 1 : k + 1; disegna(); }, true), avvia, bottone('Azzera', () => { anim.ferma(); k = 0; disegna(); })));
  disegna();
}

/* ---------- 1.3: dimensione del batch ---------- */
function figMinibatch(fig) {
  const N = 256, EPOCHE = 10, LR = .1, grezzi = generaDati(N, 21);
  const mx = media(grezzi.map(p => p[0])), sx = Math.sqrt(media(grezzi.map(p => (p[0] - mx) ** 2)));
  const d = grezzi.map(([x, y]) => [(x - mx) / sx, y]), f = superficie(d), top = migliore(d), min = mse(d, top.w, top.b);
  const serie = [[1, 'batch da 1', C.errore], [16, 'batch da 16', C.modello], [N, 'tutti i 256 esempi', C.confronto]];
  let seme = 3, batch = 16, corse;
  function corri(B, c) {
    let p = [-10, 55], idx = d.map((_, i) => i), letti = 0;
    const cammino = [[...p]], loss = [[0, f(...p)]];
    for (let e = 0; e < EPOCHE; e++) {
      for (let i = N - 1; i > 0; i--) { const j = Math.floor(c.u() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
      for (let i = 0; i < N; i += B) {
        const g = gradiente(idx.slice(i, i + B).map(q => d[q]), ...p);
        p = [p[0] - LR * g[0], p[1] - LR * g[1]]; letti += B;
        cammino.push([...p]);
        if (B >= 16 || letti % 8 === 0) loss.push([letti, f(...p)]);
      }
    }
    return { cammino, loss };
  }
  const sx1 = h('div', {}, h('p', { class: 'sotto-titolo' }, 'Percorso dei parametri')), dx1 = h('div', {}, h('p', { class: 'sotto-titolo' }, 'Loss su tutti i dati (scala logaritmica)'));
  const gm = new Grafico(sx1, { alt: 330, x: [-20, 100], y: [45, 145], xNome: 'peso w (x normalizzata)', yNome: 'bias b', descrizione: 'Percorso nello spazio dei parametri' });
  const gl = new Grafico(dx1, { alt: 330, yLog: true, x: [0, N * EPOCHE], y: [100, 10000], xNome: 'esempi letti', yNome: 'loss', descrizione: 'Loss in funzione degli esempi letti, per tre dimensioni del batch' });
  gm.set('mappa', { tipo: 'mappa', fn: f, livelli: livelli(min) });
  const l = letture('Passi fatti in 10 epoche', 'Loss dopo 1 epoca', 'Loss alla fine', 'Minimo possibile');
  function disegna() {
    const { cammino, loss } = corse[batch];
    gm.set('c', { tipo: 'linea', dati: cammino, colore: C.dati, alone: cammino.length < 300, spessore: cammino.length < 300 ? 2 : 1 }).set('p', { tipo: 'punti', dati: cammino.length < 20 ? cammino : [cammino.at(-1)], colore: C.dati, r: 5 }).disegna();
    serie.forEach(([B, nome, colore]) => gl.set('s' + B, { tipo: 'linea', dati: corse[B].loss, colore, tip: v => `${nome}, ${fmt(v[0], 0)} letti: ${fmt(v[1], 0)}` }));
    gl.disegna();
    l.scrivi(fmt(cammino.length - 1, 0), fmt(loss.find(v => v[0] === N)[1], 0), fmt(loss.at(-1)[1], 0), fmt(min, 0));
  }
  const calcola = () => { corse = Object.fromEntries(serie.map(([B], i) => [B, corri(B, casuale(seme * 10 + i))])); disegna(); };
  monta(fig, comandi(scelta(serie.map(([B, n]) => [B, n]), batch, v => { batch = v; disegna(); }), bottone('Rimescola i dati', () => { seme++; calcola(); })),
    legenda(...serie.map(([, n, c]) => [n, c])), h('div', { class: 'affianco' }, sx1, dx1), l);
  calcola();
}

export const figure = { retta: figRetta, outlier: figOutlier, derivata: figDerivata, discesa: figDiscesa, scalare: figScalare, matrici: figMatrici, minibatch: figMinibatch };
