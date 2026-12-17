// Programma, carte di ripasso e glossario. È l'unico posto da aggiornare quando si aggiunge una settimana.

const L = (settimana, n, titolo, minuti = 35) => ({
  id: `${settimana}.${n}`, titolo, minuti,
  url: `/settimane/${String(settimana).padStart(2, '0')}/${n === 'lab' ? 'laboratorio' : 'lezione-' + n}.html`
});

export const settimane = [
  { n: 1, titolo: 'Imparare dai dati', domanda: 'Come fa un programma a migliorarsi da solo?',
    lezioni: [
      L(1, 1, 'Un modello è una funzione con delle manopole'),
      L(1, 2, 'Scendere lungo l’errore'),
      L(1, 3, 'Vettori, matrici e mini-batch'),
      L(1, 'lab', 'Laboratorio: regressione da zero in C#', 90)
    ] },
  { n: 2, titolo: 'Reti neurali e backpropagation', domanda: 'Come si distribuisce la colpa di un errore fra milioni di parametri?', laboratorio: 'mini motore di derivazione automatica in C#' },
  { n: 3, titolo: 'Addestrare bene', domanda: 'Come capisco se il modello ha imparato o ha solo memorizzato?', laboratorio: 'cifre scritte a mano, in C# e poi in PyTorch' },
  { n: 4, titolo: 'Dal testo ai numeri', domanda: 'Cosa vede davvero un LLM quando gli scrivo una frase?', laboratorio: 'tokenizer BPE in C#' },
  { n: 5, titolo: 'Attention e Transformer', domanda: 'Come fa una parola a sapere quali altre parole la riguardano?', laboratorio: 'attention in Python, con le matrici visibili' },
  { n: 6, titolo: 'Addestrare un LLM', domanda: 'Cosa serve, oltre all’architettura, per ottenere un modello linguistico?', laboratorio: 'un mini-GPT addestrato in proprio' },
  { n: 7, titolo: 'Da modello grezzo ad assistente', domanda: 'Perché un modello che completa testo finisce per rispondere alle domande?', laboratorio: 'fine-tuning LoRA di un modello piccolo' },
  { n: 8, titolo: 'Inferenza e prestazioni', domanda: 'Dove vanno il tempo e i soldi quando un LLM genera una risposta?', laboratorio: 'misure su un modello locale' },
  { n: 9, titolo: 'Costruire prodotti', domanda: 'Come si progetta un sistema affidabile attorno a un componente che può sbagliare?', laboratorio: 'RAG con .NET e SQL Server 2025' },
  { n: 10, titolo: 'Oltre gli LLM', facoltativa: true, domanda: 'Come nasce un’immagine dal rumore, e cosa non sappiamo ancora?', laboratorio: 'piccolo modello di diffusione' }
];

export const tutteLeLezioni = settimane.flatMap(s => s.lezioni ?? []);

// Carte di ripasso: entrano in gioco quando la lezione è segnata come completata.
export const carte = [
  { id: '1.1-a', lezione: '1.1', d: 'Che differenza c’è fra parametri e input di un modello?', r: 'L’input cambia a ogni chiamata. I parametri sono i numeri interni scelti durante l’addestramento e restano fissi quando il modello viene usato.' },
  { id: '1.1-b', lezione: '1.1', d: 'A cosa serve la loss?', r: 'Riassume in un solo numero quanto il modello sbaglia sui dati. Trasforma “impara” in un problema preciso: trova i parametri che rendono minimo quel numero.' },
  { id: '1.1-c', lezione: '1.1', d: 'Perché l’errore quadratico medio è sensibile agli outlier?', r: 'Perché eleva al quadrato: uno scarto 10 volte più grande pesa 100 volte di più. Un solo punto anomalo può spostare tutta la retta.' },
  { id: '1.1-d', lezione: '1.1', d: 'In cosa UPDATE STATISTICS somiglia a un addestramento, e in cosa no?', r: 'Somiglia: ricava dai dati dei numeri che poi servono a fare stime. Non somiglia: calcola direttamente un riassunto dei dati, senza cercare i parametri che minimizzano un errore di previsione.' },
  { id: '1.2-a', lezione: '1.2', d: 'Cosa dice la derivata della loss rispetto a un parametro?', r: 'Di quanto cambia la loss, in proporzione, se aumento di pochissimo quel parametro. Il segno dà la direzione, il valore assoluto la ripidità.' },
  { id: '1.2-b', lezione: '1.2', d: 'Qual è la regola di aggiornamento della discesa del gradiente?', r: 'parametro ← parametro − learning rate × derivata della loss rispetto a quel parametro. Il meno c’è perché il gradiente punta in salita.' },
  { id: '1.2-c', lezione: '1.2', d: 'Cosa succede con un learning rate troppo alto? E troppo basso?', r: 'Troppo alto: ogni passo scavalca il minimo e finisce più in alto di prima, quindi la loss esplode. Troppo basso: si scende, ma servono moltissimi passi.' },
  { id: '1.2-d', lezione: '1.2', d: 'Perché conviene normalizzare gli input?', r: 'Con scale molto diverse la loss è una valle stretta e lunga: la direzione ripida limita il learning rate e in quella piatta si avanza lentissimi. Normalizzando, la valle diventa quasi rotonda.' },
  { id: '1.3-a', lezione: '1.3', d: 'Cosa misura il prodotto scalare fra due vettori?', r: 'Quanto puntano nella stessa direzione, pesato per le loro lunghezze: positivo se concordi, zero se perpendicolari, negativo se opposti.' },
  { id: '1.3-b', lezione: '1.3', d: 'Come si calcola la cella (i, j) di A·B, e che forme servono?', r: 'È il prodotto scalare fra la riga i di A e la colonna j di B. Le colonne di A devono essere tante quante le righe di B: (n×k)·(k×m) = (n×m).' },
  { id: '1.3-c', lezione: '1.3', d: 'Perché si usano i mini-batch invece di tutto il dataset a ogni passo?', r: 'Un campione dà una stima rumorosa ma utile del gradiente a una frazione del costo: a parità di dati letti si fanno molti più passi. E un batch, a differenza del singolo esempio, sfrutta il parallelismo della GPU.' },
  { id: '1.3-d', lezione: '1.3', d: 'Cos’è un’epoca?', r: 'Un passaggio completo su tutti i dati di addestramento. Con N esempi e batch da B, sono circa N/B passi.' }
];

