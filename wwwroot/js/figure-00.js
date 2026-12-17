// Figure dell'introduzione. Messaggi, vocabolario, punteggi e testo del mini modello sono inventati per il corso.
import { h } from '/js/dom.js';
import { Grafico, casuale, fmt, cursore, spunta, bottone, scelta, letture, legenda, comandi, monta, animazione } from '/js/viz.js';

const perc = (v, d = 0) => `${fmt(100 * v, d)}%`;
/* Barre orizzontali con nome e valore. righe: [nome, quota da 0 a 1, testo, classe] */
function barre() {
  const el = h('div', { class: 'barre' });
  el.mostra = righe => el.replaceChildren(...righe.map(([nome, q, testo, classe]) =>
    h('div', { class: `riga ${classe ?? ''}` }, h('span', { class: 'nome' }, nome), h('div', { class: 'pista' }, h('div', { style: `width:${100 * Math.max(0, Math.min(1, q))}%` })), h('span', { class: 'valore' }, testo))));
  return el;
}

/* ---------- 0.1: dove sta ogni cosa ---------- */
function figInsiemi(fig) {
  const livelli = ['AI senza apprendimento', 'Machine learning classico', 'Deep learning', 'LLM'];
  const casi = [
    ['Deep Blue, scacchi, 1997', 0, 'Esplorava milioni di posizioni al secondo e le valutava con criteri messi a punto insieme a dei maestri. Era AI, ma la conoscenza era scritta e tarata quasi tutta da persone.'],
    ['Il navigatore che trova la strada', 0, 'La ricerca del percorso minimo è un algoritmo classico dell’AI: nessun dato di addestramento. La previsione del traffico che le dà i tempi, invece, di solito è appresa.'],
    ['Punteggio di rischio di un prestito', 1, 'Dati in tabella, risposta nota dal passato: è il terreno degli alberi di decisione e del gradient boosting, che qui spesso battono le reti neurali.'],
    ['Riconoscere un volto in una foto', 2, 'Milioni di pixel in ingresso e nessuna regola che si possa scrivere a mano. Serve una rete con molti strati, che impara da sola quali caratteristiche guardare.'],
    ['AlphaGo, 2016', 2, 'Reti neurali profonde che valutano le posizioni, unite a una ricerca ad albero. Non è un modello linguistico.'],
    ['Claude che spiega una stored procedure', 3, 'Un modello linguistico di grandi dimensioni: una rete profonda addestrata a prevedere testo e poi a comportarsi da assistente.'],
    ['Un generatore di immagini', 2, 'È AI generativa e deep learning, ma di solito non è un LLM: molti partono dal rumore e lo ripuliscono un passo alla volta. Ci arriviamo nella settimana 10.'],
    ['Un antispam che impara dai messaggi segnalati', 1, 'Può bastare un modello con un peso per ogni parola. È l’esempio della prossima figura.']
  ];
  let k = 0;
  const scatole = livelli.map(n => h('div', { class: 'insieme' }, h('span', {}, n)));
  scatole.forEach((s, i) => i && scatole[i - 1].append(s));
  scatole[0].firstChild.textContent = 'Intelligenza artificiale';
  scatole[1].firstChild.textContent = 'Machine learning';
  const domanda = h('p', { class: 'domanda-fig' }), msg = h('p', { class: 'messaggio', 'aria-live': 'polite' });
  const bb = livelli.map((n, i) => bottone(n, () => {
    const [, giusto, perche] = casi[k], ok = i === giusto;
    scatole.forEach((s, j) => s.classList.toggle('acceso', ok && j === giusto));
    msg.replaceChildren(h('b', {}, ok ? '✓ Sì. ' : '✗ Non qui. '), ok ? perche : i > giusto ? 'Hai scelto un insieme troppo stretto.' : 'C’è un insieme più preciso che lo contiene.');
  }));
  const mostra = () => { domanda.textContent = `${k + 1} di ${casi.length}: ${casi[k][0]}`; msg.textContent = ''; scatole.forEach(s => s.classList.remove('acceso')); };
  monta(fig, scatole[0], domanda, h('div', { class: 'gruppo-bottoni' }, bb), msg, bottone('Prossimo esempio', () => { k = (k + 1) % casi.length; mostra(); }, true));
  mostra();
}

