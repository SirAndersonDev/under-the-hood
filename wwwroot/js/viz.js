// Piccola libreria per le figure del corso: assi, strati con nome, suggerimenti, maniglie trascinabili, comandi.
import { h } from '/js/dom.js';

const NS = 'http://www.w3.org/2000/svg';
function s(tag, attr = {}, testo) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attr)) if (v != null) e.setAttribute(k, v);
  if (testo != null) e.textContent = testo;
  return e;
}
export function fmt(v, d = 2) {
  if (!Number.isFinite(v)) return '∞';
  if (Math.abs(v) >= 1e7) return '10' + String(Math.floor(Math.log10(Math.abs(v)) + 1e-9)).replace(/\d/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);
  return v.toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always', signDisplay: 'negative' }).replace('-', '−'); // il meno tipografico, come nel testo
}

/* Numeri casuali ripetibili: ogni apertura della pagina mostra gli stessi dati. */
export function casuale(seme) {
  const u = () => {
    seme = (seme + 0x6D2B79F5) | 0;
    let t = Math.imul(seme ^ (seme >>> 15), 1 | seme);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { u, normale: () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()) };
}

function tacche([a, b], n) {
  const grezzo = (b - a) / n, base = 10 ** Math.floor(Math.log10(grezzo));
  const passo = [1, 2, 5, 10].map(k => k * base).find(p => p >= grezzo * 0.999);
  const valori = [];
  for (let i = Math.ceil(a / passo - 1e-9); i * passo <= b + passo * 1e-9; i++) valori.push(i * passo || 0); // || 0 toglie il segno a -0
  return { valori, dec: Math.max(0, -Math.floor(Math.log10(passo) + 1e-9)) };
}

/* Scala logaritmica: una tacca per potenza di dieci, saltandone alcune se sono troppe. */
function potenze([a, b]) {
  const quante = Math.round(Math.log10(b / a)), salto = Math.ceil(quante / 5);
  return { valori: Array.from({ length: Math.floor(quante / salto) + 1 }, (_, i) => a * 10 ** (i * salto)) };
}

export class Grafico {
  /* opzioni: alt, x: [min, max], y: [min, max], yLog, xNome, yNome, margineDx, descrizione, xFmt e yFmt (testo delle tacche) */
  constructor(contenitore, opzioni) {
    this.o = { alt: 340, x: [0, 1], y: [0, 1], xNome: '', yNome: '', descrizione: '', margineDx: 14, ...opzioni };
    this.strati = new Map();
    this.svg = s('svg', { role: 'img', 'aria-label': this.o.descrizione });
    this.tip = h('div', { class: 'suggerimento', hidden: true });
    this.box = h('div', { class: 'grafico' }, this.svg, this.tip);
    contenitore.append(this.box);
    this.idRitaglio = 'r' + Math.random().toString(36).slice(2, 8);
    this.W = 640;
    new ResizeObserver(() => {
      const w = this.box.clientWidth;
      if (w && w !== this.W) { this.W = w; this.disegna(); }
    }).observe(this.box);
    addEventListener('tema', () => this.disegna());
    this.ascolta();
  }
  /* Aggiunge, sostituisce o (con null) toglie uno strato. Poi serve disegna(). */
  set(nome, strato) { if (strato) this.strati.set(nome, strato); else this.strati.delete(nome); return this; }

  get M() { return { su: 24, giu: 46, sx: 58, dx: this.o.margineDx }; }
  sx(v) { const [a, b] = this.o.x, m = this.M; return m.sx + (v - a) / (b - a) * (this.W - m.sx - m.dx); }
  sy(v) {
    const m = this.M, f = this.o.yLog ? Math.log10 : a => a, [a, b] = this.o.y.map(f);
    return this.o.alt - m.giu - (f(v) - a) / (b - a) * (this.o.alt - m.su - m.giu);
  }
  ix(px) { const [a, b] = this.o.x, m = this.M; return a + (px - m.sx) / (this.W - m.sx - m.dx) * (b - a); }
  iy(py) { const [a, b] = this.o.y, m = this.M; return a + (this.o.alt - m.giu - py) / (this.o.alt - m.su - m.giu) * (b - a); }

