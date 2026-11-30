# DayDetail — documentazione del codice

## 1. Il componente in sintesi

È la pagina di un singolo giorno, aperta dalla rotta `/day/YYYY-MM-DD`
(`/day` porta a oggi). Mostra la data, il giorno della settimana e se è oggi,
con i link al giorno precedente e successivo e il link per tornare al calendario
sul mese del giorno mostrato.
Contiene tre pannelli: la timeline circolare (componente `CircularTimeline`),
l'elenco delle attività con orario e l'elenco delle informazioni senza orario.
Le attività che proseguono oltre la mezzanotte compaiono in entrambi i giorni,
limitate alle ore del giorno mostrato.
Il pulsante sotto la data apre la finestra delle attività (`DayActivityEditor`):
la pagina non modifica direttamente i dati, ma si aggiorna da sola dopo ogni
salvataggio, perché legge le giornate da `StorageService` tramite signal.
È pensata per essere usabile da tastiera e con screen reader.

## 2. Librerie e import

### Angular — `@angular/core`
| Import | A cosa serve qui |
|---|---|
| `Component` | Dichiara la classe come componente Angular (selettore, template, stili). |
| `signal`, `computed` | Stato reattivo della pagina e valori derivati dalla data (es. `dateKey`, `timeline`, `activities`). |
| `inject` | Ottiene i servizi necessari (`ActivatedRoute`, `StorageService`). |

### Angular — `@angular/core/rxjs-interop`
| Import | A cosa serve qui |
|---|---|
| `toSignal` | Trasforma i parametri dell'indirizzo in un signal, così la pagina si aggiorna quando cambia il giorno. |
| `takeUntilDestroyed` | Interrompe l'ascolto dei cambi di lingua quando la pagina viene rimossa. |

### Angular — `@angular/router`
| Import | A cosa serve qui |
|---|---|
| `ActivatedRoute` | Dà accesso alla data contenuta nell'indirizzo (`/day/YYYY-MM-DD`). |
| `RouterLink` | Collega i link "‹ Calendario" e giorno precedente / successivo. |

### Traduzioni — `@ngx-translate/core`
| Import | A cosa serve qui |
|---|---|
| `TranslateModule` | Rende disponibile nel template il pipe `translate` per i testi in italiano e inglese. |
| `TranslateService` | Fornisce la lingua corrente e ne segnala i cambi. |

### Date — `dayjs`
| Import | A cosa serve qui |
|---|---|
| `dayjs` | Scrive la data nella lingua corrente, calcola i giorni vicini e confronta le date. |
| `dayjs/locale/it`, `dayjs/locale/en` | Nomi di mesi e giorni in italiano e in inglese. |

### File del progetto
| Import | Da dove | A cosa serve qui |
|---|---|---|
| `TimelineEvent`, `NonTimelineEvent` | `models/calendar-event.model` | Tipi delle attività con orario e delle informazioni senza orario. |
| `EVENT_COLORS`, `eventTitle` | `models/event-presentation` | Colore di ogni tipo di attività e titolo da mostrare nell'elenco (`eventColors`, `activityTitle`). |
| `dayEventPortions` | `functions/timeline-portions` | Taglia le attività ai confini del giorno mostrato, in porzioni. |
| `formatDate`, `parseDate` | `functions/date-utils` | Trasformano una data nel testo `YYYY-MM-DD` e viceversa, controllando che sia valida. |
| `eventsOnDay` | `functions/day-events` | Restituisce le attività del giorno, incluse quelle iniziate il giorno prima. |
| `StorageService` | `services/storage.service` | Fornisce le giornate salvate. |
| `CircularTimeline` | `ui/circular-timeline` | Componente che disegna la timeline circolare della giornata. |
| `DayActivityEditor` | `ui/day-activity-editor` | Finestra per aggiungere, modificare ed eliminare le attività del giorno. |

## 3. Blocchi di codice

### 4.1 — date / dateKey

```ts
date = computed(() => parseDate(this.params().get('date') ?? '') ?? new Date());
dateKey = computed(() => formatDate(this.date()));
```

**Scopo**
Indicano il giorno mostrato dalla pagina: `date` come data, `dateKey` come testo
`YYYY-MM-DD`, la chiave con cui le giornate sono salvate.