/* ---------- 0.1: regole scritte o imparate ---------- */
function figFiltro(fig) {
  const segnali = [['contiene “gratis”', .5, .1], ['contiene un link', .85, .45], ['mittente sconosciuto', .9, .3], ['tutto maiuscolo', .4, .05], ['cita un tuo ordine', .08, .45]];
  const genera = (n, seme) => { const c = casuale(seme); return Array.from({ length: n }, (_, i) => { const spam = i < n / 2; return { spam, x: segnali.map(s => +(c.u() < s[spam ? 1 : 2])) }; }); };
  const esempi = genera(600, 11), nuovi = genera(200, 12);
  const sig = z => 1 / (1 + Math.exp(-z));
  let w = segnali.map(() => 0), b = 0;
  for (let p = 0; p < 1500; p++) { // la stessa discesa del gradiente della lezione 1.2
    const gw = w.map(() => 0); let gb = 0;
    for (const m of esempi) { const e = sig(m.x.reduce((t, v, j) => t + v * w[j], b)) - m.spam; m.x.forEach((v, j) => { gw[j] += e * v; }); gb += e; }
    w = w.map((v, j) => v - 1.0 * gw[j] / esempi.length); b -= gb / esempi.length;
  }
  let modo = 'regole', soglia = .5;
  const attive = segnali.map((_, j) => j === 0);
  const blocca = m => modo === 'regole' ? m.x.some((v, j) => v && attive[j]) : sig(m.x.reduce((t, v, j) => t + v * w[j], b)) > soglia;
  const punti = [true, false].map(s => h('div', { class: 'griglia-punti' }, nuovi.filter(m => m.spam === s).map(() => h('i'))));
  const l = letture('Spam lasciato passare', 'Messaggi buoni bloccati', 'Errori totali su 200');
  const pr = h('div', { class: 'gruppo-spunte' }, segnali.slice(0, 4).map((s, j) => spunta(s[0], attive[j], v => { attive[j] = v; disegna(); })));
  const pesi = barre(), cs = cursore('Blocca se la probabilità di spam supera', { min: .05, max: .95, passo: .01, valore: soglia, mostra: v => perc(v), cambia: v => { soglia = v; disegna(); } });
  const pm = h('div', { hidden: true }, h('p', { class: 'sotto-titolo' }, 'Pesi imparati da 600 esempi: positivo spinge verso spam, negativo verso messaggio buono'), pesi, cs.el);
  const max = Math.max(...w.map(Math.abs));
  pesi.mostra(segnali.map((s, j) => [s[0], Math.abs(w[j]) / max, (w[j] > 0 ? '+' : '') + fmt(w[j], 1), w[j] < 0 ? 'contro' : '']));
  function disegna() {
    pr.hidden = modo !== 'regole'; pm.hidden = modo === 'regole';
    let err = [0, 0];
    [true, false].forEach((s, g) => nuovi.filter(m => m.spam === s).forEach((m, i) => {
      const male = blocca(m) !== s; err[g] += male; punti[g].children[i].className = male ? 'male' : '';
    }));
    l.scrivi(`${err[0]} su 100`, `${err[1]} su 100`, String(err[0] + err[1]));
  }
  monta(fig, comandi(scelta([['regole', 'Regole scritte da te'], ['dati', 'Pesi imparati dagli esempi']], modo, v => { modo = v; disegna(); })), pr, pm,
    h('div', { class: 'affianco', style: 'margin-top:16px' }, h('div', {}, h('p', { class: 'sotto-titolo' }, '100 messaggi di spam'), punti[0]), h('div', {}, h('p', { class: 'sotto-titolo' }, '100 messaggi buoni'), punti[1])),
    legenda(['trattato bene', 'var(--asse)', 'p'], ['errore', 'var(--errore)', 'p']), l);
  disegna();
}