  disegna() {
    const { W, o, M: m } = this, H = o.alt;
    if (o.isometrico) { // stessa scala sui due assi, altrimenti gli angoli mentono
      const meta = (o.y[1] - o.y[0]) / 2 * (W - m.sx - m.dx) / (H - m.su - m.giu);
      o.x = [-meta, meta];
    }
    this.svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    this.svg.setAttribute('height', H);
    const ritaglio = s('clipPath', { id: this.idRitaglio });
    ritaglio.append(s('rect', { x: m.sx, y: m.su, width: Math.max(1, W - m.sx - m.dx), height: H - m.su - m.giu }));
    const sotto = s('g'), assi = s('g'), dentro = s('g', { 'clip-path': `url(#${this.idRitaglio})` }), sopra = s('g');

    const tx = tacche(o.x, Math.max(3, Math.min(8, Math.floor(W / 90))));
    const ty = o.yLog ? potenze(o.y) : tacche(o.y, 5);
    for (const v of ty.valori) {
      const y = this.sy(v), dec = o.yLog ? Math.max(0, -Math.round(Math.log10(v))) : ty.dec;
      assi.append(s('line', { x1: m.sx, x2: W - m.dx, y1: y, y2: y, stroke: 'var(--filo)' }),
        s('text', { x: m.sx - 8, y: y + 4, 'text-anchor': 'end' }, (o.yFmt ?? fmt)(v, dec)));
    }
    for (const v of tx.valori) assi.append(s('text', { x: this.sx(v), y: H - m.giu + 18, 'text-anchor': 'middle' }, (o.xFmt ?? fmt)(v, tx.dec)));
    assi.append(s('line', { x1: m.sx, x2: W - m.dx, y1: H - m.giu, y2: H - m.giu, stroke: 'var(--asse)' }),
      s('text', { x: (m.sx + W - m.dx) / 2, y: H - 6, 'text-anchor': 'middle' }, o.xNome),
      s('text', { x: 0, y: 12 }, o.yNome));

    for (const st of this.strati.values()) this[st.tipo](st, st.tipo === 'mappa' ? sotto : ['testo', 'maniglia'].includes(st.tipo) ? sopra : dentro);
    // Con una mappa colorata sotto, la griglia sarebbe solo disturbo: la mappa la copre.
    this.svg.replaceChildren(ritaglio, assi, sotto, dentro, sopra);
  }

