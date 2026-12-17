# Under the Hood

Un corso in italiano per sviluppatori che usano già l'intelligenza artificiale e vogliono capire come funziona sotto il cofano.

Comincia con un'introduzione senza formule: che cos'è l'AI e cosa succede quando si scrive a un LLM. Poi riparte da una
retta che impara dai dati e arriva ai Transformer, all'addestramento di un piccolo LLM e alla costruzione di
prodotti. È un sito da avviare sul proprio PC, con simulazioni da manovrare, quiz, ripasso a distanza di giorni e laboratori di
programmazione. Gli esempi e i paragoni sono pensati per chi conosce .NET e SQL Server; la matematica viene ripresa da zero
quando serve.

## Programma

Ogni settimana ha tre lezioni e un laboratorio. Le lezioni disponibili durano circa 30-45 minuti, compresi figure, esercizi e quiz;
per il laboratorio ci vuole circa un'ora e mezza.

| | Tema | Stato |
|---|---|---|
| 0 | Introduzione: che cos'è l'AI, cosa succede quando scrivi a un LLM | disponibile |
| 1 | Imparare dai dati | disponibile |
| 2 | Reti neurali e backpropagation | in preparazione |
| 3 | Addestrare bene | in preparazione |
| 4 | Dal testo ai numeri | in preparazione |
| 5 | Attention e Transformer | in preparazione |
| 6 | Addestrare un LLM | in preparazione |
| 7 | Da modello grezzo ad assistente | in preparazione |
| 8 | Inferenza e prestazioni | in preparazione |
| 9 | Costruire prodotti | in preparazione |
| 10 | Oltre gli LLM (facoltativa) | in preparazione |

## Per iniziare

Con l'[SDK di .NET 10](https://dotnet.microsoft.com/download), che serve anche per i laboratori:

```
dotnet run
```

Oppure con Docker, per leggere soltanto le lezioni:

```
docker compose up --build
```

In entrambi i casi il corso è su <http://localhost:5070> e i progressi restano sul tuo PC. I laboratori sono nella cartella
`labs/`: si completano i file in `Esercizio/`, e le istruzioni sono nelle pagine del corso.

Per offrirlo a più persone da un server interno c'è [compose.server.yaml](compose.server.yaml), con le istruzioni all'inizio del
file. Il sito non ha login né HTTPS, quindi va messo dietro un reverse proxy o su una rete fidata.

## Come è fatto

Testi, figure e codice sono scritti con Claude, l'assistente AI di Anthropic. I dati usati negli esempi sono inventati e le fonti
sono alla fine di ogni lezione. Possono esserci errori: se ne trovi uno, apri una issue.

## Licenza

- **Codice**, compresi i laboratori e gli esempi nelle lezioni: [MIT](LICENSE).
- **Testi e figure** delle pagine del corso, carte di ripasso e glossario: [CC BY 4.0](LICENSE-CC-BY-4.0.txt). Si possono
  riusare e modificare citando "Under the Hood, di SirAndersonDev" con un link al repository e indicando le modifiche.
- [KaTeX](https://katex.org), che disegna le formule, è incluso in `wwwroot/lib/katex` con la sua licenza MIT.