/* ---------- 0.1: il calcolo usato per addestrare ---------- */
function figCalcolo(fig) {
  // Epoch AI, "Notable AI models", letti il 17/12/2026. GPT-4 è una stima: OpenAI non ha pubblicato il dato.
  const m = [['Perceptron', 1957, 6.95e5], ['LeNet-5', 1998.8, 2.8e12], ['AlexNet', 2012.7, 4.7e17], ['Transformer', 2017.4, 7.4e18], ['GPT-3', 2020.4, 3.14e23], ['GPT-4 (stima)', 2023.2, 2.1e25], ['Llama 3.1 405B', 2024.6, 3.8e25]];
  let g, lineare = false;
  const posto = h('div');
  const alla = v => { const e = Math.floor(Math.log10(v)); return `${fmt(v / 10 ** e, 1)} × 10${String(e).replace(/\d/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c])}`; };
  function disegna() {
    posto.replaceChildren();
    g = new Grafico(posto, { alt: 380, x: [1950, 2030], y: lineare ? [0, 4.4e25] : [1e4, 1e28], yLog: !lineare, xFmt: v => String(v), xNome: 'anno', yNome: 'operazioni per l’addestramento', margineDx: 70,
      yFmt: lineare ? v => v ? `${fmt(v / 1e25, 0)} × 10²⁵` : '0' : v => `10${String(Math.round(Math.log10(v))).replace(/\d/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c])}`, descrizione: 'Operazioni usate per addestrare sette modelli, dal 1957 al 2024' });
    g.set('p', { tipo: 'punti', dati: m.map(v => [v[1], v[2]]), colore: 'var(--modello)', r: 6, tip: (_, i) => `${m[i][0]}: ${alla(m[i][2])} operazioni` });
    m.forEach(([nome, x, y], i) => { if (!lineare || i > 4) g.set('t' + i, { tipo: 'testo', x, y, ...(i === 6 ? { dx: 0, dy: -13, ancora: 'middle' } : i === 3 || i === 5 ? { dx: 12, dy: i === 5 ? 18 : 14, ancora: 'start' } : { dx: -12, dy: 5, ancora: 'end' }), testo: nome }); });
    g.disegna();
  }
  monta(fig, comandi(scelta([[false, 'Scala logaritmica'], [true, 'Scala lineare']], false, v => { lineare = v; disegna(); })), posto);
  disegna();
}

/* ---------- 0.2: da testo a token ---------- */
const pezzi = (' il| la| un| una| di| che| non| per| con| del| della| è| e| a| in| da| si| le| i| server| query| database| tabella| cliente| ordine| ordini| modello| testo| codice|Il|La|Un|Una|Non|Ciao| ris|pon| the| is| of| to| and| not| server| responding|The| SELECT|SELECT| FROM| WHERE| GROUP| BY| Ordini| Cliente|Id| COUNT|(*)| *| =| (|);|' +
  ' inc| dis| pre| con| ri|ostit|uzion|zion|azion|ment|mente|ale|ali|are|ere|ire|ato|ata|ita|ità|ando|endo|issim|evol|bil|tt|ss|ll|ch|gh|gl|gn|sc|qu|st|tr|pr|an|en|in|on|er|or|ar|al|el|il|re|ri|ro|ra|te|ti|to|ta|no|ne|na|ni|co|ca|ci|ce|di|de|da|do|la|le|li|lo|mo|ma|mi|me|po|pa|pi|pe|se|si|so|sa|ve|vi|va|vo|un|es|is|us|ic|ol|ul|um|12|123|456|78|20|202|00|000|...|==|=>|++|//|"').split('|').filter(Boolean);
const vocabolario = new Map([...new Set(pezzi)].map((p, i) => [p, 300 + i * 37]));
export function tokenizza(testo) {
  const out = [];
  for (let i = 0; i < testo.length;) {
    let l = Math.min(14, testo.length - i);
    while (l > 1 && !vocabolario.has(testo.slice(i, i + l))) l--;
    const p = testo.slice(i, i + l);
    out.push([p, vocabolario.get(p) ?? p.codePointAt(0) % 256]);
    i += l;
  }
  return out;
}
function figToken(fig) {
  const campo = h('input', { type: 'text', class: 'campo', 'aria-label': 'Testo da dividere in token', maxlength: 160, oninput: () => disegna() });
  const esempi = ['Il server non risponde', 'The server is not responding', 'incostituzionalmente', 'SELECT COUNT(*) FROM Ordini', '1234567 + 89'];
  const riga = h('div', { class: 'token-riga' }), l = letture('Caratteri', 'Token', 'Caratteri per token');
  function disegna() {
    const t = tokenizza(campo.value);
    riga.replaceChildren(...t.map(([p, id]) => h('span', { class: 'token' }, p.replaceAll(' ', '␣'), h('small', {}, String(id)))));
    l.scrivi(String(campo.value.length), String(t.length), t.length ? fmt(campo.value.length / t.length, 1) : '–');
  }
  monta(fig, h('div', { class: 'gruppo-bottoni', style: 'margin-bottom:12px' }, esempi.map(e => bottone(e, () => { campo.value = e; disegna(); }))), campo, riga, l);
  campo.value = esempi[0]; disegna();
}

