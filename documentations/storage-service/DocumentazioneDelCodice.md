# StorageService — documentazione del codice

## 1. Il servizio in sintesi

Conserva le giornate dell'utente, con le loro attività, e le condivide con tutta l'app.
È un servizio Angular unico per tutta l'applicazione: calendario, pagina del giorno,
le due finestre di modifica (attività e altre informazioni) e home ricevono la stessa
istanza e vedono gli stessi dati.
Le giornate stanno in un signal, indicizzate per data (`YYYY-MM-DD`): i componenti
le leggono e Angular aggiorna la pagina quando cambiano.
I dati sopravvivono alla ricarica perché vengono salvati nel `localStorage` del browser,
una piccola memoria legata al sito che contiene solo testo: a ogni salvataggio tutte
le giornate vengono trasformate in testo JSON e scritte sotto un'unica chiave; all'avvio
il testo viene riletto e ritrasformato in oggetti.
Alla prima visita, o se il testo salvato è illeggibile, l'app parte senza giornate.
Le giornate si modificano solo con `saveDay`, che sostituisce la giornata intera:
aggiungere, modificare ed eliminare un'attività o una voce passano tutte da lì.
I dati restano nel browser dell'utente: non vengono inviati a nessun server.

## 2. Librerie e import

### Angular — `@angular/core`
| Import | A cosa serve qui |
|---|---|
| `Injectable` | Dichiara la classe come servizio; con `providedIn: 'root'` Angular ne crea una sola istanza per tutta l'app. |
| `signal` | Contiene le giornate (`daysState`) e avvisa i componenti quando cambiano. |

### File del progetto
| Import | Da dove | A cosa serve qui |
|---|---|---|
| `DayDetail` | `models/calendar-event.model` | Tipo di una giornata: data, attività con orario (`timeline`) e altre informazioni (`extra`). |
| `parseDate` | `functions/date-utils` | Controlla che la data di una giornata sia nel formato `YYYY-MM-DD` e reale, prima di salvarla. |

## 3. Blocchi di codice

### 6.1 — STORAGE_KEY

```ts
const STORAGE_KEY = 'crono-days';
```

**Scopo**
È la chiave sotto cui le giornate vengono salvate nel `localStorage`: il nome del
"cassetto" che contiene tutti i dati dell'utente.

**Quando viene chiamato**
È una costante fuori dalla classe: la usano `loadDays` (6.2) per leggere e `saveDay` (6.6)
per scrivere.

**Come funziona**
Scritta una sola volta, garantisce che lettura e scrittura usino lo stesso cassetto:
un errore di battitura in uno dei due punti farebbe salvare i dati in un posto e cercarli
in un altro.

**Note**
- Cambiarne il valore equivale a perdere i dati: il browser dell'utente conserva ancora
  il vecchio cassetto, ma l'app non lo cercherebbe più. Il test
  `starts without days when the saved text is unreadable` in `storage.service.spec.ts`
  scrive la chiave per esteso proprio per accorgersi di un cambio involontario.
- Il nome ha il prefisso del progetto perché il `localStorage` è condiviso da tutto ciò
  che gira sullo stesso indirizzo (ad esempio `localhost:4200` durante lo sviluppo).

### 6.2 — loadDays()

```ts
function loadDays(): Record<string, DayDetail> {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === null ? {} : JSON.parse(saved);
  } catch {
    return {};
  }
}
```

**Scopo**
Recupera le giornate salvate nel browser, per ritrovarle dopo una ricarica della pagina.

**Quando viene chiamato**
Una sola volta, quando Angular crea il servizio all'avvio dell'app: fornisce il valore
iniziale di `daysState` (6.3).

**Come funziona**
1. `localStorage.getItem` legge il testo salvato sotto `STORAGE_KEY` (6.1); se il cassetto
   non è mai stato riempito restituisce `null`.
2. Con `null`, cioè alla prima visita, restituisce `{}`: un oggetto senza giornate.
3. Altrimenti `JSON.parse` ritrasforma il testo nell'oggetto con le giornate,
   indicizzate per data.
4. Se qualcosa va storto (testo rovinato, browser che blocca il `localStorage`)
   l'errore finisce nel `catch` e restituisce `{}`: l'app parte vuota invece di bloccarsi.

**Note**
- È una funzione fuori dalla classe perché serve prima che il servizio esista: dà il
  valore iniziale al signal.
- `JSON.parse` non controlla la forma dei dati: TypeScript si fida che il testo
  contenga davvero delle `DayDetail`. Poiché il testo lo scrive solo `saveDay` (6.6),
  un controllo completo sarebbe una complicazione per un caso inverosimile.