**Quando viene chiamato**
Sono `computed`: Angular li ricalcola quando cambia la data nell'indirizzo
(`params`). `date` è letto dai blocchi 4.2 e 4.5, dalla timeline e dalla finestra
delle attività nel template; `dateKey` dai dati del giorno (4.4).

**Come funziona**
1. `params` è un signal con i parametri dell'indirizzo, ottenuto con `toSignal`
   da `ActivatedRoute`; `get('date')` legge la data, per esempio `2026-11-19`.
2. `parseDate` la trasforma in una data, controllando che sia valida.
3. `dateKey` la riporta al formato `YYYY-MM-DD` con `formatDate`.

**Note**
- Le date non valide non arrivano mai qui: la rotta `day/:date` in `app.routes.ts`
  le controlla prima e riporta al calendario. `?? new Date()` è solo una protezione.
- Passando da un giorno all'altro (per esempio con i link del blocco 4.3), Angular
  riusa la stessa pagina e cambia solo l'indirizzo: tutti i valori derivati dalla data
  si ricalcolano da soli.

### 4.2 — currentDate / weekday / fullDate / isToday

```ts
currentDate = computed(() => dayjs(this.date()).locale(this.currentLang()));
weekday = computed(() => this.currentDate().format('dddd'));
fullDate = computed(() => this.currentDate().format('D MMMM YYYY'));
isToday = computed(() => this.currentDate().isSame(dayjs(), 'day'));
```

**Scopo**
Preparano la data della pagina nella lingua corrente e i testi del titolo:
giorno della settimana, data per esteso e indicazione "Oggi".

**Quando viene chiamato**
Sono `computed`: Angular li ricalcola quando cambia la data (4.1) o la lingua
(`currentLang`, 4.6). Li legge il template nell'intestazione; `currentDate` è usato
anche dai giorni vicini (4.3) e dal link "‹ Calendario", per il mese.

**Come funziona**
1. `currentDate` è la data della pagina in formato `dayjs`, con la lingua corrente.
2. `weekday` ne scrive il giorno della settimana (es. "giovedì"), `fullDate` la data
   per esteso (es. "19 novembre 2026").
3. `isToday` confronta la data con quella di oggi (`dayjs()`), considerando solo il giorno.

**Note**
- La lingua vale solo per questa data: l'impostazione globale di `dayjs` non viene toccata.
- Il link "‹ Calendario" usa `currentDate().format('YYYY-MM')` come parametro `month`:
  il calendario si riapre sul mese del giorno mostrato.

### 4.3 — previousDay / nextDay

```ts
previousDay = computed(() => this.currentDate().subtract(1, 'day'));
nextDay = computed(() => this.currentDate().add(1, 'day'));
```

**Scopo**
Calcolano il giorno precedente e il giorno successivo, per i link che permettono
di spostarsi tra i giorni senza tornare al calendario.

**Quando viene chiamato**
Sono `computed`: Angular li ricalcola quando cambia `currentDate` (4.2).
Li legge il template, nel blocco `<nav class="day-nav">` sotto la data.

**Come funziona**
1. Partono da `currentDate` e tolgono o aggiungono un giorno: `dayjs` gestisce
   da solo i cambi di mese e di anno (dal 31 dicembre al 1 gennaio).
2. Nel template ogni link usa:
   - `format('YYYY-MM-DD')` per l'indirizzo del giorno (`/day/2026-11-18`);
   - `format('D MMMM')` per il testo visibile (es. "18 novembre");
   - `format('dddd D MMMM YYYY')` per il nome completo letto dallo screen reader,
     dentro le traduzioni `PreviousDay` / `NextDay`.

**Note**
- Mantengono la lingua di `currentDate`, quindi i testi cambiano da soli al cambio di lingua.
- Il nome letto dallo screen reader contiene il testo visibile, come chiedono le linee
  guida di accessibilità: chi usa i comandi vocali può dire "clic 18 novembre".
- I simboli ‹ e › sono in uno `<span aria-hidden="true">`, così lo screen reader non li legge.

### 4.4 — timeline / extra

```ts
timeline = computed(() => eventsOnDay(this.storage.days(), this.dateKey()));
extra = computed(() => this.storage.getDay(this.dateKey())?.extra ?? []);
```