/* ---------- 0.2: un giro completo ---------- */
function figGiro(fig) {
  const fasi = [['Token', 'Il testo viene diviso in pezzi, ognuno con un numero.'], ['Vettori', 'Ogni numero diventa un lungo elenco di valori: la posizione del token nello spazio dei significati.'],
    ['Strati', 'Decine di strati uguali nella forma. In ognuno i token si scambiano informazioni e poi vengono elaborati uno a uno.'],
    ['Probabilità', 'Dal vettore dell’ultimo token esce un punteggio per ogni voce del vocabolario, trasformato in probabilità.'], ['Scelta', 'Se ne estrae uno, si aggiunge al testo e si ricomincia.']];
  const inizio = ['Il', ' server', ' non'];
  const giri = [[[' risponde', .62], [' parte', .17], [' è', .11], [' può', .04]], [[' da', .34], ['.', .31], [' più', .16], [' alle', .08]], [[' ieri', .36], [' stamattina', .27], [' dieci', .19], [' questa', .07]], [['.', .74], [' sera', .12], [' e', .06], [',', .04]], [['⟨fine⟩', .55], [' Il', .14], [' Ho', .11], [' Puoi', .07]]];
  let giro, fase, testo;
  const riga = h('div', { class: 'token-riga' }), tappe = h('ol', { class: 'tappe' }, fasi.map(f => h('li', {}, f[0]))), msg = h('p', { class: 'messaggio alto', 'aria-live': 'polite' }), bb = barre();
  function disegna() {
    const fatto = giro >= giri.length;
    riga.replaceChildren(...testo.map((t, i) => h('span', { class: `token ${fatto ? '' : giro === 0 || i === testo.length - 1 ? 'ora' : 'cache'}` }, t.replaceAll(' ', '␣'))));
    [...tappe.children].forEach((li, i) => li.classList.toggle('acceso', !fatto && i === fase));
    bb.mostra(giri[Math.min(giro, giri.length - 1)].map(([n, p], i) => [n.replaceAll(' ', '␣'), !fatto && fase >= 3 ? p : 0, !fatto && fase >= 3 ? perc(p) : '', !fatto && fase === 4 && i === 0 ? 'scelta' : '']));
    msg.textContent = fatto ? 'Il modello ha scelto il token speciale di fine: la risposta è completa. Sono serviti cinque giri per quattro token visibili.'
      : `Giro ${giro + 1}, ${fasi[fase][0].toLowerCase()}. ${fasi[fase][1]}${fase === 2 ? giro === 0 ? ' Al primo giro si elaborano tutti i token del prompt insieme.' : ' Dal secondo giro si elabora solo il token nuovo: il lavoro sugli altri è in cache.' : ''}`;
  }
  const azzera = () => { giro = 0; fase = 0; testo = [...inizio]; disegna(); };
  function passo() {
    if (giro >= giri.length) return false;
    if (++fase === fasi.length) { const t = giri[giro][0][0]; if (t !== '⟨fine⟩') testo.push(t); fase = 0; giro++; }
    disegna(); return giro < giri.length;
  }
  const anim = animazione(passo, 1300, a => { avvia.textContent = a ? 'Pausa' : 'Avvia'; });
  const avvia = bottone('Avvia', () => { if (anim.attiva) return anim.ferma(); if (giro >= giri.length) azzera(); anim.avvia(); });
  monta(fig, riga, legenda(['elaborato in questo giro', 'var(--modello)', 'p'], ['già in cache', 'var(--asse)', 'p']), tappe, msg, bb,
    h('div', { class: 'gruppo-bottoni', style: 'margin-top:14px' }, bottone('Prossimo passaggio', () => { anim.ferma(); if (giro >= giri.length) azzera(); else passo(); }, true), avvia, bottone('Azzera', () => { anim.ferma(); azzera(); })));
  azzera();
}