  /* ----- strati ----- */
  linea(st, g) {
    // Una loss che esplode dà coordinate enormi: le fermo appena fuori dal riquadro.
    const lim = v => Math.max(-5000, Math.min(5000, v)).toFixed(1);
    const d = st.dati.filter(p => Number.isFinite(p[0]) && Number.isFinite(p[1]))
      .map((p, i) => `${i ? 'L' : 'M'}${lim(this.sx(p[0]))},${lim(this.sy(p[1]))}`).join('');
    if (!d) return;
    if (st.alone) g.append(s('path', { d, fill: 'none', stroke: 'var(--superficie)', 'stroke-width': (st.spessore ?? 2) + 3, 'stroke-linejoin': 'round' }));
    g.append(s('path', { d, fill: 'none', stroke: st.colore, 'stroke-width': st.spessore ?? 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'stroke-dasharray': st.tratteggio ? '6 4' : null }));
  }
  punti(st, g) {
    for (const [x, y] of st.dati) if (Number.isFinite(x) && Number.isFinite(y))
      g.append(s('circle', { cx: this.sx(x), cy: this.sy(y), r: st.r ?? 4.5, fill: st.colore, stroke: 'var(--superficie)', 'stroke-width': 2 }));
  }
  segmenti(st, g) {
    for (const [a, b, c, d] of st.dati) g.append(s('line', { x1: this.sx(a), y1: this.sy(b), x2: this.sx(c), y2: this.sy(d), stroke: st.colore, 'stroke-width': 2 }));
  }
  /* Istogramma: dati = [inizio, fine, altezza]. */
  barre(st, g) {
    for (const [a, b, v] of st.dati) g.append(s('rect', { x: this.sx(a) + 1, y: this.sy(v), width: Math.max(1, this.sx(b) - this.sx(a) - 2), height: Math.max(0, this.sy(0) - this.sy(v)), fill: st.colore }));
  }
  freccia(st, g) {
    const x1 = this.sx(st.da[0]), y1 = this.sy(st.da[1]);
    let x2 = this.sx(st.a[0]), y2 = this.sy(st.a[1]);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    // Con una maniglia in punta la freccia si ferma al suo bordo, altrimenti ne spunta solo un pezzo.
    if (st.maniglia) { x2 -= 11 * Math.cos(ang); y2 -= 11 * Math.sin(ang); }
    if (Math.hypot(x2 - x1, y2 - y1) < 3) return;
    const ala = d => `${x2 - 13 * Math.cos(ang + d)},${y2 - 13 * Math.sin(ang + d)}`;
    g.append(s('line', { x1, y1, x2: x2 - 9 * Math.cos(ang), y2: y2 - 9 * Math.sin(ang), stroke: st.colore, 'stroke-width': 2.5 }),
      s('polygon', { points: `${x2},${y2} ${ala(.42)} ${ala(-.42)}`, fill: st.colore }));
  }
  testo(st, g) {
    g.append(s('text', { x: this.sx(st.x) + (st.dx ?? 0), y: this.sy(st.y) + (st.dy ?? 0), 'text-anchor': st.ancora ?? 'start', class: 'forte', stroke: 'var(--superficie)', 'stroke-width': 4, 'paint-order': 'stroke' }, st.testo));
  }
  maniglia(st, g) {
    g.append(s('circle', { cx: this.sx(st.x), cy: this.sy(st.y), r: 9, fill: st.colore, stroke: 'var(--superficie)', 'stroke-width': 2.5, style: 'cursor:grab' }));
  }
  /* Mappa a fasce: fn(x, y) confrontata con livelli crescenti; più intenso = valore più alto. */
  mappa(st, g) {
    const m = this.M, scuro = document.documentElement.dataset.tema === 'scuro';
    const rampa = (scuro ? ['#0b2444', '#0c2f5f', '#0e3d7e', '#0f4a96', '#1757ac', '#1b64be', '#2370cd', '#257de0']
                         : ['#f1f7fe', '#e2effd', '#cce3fd', '#b6d5f8', '#9dc8f7', '#84b9f3', '#6aabf1', '#519ced'])
      .map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)));
    const w = Math.round(this.W - m.sx - m.dx), alt = this.o.alt - m.su - m.giu;
    if (w < 2) return;
    const tela = h('canvas', { width: w, height: alt }), ctx = tela.getContext('2d'), img = ctx.createImageData(w, alt);
    for (let j = 0; j < alt; j++) for (let i = 0; i < w; i++) {
      const v = st.fn(this.ix(m.sx + i), this.iy(m.su + j));
      let k = 0;
      while (k < st.livelli.length && v > st.livelli[k]) k++;
      const q = 4 * (j * w + i);
      img.data.set(rampa[Math.min(k, rampa.length - 1)], q);
      img.data[q + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    g.append(s('image', { href: tela.toDataURL(), x: m.sx, y: m.su, width: w, height: alt }));
  }

  /* ----- puntatore ----- */
  ascolta() {
    let attiva = null;
    const pos = e => {
      const r = this.svg.getBoundingClientRect();
      return [(e.clientX - r.left) * this.W / r.width, (e.clientY - r.top) * this.o.alt / r.height];
    };
    this.svg.style.touchAction = 'pan-y';
    this.svg.addEventListener('pointerdown', e => {
      const [px, py] = pos(e);
      attiva = [...this.strati.values()].find(t => t.tipo === 'maniglia' && Math.hypot(this.sx(t.x) - px, this.sy(t.y) - py) < 26) ?? null;
      if (!attiva) return;
      this.svg.setPointerCapture(e.pointerId);
      e.preventDefault();
      this.tip.hidden = true;
    });
    this.svg.addEventListener('pointermove', e => {
      const [px, py] = pos(e);
      if (attiva) return attiva.sposta(this.ix(px), this.iy(py));
      let meglio = null, dist = 26;
      for (const st of this.strati.values()) if (st.tip) st.dati.forEach((d, i) => {
        // Sulle linee basta essere vicini in orizzontale, sui punti serve esserci sopra.
        const dx = Math.abs(this.sx(d[0]) - px), dd = st.tipo === 'linea' ? dx : Math.hypot(dx, this.sy(d[1]) - py);
        if (dd < dist) { dist = dd; meglio = { st, d, i }; }
      });
      this.tip.hidden = !meglio;
      if (!meglio) return;
      this.tip.textContent = meglio.st.tip(meglio.d, meglio.i);
      const largo = this.tip.offsetWidth, y = Math.max(0, Math.min(this.o.alt, this.sy(meglio.d[1])));
      this.tip.style.left = `${Math.max(0, Math.min(this.sx(meglio.d[0]) - largo / 2, this.W - largo))}px`;
      this.tip.style.top = `${y - this.tip.offsetHeight - 12}px`;
    });
    const fine = () => { attiva = null; };
    this.svg.addEventListener('pointerup', fine);
    this.svg.addEventListener('pointercancel', fine);
    this.svg.addEventListener('pointerleave', () => { this.tip.hidden = true; });
  }
}

