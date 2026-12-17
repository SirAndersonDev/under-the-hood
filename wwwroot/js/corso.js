// Programma, carte di ripasso e glossario. È l'unico posto da aggiornare quando si aggiunge una settimana.

const L = (settimana, n, titolo, minuti) => ({
  id: `${settimana}.${n}`, titolo, minuti,
  url: `/settimane/${String(settimana).padStart(2, '0')}/${n === 'lab' ? 'laboratorio' : 'lezione-' + n}.html`
});

export const settimane = [
  { n: 0, titolo: 'Introduzione', domanda: 'Che cos’è l’intelligenza artificiale, e cosa succede quando le scrivi?',
    lezioni: [
      L(0, 1, 'Che cos’è l’intelligenza artificiale, e come ci siamo arrivati', 30),
      L(0, 2, 'Cosa succede quando scrivi a un LLM', 40)
    ] },
  { n: 1, titolo: 'Imparare dai dati', domanda: 'Come fa un programma a migliorarsi da solo?',
    lezioni: [
      L(1, 1, 'Un modello è una funzione con delle manopole', 35),
      L(1, 2, 'Scendere lungo l’errore', 40),
      L(1, 3, 'Vettori, matrici e mini-batch', 45),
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
  { id: '0.1-a', lezione: '0.1', d: 'Che rapporto c’è fra AI, machine learning, deep learning e LLM?', r: 'Sono insiemi uno dentro l’altro. L’AI è il campo; il machine learning è la parte che ricava le regole dagli esempi; il deep learning usa reti con molti strati; gli LLM sono reti profonde addestrate a prevedere testo.' },
  { id: '0.1-b', lezione: '0.1', d: 'Quando conviene scrivere le regole invece di farle imparare?', r: 'Quando le regole sono note e precise, quando ogni decisione va giustificata e quando gli errori non sono tollerabili. Il machine learning serve quando sai riconoscere la risposta giusta ma non sai descriverla.' },
  { id: '0.1-c', lezione: '0.1', d: 'Quali sono i tre modi di imparare, e chi fornisce la risposta giusta in ognuno?', r: 'Supervisionato: la fornisce qualcuno, con un’etichetta. Auto-supervisionato: è già nei dati, per esempio la parola successiva. Per rinforzo: non c’è, c’è solo un punteggio sul risultato.' },
  { id: '0.1-d', lezione: '0.1', d: 'Perché il deep learning è esploso dopo il 2012 se le idee erano degli anni 80?', r: 'Servivano insieme tre cose: molti dati (il web), molto calcolo (le GPU) e una serie di migliorie tecniche che rendono addestrabili le reti con molti strati.' },
  { id: '0.2-a', lezione: '0.2', d: 'Quali sono le cinque tappe con cui un LLM produce un pezzo di risposta?', r: 'Testo in token, token in vettori, strati che li arricchiscono con il contesto, probabilità per ogni voce del vocabolario, scelta di un token. Poi si aggiunge al testo e si ricomincia.' },
  { id: '0.2-b', lezione: '0.2', d: 'Cosa cambia con la temperatura, e cosa non cambia?', r: 'Cambia quanto l’estrazione favorisce i candidati più probabili. Non cambia ciò che il modello sa: a temperatura bassa un errore diventa ripetibile, non corretto.' },
  { id: '0.2-c', lezione: '0.2', d: 'Come fa una chat a ricordare, se il modello non ha memoria?', r: 'Il programma rimanda ogni volta tutta la conversazione dentro l’input. I parametri restano fissi. Per questo esiste un limite di contesto e le conversazioni lunghe costano di più.' },
  { id: '0.2-d', lezione: '0.2', d: 'Perché un LLM inventa invece di dire che non lo sa?', r: 'Produce sempre una distribuzione sul prossimo token, anche quando gli manca l’informazione, e ne estrae testo plausibile. Inoltre molte prove premiano chi tira a indovinare rispetto a chi si astiene.' },
  { id: '1.1-a', lezione: '1.1', d: 'Che differenza c’è fra parametri e input di un modello?', r: 'L’input cambia a ogni chiamata. I parametri sono i numeri interni scelti durante l’addestramento e restano fissi quando il modello viene usato.' },
  { id: '1.1-b', lezione: '1.1', d: 'A cosa serve la loss?', r: 'Riassume in un solo numero quanto il modello sbaglia sui dati. Trasforma “impara” in un problema preciso: trova i parametri che rendono minimo quel numero.' },
  { id: '1.1-c', lezione: '1.1', d: 'Perché l’errore quadratico medio è sensibile agli outlier?', r: 'Perché eleva al quadrato: uno scarto 10 volte più grande pesa 100 volte di più. Un solo punto anomalo può spostare tutta la retta.' },
  { id: '1.1-d', lezione: '1.1', d: 'In cosa UPDATE STATISTICS somiglia a un addestramento, e in cosa no?', r: 'Somiglia: ricava dai dati dei numeri che poi servono a fare stime. Non somiglia: calcola direttamente un riassunto dei dati, senza cercare i parametri che minimizzano un errore di previsione.' },
  { id: '1.1-e', lezione: '1.1', d: 'Cos’è l’overfitting e come si riconosce?', r: 'Il modello insegue il rumore dei dati visti invece della regola. Si riconosce perché l’errore sui dati di addestramento è basso e quello su dati nuovi è molto più alto.' },
  { id: '1.1-f', lezione: '1.1', d: 'Perché serve una baseline?', r: 'Un errore da solo non dice se è grande o piccolo. Si confronta con quello di un modello banale, per esempio chi risponde sempre la media o la classe più comune.' },
  { id: '1.2-a', lezione: '1.2', d: 'Cosa dice la derivata della loss rispetto a un parametro?', r: 'Di quanto cambia la loss, in proporzione, se aumento di pochissimo quel parametro. Il segno dà la direzione, il valore assoluto la ripidità.' },
  { id: '1.2-b', lezione: '1.2', d: 'Qual è la regola di aggiornamento della discesa del gradiente?', r: 'parametro ← parametro − learning rate × derivata della loss rispetto a quel parametro. Il meno c’è perché il gradiente punta in salita.' },
  { id: '1.2-c', lezione: '1.2', d: 'Cosa succede con un learning rate troppo alto? E troppo basso?', r: 'Troppo alto: ogni passo scavalca il minimo e finisce più in alto di prima, quindi la loss esplode. Troppo basso: si scende, ma servono moltissimi passi.' },
  { id: '1.2-d', lezione: '1.2', d: 'Perché conviene normalizzare gli input?', r: 'Con scale molto diverse la loss è una valle stretta e lunga: la direzione ripida limita il learning rate e in quella piatta si avanza lentissimi. Normalizzando, la valle diventa quasi rotonda.' },
  { id: '1.2-e', lezione: '1.2', d: 'Perché esiste un learning rate massimo?', r: 'Su una conca di curvatura λ ogni passo moltiplica la distanza dal minimo per 1 − ηλ. Se η supera 2/λ il fattore esce da −1…1 e la distanza cresce. Comanda la direzione più ripida.' },
  { id: '1.2-f', lezione: '1.2', d: 'A cosa serve il gradiente numerico se è troppo lento per addestrare?', r: 'A verificare che un gradiente calcolato con le formule sia giusto: si sposta un parametro di poco, si misura come cambia la loss e si confronta.' },
  { id: '1.3-a', lezione: '1.3', d: 'Cosa misura il prodotto scalare fra due vettori?', r: 'Quanto puntano nella stessa direzione, pesato per le loro lunghezze: positivo se concordi, zero se perpendicolari, negativo se opposti.' },
  { id: '1.3-b', lezione: '1.3', d: 'Come si calcola la cella (i, j) di A·B, e che forme servono?', r: 'È il prodotto scalare fra la riga i di A e la colonna j di B. Le colonne di A devono essere tante quante le righe di B: (n×k)·(k×m) = (n×m).' },
  { id: '1.3-c', lezione: '1.3', d: 'Perché si usano i mini-batch invece di tutto il dataset a ogni passo?', r: 'Un campione dà una stima rumorosa ma utile del gradiente a una frazione del costo: a parità di dati letti si fanno molti più passi. E un batch, a differenza del singolo esempio, sfrutta il parallelismo della GPU.' },
  { id: '1.3-d', lezione: '1.3', d: 'Cos’è un’epoca?', r: 'Un passaggio completo su tutti i dati di addestramento. Con N esempi e batch da B, sono circa N/B passi.' },
  { id: '1.3-e', lezione: '1.3', d: 'Perché impilare strati di sole matrici non serve?', r: 'Due trasformazioni lineari di seguito equivalgono a una sola matrice, il loro prodotto. Serve una non linearità fra uno strato e l’altro.' },
  { id: '1.3-f', lezione: '1.3', d: 'Di quanto cala il rumore del gradiente aumentando il batch?', r: 'Con la radice quadrata: per dimezzare l’errore servono quattro volte gli esempi. Per questo i primi esempi valgono molto e gli ultimi poco.' }
];

// chiave: [nome, inglese o simbolo, definizione, lezione]
export const glossario = {
  ai: ['Intelligenza artificiale', 'artificial intelligence, AI', 'Il campo che studia come far svolgere a una macchina compiti che, fatti da una persona, diremmo che richiedono intelligenza. Comprende anche tecniche senza apprendimento.', '0.1'],
  'machine-learning': ['Machine learning', 'machine learning, ML', 'La parte dell’AI in cui le regole non sono scritte da una persona ma ricavate da esempi.', '0.1'],
  'deep-learning': ['Deep learning', 'deep learning', 'Machine learning con reti neurali a molti strati.', '0.1'],
  'rete-neurale': ['Rete neurale', 'neural network', 'Un modello fatto di strati: in ognuno si calcolano somme pesate seguite da una piccola funzione non lineare.', '0.1'],
  llm: ['LLM', 'large language model', 'Una rete neurale molto grande addestrata a prevedere il prossimo token di un testo.', '0.1'],
  'ai-generativa': ['AI generativa', 'generative AI', 'Sistemi che producono contenuti nuovi, come testo, immagini, audio o codice. Indica cosa fanno, non come sono fatti.', '0.1'],
  supervisionato: ['Apprendimento supervisionato', 'supervised learning', 'Imparare da esempi a cui qualcuno ha associato la risposta giusta.', '0.1'],
  'auto-supervisionato': ['Apprendimento auto-supervisionato', 'self-supervised learning', 'Imparare da dati in cui la risposta giusta è già contenuta, per esempio prevedendo la parola successiva di un testo.', '0.1'],
  rinforzo: ['Apprendimento per rinforzo', 'reinforcement learning, RL', 'Imparare per tentativi, ricevendo un punteggio sul risultato invece della risposta giusta.', '0.1'],
  token: ['Token', 'token', 'Un pezzo di testo, spesso parte di una parola, con un suo numero nel vocabolario. È l’unità che un LLM legge e scrive.', '0.2'],
  vocabolario: ['Vocabolario', 'vocabulary', 'L’elenco fisso dei token che un modello conosce, spesso intorno alle centomila voci.', '0.2'],
  embedding: ['Embedding', 'embedding', 'Il vettore di numeri che rappresenta un token o un testo. Cose usate in modo simile hanno vettori vicini.', '0.2'],
  attention: ['Attention', 'attention', 'Il meccanismo con cui ogni token raccoglie informazioni dagli altri token che lo riguardano.', '0.2'],
  transformer: ['Transformer', 'transformer', 'L’architettura alla base di quasi tutti gli LLM: strati ripetuti che alternano attention e piccole reti neurali.', '0.2'],
  softmax: ['Softmax', 'softmax', 'Formula che trasforma un elenco di punteggi qualsiasi in probabilità positive che sommano a 1.', '0.2'],
  temperatura: ['Temperatura', 'temperature', 'Valore che regola quanto l’estrazione del prossimo token favorisce i candidati più probabili.', '0.2'],
  'top-p': ['Top-p', 'top-p, nucleus sampling', 'Regola di estrazione che tiene solo i token più probabili, finché insieme raggiungono la quota p.', '0.2'],
  'pre-addestramento': ['Pre-addestramento', 'pretraining', 'La prima e più costosa fase di addestramento di un LLM: prevedere il prossimo token su una quantità enorme di testo.', '0.2'],
  quantizzazione: ['Quantizzazione', 'quantization', 'Rappresentare i parametri con meno bit per occupare meno memoria, perdendo un po’ di precisione.', '0.2'],
  allucinazione: ['Allucinazione', 'hallucination', 'Testo falso prodotto da un modello con la stessa forma e sicurezza di quello vero.', '0.2'],
  contesto: ['Finestra di contesto', 'context window', 'La quantità massima di token che il modello può ricevere e produrre in una chiamata.', '0.2'],
  rmse: ['RMSE', 'root mean squared error', 'La radice dell’MSE. Torna nell’unità di misura di partenza, quindi si legge come errore tipico.', '1.1'],
  baseline: ['Baseline', 'baseline', 'Il risultato di un metodo banale, usato come termine di paragone per capire se un modello serve a qualcosa.', '1.1'],
  'cross-entropy': ['Cross-entropy', 'cross-entropy', 'La loss usata quando il modello prevede probabilità: il logaritmo, cambiato di segno, della probabilità data alla risposta giusta.', '1.1'],
  overfitting: ['Overfitting', 'overfitting', 'Quando il modello impara il rumore o i singoli esempi invece della regola: va bene sui dati visti e male su quelli nuovi.', '1.1'],
  estrapolazione: ['Estrapolazione', 'extrapolation', 'Prevedere per input fuori dall’intervallo visto in addestramento. Dentro l’intervallo si parla di interpolazione.', '1.1'],
  curvatura: ['Curvatura', 'curvature, λ', 'Quanto è stretta la conca della loss in una direzione, cioè quanto in fretta cambia la pendenza. Decide il learning rate massimo.', '1.2'],
  sella: ['Sella', 'saddle point', 'Punto in cui il gradiente è zero ma che non è un minimo: in alcune direzioni la loss sale, in altre scende.', '1.2'],
  norma: ['Norma', 'norm, |a|', 'La lunghezza di un vettore: la radice della somma dei quadrati dei suoi valori.', '1.3'],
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