- Con un testo illeggibile, il primo salvataggio successivo lo sostituisce: i dati
  rovinati si perdono, ma erano già inutilizzabili.

### 6.3 — daysState

```ts
private readonly daysState = signal<Record<string, DayDetail>>(loadDays());
```

**Scopo**
Contiene tutte le giornate dell'utente mentre l'app è aperta: è l'unica fonte dei dati
per tutti i componenti.

**Quando viene chiamato**
Riceve il valore iniziale da `loadDays` (6.2) quando Angular crea il servizio.
Lo leggono `days` (6.4) e `getDay` (6.5); lo modifica solo `saveDay` (6.6).

**Come funziona**
È un signal che contiene un oggetto: ogni chiave è una data (`YYYY-MM-DD`) e il suo
valore è la `DayDetail` di quel giorno. Indicizzare per data permette di trovare
una giornata subito, senza scorrere un elenco.

**Note**
- È `private`: dall'esterno non si può modificare, così ogni cambiamento passa da
  `saveDay`, che controlla la data e salva nel `localStorage`.
- Un giorno senza attività può restare presente con `timeline` vuota: succede quando
  si eliminano tutte le sue attività.

### 6.4 — days

```ts
readonly days = this.daysState.asReadonly();
```

**Scopo**
Espone le giornate ai componenti in sola lettura.

**Quando viene chiamato**
Lo leggono il calendario, per segnare i giorni con contenuti, e la pagina del giorno,
per trovare le attività di un giorno comprese quelle iniziate il giorno prima.

**Come funziona**
`asReadonly()` crea una versione del signal che si può leggere ma non modificare:
i componenti vedono ogni cambiamento di `daysState` (6.3) e Angular ricalcola i loro
`computed`, ma non possono chiamare `set` o `update`.

**Note**
- Serve a chi ha bisogno di più giornate insieme; per una sola basta `getDay` (6.5).

### 6.5 — getDay()

```ts
getDay(date: string): DayDetail | null {
  return this.daysState()[date] ?? null;
}
```

**Scopo**
Restituisce la giornata di una data, se esiste.

**Quando viene chiamato**
Dalla home, per le attività di oggi; dalla pagina del giorno, per le altre informazioni
(`extra`, 4.4) e prima di eliminare un'attività o una voce (4.11); dalle finestre delle
attività e degli extra, prima di salvare (`save()`, 5.7 e 7.6).

**Come funziona**
Cerca la data tra le chiavi di `daysState` (6.3); se non c'è, `?? null` restituisce
`null` invece di `undefined`, così chi chiama ha un solo caso "giornata assente".

**Note**
- Leggendo il signal, chi lo usa dentro un `computed` viene ricalcolato quando le
  giornate cambiano.
- La giornata restituita è quella conservata nel servizio: chi la riceve non deve
  modificarla direttamente, ma passarne una nuova a `saveDay` (6.6).

### 6.6 — saveDay()

```ts
saveDay(day: DayDetail): void {
  if (!parseDate(day.date)) throw new Error('La data della giornata deve essere YYYY-MM-DD.');
  const savedDay = structuredClone(day);
  this.daysState.update(days => ({ ...days, [savedDay.date]: savedDay }));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(this.daysState()));
}
```

**Scopo**
Salva una giornata, sostituendo quella con la stessa data o aggiungendola se non c'era.
È l'unico punto in cui le giornate cambiano.

**Quando viene chiamato**
Dalle finestre delle attività e degli extra, in `save()` (5.7 e 7.6), per aggiungere o
modificare; dalla pagina del giorno, in `confirmActivityDelete()` e `confirmExtraDelete()`
(4.11), per eliminare.

**Come funziona**
1. `parseDate` controlla la data: se non è valida lancia un errore e non salva nulla,
   così nei dati non entra una chiave sbagliata.
2. `structuredClone` fa una copia completa della giornata: modifiche successive
   all'oggetto originale, fatte da chi l'ha passato, non toccano i dati salvati.
3. `update` crea un nuovo oggetto con tutte le giornate e, sotto la sua data,
   la giornata nuova; Angular avvisa i componenti che leggono le giornate.
4. `localStorage.setItem` trasforma tutte le giornate in testo JSON e le scrive sotto
   `STORAGE_KEY` (6.1), al posto del testo precedente.

**Note**
- Riceve la giornata intera e non sa cosa è cambiato: aggiungere, modificare ed
  eliminare un'attività sono preparati da chi lo chiama. Va bene per il browser,
  dove il cassetto si riscrive comunque per intero; con un database servirà invece
  un'operazione per ogni attività, indicata dal suo `id`.
- Se il browser rifiuta la scrittura (cassetto pieno o bloccato), `setItem` lancia
  un errore: caso considerato inverosimile e non gestito.