/* ---------- comandi ---------- */
export function cursore(nome, { min, max, passo, valore, mostra = v => fmt(v), cambia }) {
  const out = h('output', {}, mostra(valore));
  const input = h('input', { type: 'range', min, max, step: passo, value: valore, 'aria-label': nome });
  const aggiorna = () => { out.textContent = mostra(+input.value); input.setAttribute('aria-valuetext', out.textContent); };
  input.addEventListener('input', () => { aggiorna(); cambia(+input.value); });
  return {
    el: h('label', { class: 'cursore' }, h('span', {}, nome), out, input),
    get valore() { return +input.value; },
    set valore(v) { input.value = v; aggiorna(); }
  };
}
export const spunta = (nome, valore, cambia) =>
  h('label', { class: 'spunta' }, h('input', { type: 'checkbox', checked: valore, onchange: e => cambia(e.target.checked) }), nome);
export const bottone = (nome, azione, forte) => h('button', { type: 'button', class: forte && 'forte', onclick: azione }, nome);
export function scelta(voci, iniziale, cambia) {
  const bb = voci.map(([v, t]) => h('button', { type: 'button', 'aria-pressed': String(v === iniziale), onclick: () => { segna(v); cambia(v); } }, t));
  const segna = v => bb.forEach((b, i) => b.setAttribute('aria-pressed', String(voci[i][0] === v)));
  return h('div', { class: 'gruppo-bottoni' }, bb);
}
export function letture(...nomi) {
  const bb = nomi.map(() => h('b', {}, '–'));
  const el = h('div', { class: 'letture' }, nomi.map((n, i) => h('span', {}, n, bb[i])));
  el.scrivi = (...v) => v.forEach((t, i) => { bb[i].textContent = t; });
  return el;
}
/* voci: [nome, colore, 'p' se è un punto] */
export const legenda = (...voci) => h('div', { class: 'legenda' }, voci.map(([nome, colore, punto]) =>
  h('span', {}, h('i', { style: `--c:${colore}`, class: punto }), nome)));
export const comandi = (...pezzi) => h('div', { class: 'comandi' }, pezzi);
/* Inserisce i pezzi nella figura, prima della didascalia. */
export function monta(fig, ...pezzi) {
  const did = fig.querySelector('figcaption');
  pezzi.forEach(p => fig.insertBefore(p, did));
}
/* Ripete passo() ogni ms finché restituisce true. */
export function animazione(passo, ms, alCambio) {
  let timer = null;
  const ferma = () => { clearInterval(timer); timer = null; alCambio(false); };
  return {
    get attiva() { return timer !== null; },
    ferma,
    avvia() { if (timer) return; alCambio(true); timer = setInterval(() => { if (!passo()) ferma(); }, ms); }
  };
}