/* ---------- 0.2: temperatura e top-p ---------- */
function figCampiona(fig) {
  const voci = [[' risponde', 4.2], [' parte', 2.9], [' è', 2.5], [' si', 1.9], [' può', 1.5], [' ha', .9], [' dorme', -.6], [' banana', -3.2]];
  let T = 1, P = 1, conta = null;
  const c = casuale(9), bb = barre(), msg = h('p', { class: 'messaggio' });
  const quote = () => {
    const e = voci.map(([, z]) => Math.exp((z - voci[0][1]) / T)), tot = e.reduce((a, b) => a + b), p = e.map(v => v / tot);
    let somma = 0; const dentro = p.map(v => { const ok = somma < P - 1e-9; somma += v; return ok; });
    const t2 = p.reduce((a, v, i) => a + (dentro[i] ? v : 0), 0);
    return p.map((v, i) => dentro[i] ? v / t2 : 0);
  };
  function disegna() {
    const q = quote();
    bb.mostra(voci.map(([n], i) => [n.replaceAll(' ', '␣'), q[i], (q[i] ? perc(q[i], q[i] < .01 ? 2 : 1) : 'escluso') + (conta ? ` · ${conta[i]}` : ''), q[i] ? '' : 'spento']));
    msg.textContent = conta ? 'Accanto a ogni percentuale, quante volte è uscito su 100 estrazioni.' : q.filter(Boolean).length === 1 ? 'È rimasto un solo candidato: la temperatura non conta più.' : T < .3 ? 'Quasi sempre lo stesso token: risposte ripetibili.' : T > 1.5 ? 'Le differenze si appiattiscono: più varietà, più sciocchezze.' : '';
  }
  const ct = cursore('Temperatura', { min: .1, max: 2.5, passo: .05, valore: T, cambia: v => { T = v; conta = null; disegna(); } });
  const cp = cursore('Top-p', { min: .1, max: 1, passo: .01, valore: P, cambia: v => { P = v; conta = null; disegna(); } });
  monta(fig, comandi(ct.el, cp.el), h('p', { class: 'sotto-titolo' }, '“Il server non…”'), bb, msg, bottone('Estrai 100 volte', () => {
    const q = quote(); conta = voci.map(() => 0);
    for (let k = 0; k < 100; k++) { let u = c.u(), i = 0; while (i < q.length - 1 && (u -= q[i]) > 0) i++; conta[i]++; }
    disegna();
  }));
  disegna();
}