// chiave: [nome, inglese o simbolo, definizione, lezione]
export const glossario = {
  modello: ['Modello', 'model', 'Una funzione con dei parametri regolabili che, dato un input, produce una previsione.', '1.1'],
  parametro: ['Parametro', 'parameter', 'Numero interno al modello, scelto dall’addestramento. Pesi e bias sono parametri.', '1.1'],
  peso: ['Peso', 'weight, w', 'Parametro che moltiplica un input: dice quanto quell’input conta.', '1.1'],
  bias: ['Bias', 'bias, b', 'Parametro che si somma al risultato: è la previsione quando tutti gli input valgono zero. Non c’entra con il pregiudizio nei dati, che in inglese si chiama allo stesso modo.', '1.1'],
  feature: ['Feature', 'feature', 'Una caratteristica misurabile dell’esempio, data in ingresso al modello. In una tabella sarebbe una colonna.', '1.1'],
  target: ['Target', 'target, label', 'La risposta giusta associata a un esempio, quella che il modello dovrebbe prevedere.', '1.1'],
  loss: ['Loss', 'loss function', 'Funzione che riassume in un numero quanto il modello sbaglia. Addestrare significa renderla piccola.', '1.1'],
  mse: ['MSE', 'mean squared error', 'Errore quadratico medio: la media dei quadrati degli scarti fra previsione e target.', '1.1'],
  mae: ['MAE', 'mean absolute error', 'Errore assoluto medio: la media degli scarti presi senza segno. Meno sensibile agli outlier dell’MSE.', '1.1'],
  addestramento: ['Addestramento', 'training', 'La ricerca dei parametri che rendono piccola la loss sui dati.', '1.1'],
  inferenza: ['Inferenza', 'inference', 'L’uso del modello già addestrato, a parametri fissi.', '1.1'],
  derivata: ['Derivata', 'derivative', 'La pendenza di una funzione in un punto: quanto varia l’uscita, in proporzione, per una variazione minuscola dell’ingresso.', '1.2'],
  gradiente: ['Gradiente', 'gradient', 'Il vettore con le derivate della loss rispetto a tutti i parametri. Punta nella direzione di massima salita.', '1.2'],
  'learning-rate': ['Learning rate', 'learning rate, η', 'Il fattore che decide quanto è lungo ogni passo della discesa del gradiente.', '1.2'],
  iperparametro: ['Iperparametro', 'hyperparameter', 'Un valore che scegli tu prima dell’addestramento, come il learning rate o la dimensione del batch.', '1.2'],
  normalizzazione: ['Normalizzazione', 'standardization', 'Portare ogni feature a media 0 e deviazione standard 1, così le scale sono confrontabili.', '1.2'],
  vettore: ['Vettore', 'vector', 'Una lista ordinata di numeri; in geometria, una freccia con direzione e lunghezza.', '1.3'],
  'prodotto-scalare': ['Prodotto scalare', 'dot product', 'Somma dei prodotti elemento per elemento di due vettori. Misura quanto sono allineati, pesato per le lunghezze.', '1.3'],
  batch: ['Mini-batch', 'batch', 'Il gruppo di esempi usato per calcolare un singolo passo di addestramento.', '1.3'],
  epoca: ['Epoca', 'epoch', 'Un passaggio completo su tutti i dati di addestramento.', '1.3'],
  sgd: ['SGD', 'stochastic gradient descent', 'Discesa del gradiente che a ogni passo usa solo un campione casuale dei dati.', '1.3']
};