**Scopo**
Leggono i dati del giorno mostrato: `timeline` le attività con orario,
`extra` le informazioni senza orario (note, promemoria, spese, entrate).

**Quando viene chiamato**
Sono `computed`: Angular li ricalcola quando cambia il giorno (`dateKey`, 4.1)
o quando cambiano le giornate salvate, per esempio dopo un salvataggio nella finestra
delle attività. `timeline` è letto dalle porzioni (4.5) e dalla timeline circolare
nel template; `extra` dal pannello "Note e altre informazioni".

**Come funziona**
1. `eventsOnDay` restituisce le attività che toccano il giorno, comprese quelle
   iniziate il giorno prima e proseguite oltre la mezzanotte.
2. `getDay(dateKey)` legge la giornata salvata; `?.extra ?? []` ne prende le
   informazioni senza orario, oppure una lista vuota se la giornata non esiste.

**Note**
- `storage.days()` e `getDay` leggono un signal: per questo la pagina si aggiorna
  da sola quando la finestra delle attività salva o elimina qualcosa.
- La regola della mezzanotte non è scritta qui: la applica `eventsOnDay`, la stessa
  funzione usata dal calendario e dalla finestra delle attività.
- In vista di un database: sono gli unici due punti in cui la pagina legge i dati.

### 4.5 — activityPortions / activities / totalMinutes

```ts
activityPortions = computed(() => dayEventPortions(this.timeline(), this.date()));
activities = computed(() => [...new Set(this.activityPortions().map(portion => portion.event))]);
totalMinutes = computed(() => this.activityPortions()
  .reduce((total, portion) => total + portion.end.diff(portion.start, 'minute'), 0));
```

**Scopo**
Preparano l'elenco delle attività del pannello "Attività della giornata" e il suo
riepilogo: quante attività e quanti minuti cadono nel giorno mostrato.

**Quando viene chiamato**
Sono `computed`: Angular li ricalcola quando cambiano le attività (`timeline`, 4.4)
o la data (4.1). `activities` e `totalMinutes` li legge il template; `activityPortions`
è usato anche da `portionsOf` (4.10).

**Come funziona**
1. `dayEventPortions` taglia ogni attività ai confini del giorno e la divide in
   porzioni, una per ogni fascia del giorno (notte o giorno) che attraversa.
   Le attività che non toccano il giorno non producono porzioni.
2. `activities` prende l'attività di ogni porzione e toglie i doppioni con `Set`:
   un'attività divisa in più porzioni compare una sola volta nell'elenco.
3. `totalMinutes` somma la durata in minuti di tutte le porzioni.

**Note**
- Le porzioni sono le stesse che la timeline circolare usa per disegnare gli archi:
  elenco e disegno contano quindi le stesse ore.
- Un sonno 22:34 → 09:00 conta solo i minuti dalle 00:00 alle 09:00 nel giorno
  in cui finisce, e solo quelli dalle 22:34 a mezzanotte nel giorno in cui inizia.

### 4.6 — constructor()

```ts
constructor(private translate: TranslateService) {
  this.currentLang.set(translate.getCurrentLang() || 'en');
  // takeUntilDestroyed interrompe l'ascolto della lingua quando Angular rimuove la pagina.
  translate.onLangChange.pipe(takeUntilDestroyed())
    .subscribe(event => this.currentLang.set(event.lang));
}
```

**Scopo**
Imposta la lingua iniziale della pagina e la tiene aggiornata quando l'utente
cambia lingua.

**Quando viene chiamato**
Una sola volta, da Angular, quando la pagina viene creata.

**Come funziona**
1. `translate.getCurrentLang()` legge la lingua corrente dell'app; se non è ancora
   impostata, si usa l'inglese. Il valore va nel signal `currentLang`.
2. `translate.onLangChange` segnala ogni cambio di lingua, e a ogni segnale
   `currentLang` si aggiorna: data, giorni vicini e importi si riscrivono da soli.
3. `takeUntilDestroyed()` interrompe l'ascolto quando la pagina viene rimossa,
   così non resta attivo in memoria.

**Note**
- `takeUntilDestroyed()` funziona solo dentro il `constructor`, perché è lì che Angular
  sa a quale componente collegarlo.