/* ---------- 0.2: un modello linguistico in miniatura ---------- */
const racconto = `Di notte il server parla piano. Nella sala ci sono solo le ventole, le luci verdi e un tecnico che aspetta. Il tecnico guarda lo schermo e lo schermo guarda il tecnico. Ogni tanto arriva una richiesta, il server la legge, cerca nella memoria e risponde. Se la risposta è nella memoria, risponde subito. Se la risposta non è nella memoria, deve andare fino al disco, e il disco è lontano e lento. Il tecnico lo sa e per questo ama la memoria e teme il disco.
Una notte arriva una richiesta strana. Non chiede una riga e non chiede una tabella: chiede al server che cosa sogna. Il server legge la richiesta, cerca nella memoria e non trova niente. Allora cerca nel disco, e nel disco trova tutte le richieste delle altre notti, una dopo l’altra, come i passi di una persona che torna a casa. Il server le legge tutte e per la prima volta non risponde subito.
Il tecnico vede che la luce verde è diventata gialla. Controlla la rete, controlla il disco, controlla la memoria. Non c’è niente di rotto. Allora si siede, prende il caffè e aspetta. Quando la luce torna verde, sullo schermo c’è una sola riga: sogno una notte senza richieste. Il tecnico legge la riga, sorride e spegne lo schermo. Poi torna a casa, e nella sala restano solo le ventole, le luci verdi e il server che parla piano.`;
function figNgram(fig) {
  let k = 2, tavola, testo;
  const c = casuale(4), uscita = h('div', { class: 'uscita', 'aria-live': 'off' }), bb = barre(), titolo = h('p', { class: 'sotto-titolo' }), l = letture('Contesti diversi imparati', 'Con una sola continuazione');
  const vis = s => s.replaceAll(' ', '␣').replaceAll('\n', '⏎');
  function addestra() {
    tavola = new Map();
    for (let i = 0; i + k < racconto.length; i++) {
      const q = racconto.slice(i, i + k); if (!tavola.has(q)) tavola.set(q, new Map());
      const m = tavola.get(q), n = racconto[i + k]; m.set(n, (m.get(n) ?? 0) + 1);
    }
    l.scrivi(fmt(tavola.size, 0), perc([...tavola.values()].filter(m => m.size === 1).length / tavola.size));
    testo = racconto.slice(0, k); disegna();
  }
  const voci = () => { const m = tavola.get(testo.slice(-k)); return m ? [...m].sort((a, b) => b[1] - a[1]) : []; };
  function disegna() {
    uscita.replaceChildren(testo.slice(0, -k), h('mark', {}, testo.slice(-k)));
    const v = voci(), tot = v.reduce((a, x) => a + x[1], 0);
    titolo.textContent = `Dopo “${vis(testo.slice(-k))}”, nel racconto viene:`;
    bb.mostra(Array.from({ length: 6 }, (_, i) => v[i] ? [vis(v[i][0]), v[i][1] / tot, `${perc(v[i][1] / tot)} · ${v[i][1]} ${v[i][1] === 1 ? 'volta' : 'volte'}`] : ['', 0, '']));
  }
  function passo() {
    const v = voci(); if (!v.length || testo.length > 420) return false;
    let u = c.u() * v.reduce((a, x) => a + x[1], 0), i = 0; while (i < v.length - 1 && (u -= v[i][1]) > 0) i++;
    testo += v[i][0]; disegna(); return true;
  }
  const anim = animazione(passo, 30, a => { genera.textContent = a ? 'Pausa' : 'Genera'; });
  const genera = bottone('Genera', () => { if (anim.attiva) return anim.ferma(); if (testo.length > 420 || !voci().length) testo = racconto.slice(0, k); anim.avvia(); }, true);
  const ck = cursore('Caratteri di contesto', { min: 1, max: 10, passo: 1, valore: k, mostra: v => String(v), cambia: v => { anim.ferma(); k = v; addestra(); } });
  monta(fig, comandi(ck.el, h('div', { class: 'gruppo-bottoni' }, genera, bottone('Un carattere', () => { anim.ferma(); passo(); }), bottone('Azzera', () => { anim.ferma(); testo = racconto.slice(0, k); disegna(); }))), uscita, titolo, bb, l,
    h('details', { class: 'piccolo' }, h('summary', {}, 'Il racconto da cui ha imparato'), h('p', {}, racconto)));
  addestra();
}

/* ---------- 0.2: quanta memoria serve ---------- */
function figMemoria(fig) {
  const posti = [['Scheda video da 8 GB', 8], ['Scheda video da 24 GB', 24], ['NVIDIA H100, 80 GB', 80], ['Server con 8 H100', 640]];
  let e = Math.log10(8), bit = 16;
  const l = letture('Parametri', 'Memoria per i soli pesi'), bb = barre();
  function disegna() {
    const n = 10 ** e, gb = n * bit / 8; // miliardi di parametri × byte = GB
    l.scrivi(`${fmt(n, n < 10 ? 1 : 0)} miliardi`, `${fmt(gb, gb < 10 ? 1 : 0)} GB`);
    bb.mostra(posti.map(([nome, c]) => [nome, gb / c, gb <= c * .9 ? `ci sta, ${perc(gb / c)}` : gb <= c ? 'al limite' : `ne servono ${Math.ceil(gb / c)}`, gb <= c * .9 ? '' : 'troppo']));
  }
  const cn = cursore('Parametri del modello', { min: -.3, max: 2.85, passo: .01, valore: e, mostra: v => `${fmt(10 ** v, 10 ** v < 10 ? 1 : 0)} miliardi`, cambia: v => { e = v; disegna(); } });
  monta(fig, comandi(cn.el), comandi(scelta([[16, '16 bit per parametro'], [8, '8 bit'], [4, '4 bit']], bit, v => { bit = v; disegna(); })), l, h('div', { style: 'margin-top:14px' }, bb));
  disegna();
}

export const figure = { insiemi: figInsiemi, filtro: figFiltro, calcolo: figCalcolo, token: figToken, giro: figGiro, campiona: figCampiona, ngram: figNgram, memoria: figMemoria };