- I testi tradotti con il pipe `translate` (titoli dei pannelli, messaggi) si aggiornano
  da soli; `currentLang` serve solo a ciò che scrive `dayjs` o `Intl.NumberFormat`.

### 4.7 — openActivityEditor() / closeActivityEditor()

```ts
openActivityEditor(): void {
  this.editorOpen.set(true);
}

closeActivityEditor(): void {
  this.editorOpen.set(false);
  // Accessibilità: riporta il focus sul pulsante che ha aperto la finestra, così chi usa uno screen reader riprende da lì.
  document.querySelector<HTMLElement>('.manage-activities')?.focus();
}
```

**Scopo**
Aprono e chiudono la finestra delle attività (`DayActivityEditor`) del giorno mostrato.

**Quando viene chiamato**
- `openActivityEditor`: dal template, con il pulsante sotto la data (classe `manage-activities`);
- `closeActivityEditor`: dal template, quando la finestra emette `closed`
  (pulsante ×, Esc o clic sullo sfondo).

**Come funziona**
1. `editorOpen` dice se la finestra è aperta: nel template
   `@if (editorOpen())` la crea o la rimuove.
2. La finestra riceve il giorno della pagina con `[date]="date()"`.
3. Alla chiusura, `editorOpen` torna a `false` e il focus torna sul pulsante
   con classe `manage-activities`.

**Note**
- Accessibilità: senza il punto 3, chiudendo la finestra il focus andrebbe perso e
  chi usa tastiera o screen reader ripartirebbe dall'inizio della pagina.
- Non serve aggiornare nulla dopo la chiusura: timeline ed elenchi leggono i dati
  tramite signal (4.4) e mostrano già le modifiche.

### 4.8 — activityTime(event)

```ts
activityTime(event: TimelineEvent): string {
  const portions = this.portionsOf(event);
  const start = portions[0].start;
  const end = portions[portions.length - 1].end;
  const endLabel = end.isSame(start, 'day') ? end.format('HH:mm') : '24:00';
  return `${start.format('HH:mm')} – ${endLabel}`;
}
```

**Scopo**
Restituisce la fascia oraria di un'attività nel giorno mostrato (es. "00:00 – 09:00"),
già limitata alle ore del giorno.

**Quando viene chiamato**
Dal template, accanto al titolo di ogni attività dell'elenco.

**Come funziona**
1. `portionsOf` (4.10) restituisce le porzioni dell'attività nel giorno, in ordine.
2. L'inizio è quello della prima porzione, la fine quella dell'ultima.
3. Se la fine cade nel giorno successivo, cioè esattamente a mezzanotte, si scrive "24:00".

**Note**
- Per un sonno 22:34 → 09:00 mostra "22:34 – 24:00" nel giorno in cui inizia e
  "00:00 – 09:00" nel giorno in cui finisce.
- `portions[0]` esiste sempre: l'elenco delle attività (4.5) è costruito proprio
  dalle porzioni, quindi ogni attività mostrata ne ha almeno una.
- I confini del giorno li decide solo `dayEventPortions`: elenco e timeline
  non possono dare orari diversi.

### 4.9 — activityMinutes(event)

```ts
activityMinutes(event: TimelineEvent): number {
  return this.portionsOf(event).reduce((total, portion) => total + portion.end.diff(portion.start, 'minute'), 0);
}
```

**Scopo**
Restituisce quanti minuti di un'attività cadono nel giorno mostrato.

**Quando viene chiamato**
Dal template, nella riga sotto il titolo di ogni attività, dentro la traduzione
`DayDetailComponent.Duration`.

**Come funziona**
Somma la durata in minuti di tutte le porzioni dell'attività (4.10).

**Note**
- Conta solo le ore del giorno mostrato: un sonno 22:34 → 09:00 vale i minuti
  fino a mezzanotte nel primo giorno e quelli dalla mezzanotte nel secondo.

### 4.10 — portionsOf(event)

```ts
private portionsOf(event: TimelineEvent) {
  return this.activityPortions().filter(portion => portion.event === event);
}
```

**Scopo**
Restituisce le porzioni di una sola attività nel giorno mostrato, già tagliate
ai confini del giorno da `dayEventPortions`.

**Quando viene chiamato**
Solo dall'interno del componente (`private`): da `activityTime` (4.8)
e da `activityMinutes` (4.9).

**Come funziona**
Filtra `activityPortions` (4.5) tenendo solo le porzioni che appartengono all'attività.

**Note**
- Le porzioni restano nell'ordine in cui le restituisce `dayEventPortions`,
  cioè dalla più presto alla più tardi: per questo `activityTime` può usare
  la prima e l'ultima.

### 4.11 — activityDescription(event)

```ts
activityDescription(event: TimelineEvent): string {
  const details: string[] = [];
  if (event.type === 'Sleep' && event.dream) details.push(event.dream);
  if (event.type === 'Study' && event.goal) details.push(event.goal);
  if (event.type === 'Reading') details.push(event.author);
  if (event.type === 'Sport' && event.workout) details.push(event.workout);
  if (event.type === 'CustomActivity' && event.category) details.push(event.category);
  if (event.note) details.push(event.note);
  return details.filter(Boolean).join(' · ');
}
```

**Scopo**
Restituisce i dettagli secondari di un'attività in una sola riga
(es. "incubo · nulla"): sogno, obiettivo, autore, allenamento o categoria, più la nota.

**Quando viene chiamato**
Dal template, nell'ultima riga di ogni attività dell'elenco. La riga compare
solo se il testo non è vuoto.

**Come funziona**
1. `details` raccoglie i dettagli presenti, in base al tipo di attività.
2. La nota, se c'è, si aggiunge per ultima, per tutti i tipi.
3. `filter(Boolean)` scarta eventuali testi vuoti, poi `join(' · ')` li unisce
   con un punto separatore.

**Note**
- I dettagli "principali" non sono qui, perché formano il titolo dell'attività:
  per esempio la materia per `Study` o il libro per `Reading`. Il titolo lo scrive
  `activityTitle`, cioè `eventTitle` di `models/event-presentation`.
- `Work` e `FreeTime` hanno solo la nota.

### 4.12 — extraDescription(event)

```ts
extraDescription(event: NonTimelineEvent): string {
  switch (event.type) {
    case 'Memo': return event.note;
    case 'Reminder': return [event.time, event.message, event.note].filter(Boolean).join(' · ');
    case 'Expense':
    case 'RecurringExpense':
      return `${event.category} · ${this.formatAmount(event.amountSpent)}`;
    case 'Income': return `${event.category} · ${this.formatAmount(event.amountReceived)}`;
  }
}
```

**Scopo**
Restituisce il testo da mostrare per un'informazione senza orario, in base al suo
tipo (es. "09:00 · Organizzare la giornata" per un promemoria, "Rimborso · 50" per un'entrata).

**Quando viene chiamato**
Dal template, sotto il titolo di ogni voce del pannello "Note e altre informazioni".

**Come funziona**
Lo `switch` sceglie il testo in base al tipo:
- `Memo`: la nota;
- `Reminder`: ora, messaggio e nota, solo quelli presenti, uniti da " · ";
- `Expense` e `RecurringExpense`: categoria e importo speso;
- `Income`: categoria e importo ricevuto.

**Note**
- Gli importi passano da `formatAmount` (4.13), che li scrive nel formato della lingua.
- Lo `switch` copre tutti i tipi di `NonTimelineEvent`: se in futuro se ne aggiunge
  uno nuovo, TypeScript segnala che manca il suo caso.

### 4.13 — formatAmount(amount)

```ts
private formatAmount(amount: number): string {
  return new Intl.NumberFormat(this.currentLang(), { maximumFractionDigits: 2 }).format(amount);
}
```

**Scopo**
Scrive un importo nel formato della lingua corrente (es. "1.234,5" in italiano,
"1,234.5" in inglese).

**Quando viene chiamato**
Solo dall'interno del componente (`private`): da `extraDescription` (4.12),
per spese ed entrate.

**Come funziona**
`Intl.NumberFormat` è lo strumento del browser per scrivere numeri secondo le regole
di una lingua: separatore delle migliaia, virgola o punto per i decimali.
`maximumFractionDigits` limita i decimali mostrati.

**Note**
- L'importo non ha ancora il simbolo della valuta (es. "€"): andrà aggiunto quando
  spese ed entrate saranno gestite, scegliendo dove salvare la valuta.
