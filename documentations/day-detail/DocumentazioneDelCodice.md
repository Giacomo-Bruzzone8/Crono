# DayDetail — documentazione del codice

## 1. Il componente in sintesi

È la pagina di un singolo giorno, aperta dalla rotta `/day/YYYY-MM-DD`
(`/day` porta a oggi). Mostra la data, il giorno della settimana e se è oggi,
con i link al giorno precedente e successivo e il link per tornare al calendario
sul mese del giorno mostrato.
Contiene tre pannelli: la timeline circolare (componente `CircularTimeline`),
l'elenco delle attività con orario e l'elenco delle informazioni senza orario.
Le attività che proseguono oltre la mezzanotte compaiono in entrambi i giorni:
la card mostra l'orario intero con il giorno di inizio o di fine, mentre la timeline
circolare, la durata e il riepilogo contano solo le ore del giorno mostrato.
I pulsanti "+ Aggiungi", accanto al titolo dei due pannelli, aprono la finestra delle
attività (`DayActivityEditor`) e quella di spese, note e altre informazioni
(`DayExtraEditor`); il pulsante "Modifica" di
un'attività o di una voce apre la rispettiva finestra già compilata, mentre "Elimina"
la cancella dalla pagina stessa, dopo una conferma. La pagina si aggiorna da sola dopo ogni salvataggio o eliminazione,
perché legge le giornate da `StorageService` tramite signal.
È pensata per essere usabile da tastiera e con screen reader.

## 2. Librerie e import

### Angular — `@angular/core`
| Import | A cosa serve qui |
|---|---|
| `Component` | Dichiara la classe come componente Angular (selettore, template, stili). |
| `signal`, `computed` | Stato reattivo della pagina e valori derivati dalla data (es. `dateKey`, `timeline`, `activityPortions`). |
| `inject` | Ottiene i servizi necessari (`ActivatedRoute`, `StorageService`, `Injector`). |
| `afterNextRender`, `Injector` | Spostano il focus dopo che Angular ha ridisegnato una card (blocco 4.11). |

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
| `EVENT_COLORS`, `eventTitle`, `extraAmount`, `extraDetails` | `functions/event-presentation` | Colore di ogni tipo di attività e titolo da mostrare nell'elenco (`eventColors`, `activityTitle`); importo con segno e dettagli delle informazioni senza orario (`extraAmount`, `extraDetails`), usati dal template. |
| `dayEventPortions`, `EventPortion` | `functions/timeline-portions` | Taglia le attività ai confini del giorno mostrato, in porzioni; `EventPortion` è il tipo di una porzione. |
| `formatDate`, `parseDate` | `functions/date-utils` | Trasformano una data nel testo `YYYY-MM-DD` e viceversa, controllando che sia valida. |
| `eventsOnDay` | `functions/day-events` | Restituisce le attività del giorno, incluse quelle iniziate il giorno prima. |
| `StorageService` | `services/storage.service` | Fornisce le giornate salvate. |
| `CircularTimeline` | `ui/circular-timeline` | Componente che disegna la timeline circolare della giornata. |
| `DayActivityEditor` | `ui/day-activity-editor` | Finestra per aggiungere, modificare ed eliminare le attività del giorno. |
| `DayExtraEditor` | `ui/day-extra-editor` | Finestra per aggiungere o modificare spese, note e altre informazioni del giorno. |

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
- Le freccine sono `<span class="pixel-arrow" aria-hidden="true">` vuoti, disegnati dallo stile:
  lo screen reader non li legge.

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
nel template; `extra` dal pannello "Spese, note e altre info".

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

### 4.5 — activityPortions / totalMinutes

```ts
activityPortions = computed(() => dayEventPortions(this.timeline(), this.date()));
totalMinutes = computed(() => this.activityPortions()
  .reduce((total, portion) => total + this.activityMinutes(portion), 0));
```

**Scopo**
Preparano l'elenco del pannello "Attività della giornata" e il suo riepilogo:
le attività che cadono nel giorno mostrato e quanti minuti occupano in tutto.

**Quando viene chiamato**
Sono `computed`: Angular li ricalcola quando cambiano le attività (`timeline`, 4.4)
o la data (4.1). Li legge il template: l'elenco scorre `activityPortions`, il riepilogo
ne usa il numero e `totalMinutes`.

**Come funziona**
1. `dayEventPortions` taglia ogni attività ai confini del giorno: per ogni attività
   che tocca il giorno restituisce una porzione, cioè la sua parte compresa tra
   mezzanotte e mezzanotte, in ordine di inizio. Le attività che non toccano il giorno
   non producono porzioni.
2. `totalMinutes` somma la durata di tutte le porzioni, calcolata da `activityMinutes` (4.9).

**Note**
- Ogni porzione contiene l'attività (`event`) e il suo inizio e fine nel giorno
  (`start`, `end`): nel template `@let activity = portion.event` dà il nome `activity`
  all'attività di ogni riga.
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

### 4.7 — apertura e chiusura delle finestre

```ts
openActivityEditor(item: TimelineEvent | null = null): void {
  this.activityToEdit.set(item);
  this.activityEditorOpen.set(true);
}

closeActivityEditor(): void {
  const item = this.activityToEdit();
  this.activityEditorOpen.set(false);
  this.activityToEdit.set(null);
  // Accessibilità: riporta il focus sul pulsante che ha aperto la finestra, così chi usa uno screen reader riprende da lì.
  document.querySelector<HTMLElement>(item ? `#edit-activity-${item.id}` : '.manage-activities')?.focus();
}

openExtraEditor(item: NonTimelineEvent | null = null): void {
  this.extraToEdit.set(item);
  this.extraEditorOpen.set(true);
}

closeExtraEditor(): void {
  const item = this.extraToEdit();
  this.extraEditorOpen.set(false);
  this.extraToEdit.set(null);
  document.querySelector<HTMLElement>(item ? `#edit-extra-${item.id}` : '.manage-extra')?.focus();
}
```

**Scopo**
Aprono e chiudono le due finestre del giorno mostrato: quella delle attività
(`DayActivityEditor`) e quella di spese, note e altre informazioni (`DayExtraEditor`).

**Quando viene chiamato**
- `openActivityEditor` e `openExtraEditor`: dal template, con i pulsanti "+ Aggiungi" accanto
  al titolo dei due pannelli (classi `manage-activities` e `manage-extra`);
- `openActivityEditor(activity)` e `openExtraEditor(item)`: dal template, con il pulsante
  "Modifica" di una card del pannello delle attività o di "Spese, note e altre info";
- `closeActivityEditor` e `closeExtraEditor`: dal template, quando la finestra emette `closed`
  (pulsante ×, Esc, clic sullo sfondo, "Annulla" durante una modifica, oppure dopo
  aver salvato una modifica).

**Come funziona**
1. `activityEditorOpen` ed `extraEditorOpen` dicono se ciascuna finestra è aperta: nel template
   `@if (activityEditorOpen())` e `@if (extraEditorOpen())` la creano o la rimuovono.
2. Ogni finestra riceve il giorno della pagina con `[date]="date()"`.
3. `openActivityEditor` e `openExtraEditor` hanno un parametro facoltativo: senza argomenti
   `item` vale `null` e la finestra si apre vuota, in modalità "Aggiungi"; con un'attività
   o una voce, `activityToEdit` o `extraToEdit` la ricorda e la finestra la riceve con
   `[item]="activityToEdit()"` o `[item]="extraToEdit()"`, aprendosi in modalità "Modifica".
4. Alla chiusura, i signal della finestra tornano a `false` e a `null` e il focus torna sul
   pulsante che ha aperto la finestra: `manage-activities` o `manage-extra` ("+ Aggiungi"), oppure
   il "Modifica" della card, ritrovato con il suo `id` (`edit-activity-` o `edit-extra-`
   seguito dall'`id` dell'attività o della voce).

**Note**
- Accessibilità: senza il punto 4, chiudendo la finestra il focus andrebbe perso e
  chi usa tastiera o screen reader ripartirebbe dall'inizio della pagina.
- I due pulsanti "+ Aggiungi" hanno lo stesso testo: nel template `aria-describedby` li collega
  al titolo del loro pannello (`activities-title`, `extra-title`), così lo screen reader legge
  per esempio "Aggiungi, Attività della giornata".
- `closeActivityEditor` e `closeExtraEditor` leggono `activityToEdit` ed `extraToEdit` prima
  di riportarli a `null`: serve per sapere quale pulsante deve ricevere il focus.
- Dopo un salvataggio la card resta la stessa nella pagina, perché gli elenchi usano
  `track portion.event.id` (attività) e `track item.id` (voci): il suo "Modifica" esiste
  ancora e può ricevere il focus. Se una modifica cambia l'ora d'inizio, la card si sposta
  nell'elenco insieme alla sua attività, e il focus con lei.
- Non serve aggiornare nulla dopo la chiusura: timeline ed elenchi leggono i dati
  tramite signal (4.4) e mostrano già le modifiche.

### 4.8 — timeLabel(value)

```ts
timeLabel(value: string): { key: string; time: string }
{
  const time = value.slice(11, 16);
  const day = value.slice(0, 10);
  if (day === this.dateKey()) return { key: 'DayDetailComponent.Time', time };
  return { key: day < this.dateKey() ? 'DayDetailComponent.PreviousDayTime' : 'DayDetailComponent.NextDayTime', time };
}
```

**Scopo**
Prepara un orario di un'attività da mostrare nella sua card: restituisce l'ora
(es. `09:30`) e la chiave di traduzione da usare, che indica se l'orario cade
nel giorno mostrato, in quello precedente o in quello successivo.

**Quando viene chiamato**
Dal template, nell'intestazione di ogni card dell'elenco delle attività:
```html
@let start = timeLabel(activity.start);
@let end = timeLabel(activity.end);
<span>{{ start.key | translate: start }} – {{ end.key | translate: end }}</span>
```
`@let` crea una variabile locale nel template, così il metodo viene chiamato
una sola volta per orario. `translate: start` passa l'oggetto come parametri
della traduzione: `time` riempie il segnaposto `{{time}}`, `key` viene ignorata.

**Come funziona**
1. `value` ha il formato `YYYY-MM-DDTHH:mm`, ad esempio `2026-11-09T09:30`.
2. `time = value.slice(11, 16)` prende l'ora (`09:30`).
3. `day = value.slice(0, 10)` prende la parte della data (`2026-11-09`)
   e la confronta con `dateKey()` (4.1), il giorno mostrato.
4. Se è lo stesso giorno, restituisce la chiave `DayDetailComponent.Time`
   (testo: solo l'ora, es. `09:30`).
5. Se è un giorno precedente restituisce `DayDetailComponent.PreviousDayTime`
   (es. `22:34 [ Giorno precedente ]`), altrimenti `DayDetailComponent.NextDayTime`
   (es. `07:00 [ Giorno successivo ]`). Le date nel formato `YYYY-MM-DD` si
   confrontano come testi: l'ordine alfabetico coincide con quello del calendario.

**Note**
- L'orario è quello intero dell'attività, non quello della porzione: per un sonno
  22:34 → 09:00 la card mostra "22:34 – 09:00 [ Giorno successivo ]" nel giorno in cui
  inizia e "22:34 [ Giorno precedente ] – 09:00" nel giorno in cui finisce (vedi 4.4).
  La durata e il riepilogo, invece, contano solo le ore del giorno mostrato (4.5, 4.9).
- La mezzanotte appare come `00:00 [ Giorno successivo ]`, coerente con come si
  inserisce nella finestra (fine `00:00`).
- L'orario sta nell'intestazione della card, che descrive "Modifica" ed "Elimina"
  (`aria-describedby`): lo screen reader annuncia anche il giorno in cui l'attività continua.
- Il testo sta solo nei file di traduzione: il metodo sceglie la chiave, il pipe
  `translate` scrive il testo e lo aggiorna da solo al cambio di lingua.
- La chiave `Time` contiene solo `{{time}}`: serve perché il template tratti
  i tre casi allo stesso modo, senza un `@if`.
- Le traduzioni restano generiche ("giorno precedente", non "ieri"): il riferimento
  è il giorno mostrato, che non è necessariamente oggi.

### 4.9 — activityMinutes(portion)

```ts
activityMinutes(portion: EventPortion): number {
  return portion.end.diff(portion.start, 'minute');
}
```

**Scopo**
Restituisce quanti minuti di un'attività cadono nel giorno mostrato.

**Quando viene chiamato**
- dal template, nella riga sotto il titolo di ogni attività, dentro la traduzione
  `DayDetailComponent.Duration`;
- da `totalMinutes` (4.5), per il riepilogo.

**Come funziona**
Calcola i minuti tra inizio e fine della porzione.

**Note**
- Conta solo le ore del giorno mostrato: un sonno 22:34 → 09:00 vale i minuti
  fino a mezzanotte nel primo giorno e quelli dalla mezzanotte nel secondo.

### 4.10 — activityDescription(event)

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
  `activityTitle`, cioè `eventTitle` di `functions/event-presentation`.
- `Work` e `FreeTime` hanno solo la nota.

### 4.11 — eliminazione dalle card

```ts
requestDelete(item: TimelineEvent | NonTimelineEvent): void {
  this.itemToDelete.set(item);
  afterNextRender(() => document.querySelector<HTMLElement>('.cancel-delete')?.focus(), { injector: this.injector });
}

cancelDelete(item: TimelineEvent | NonTimelineEvent): void {
  this.itemToDelete.set(null);
  afterNextRender(() => document.querySelector<HTMLElement>(`#delete-${item.id}`)?.focus(), { injector: this.injector });
}

confirmExtraDelete(item: NonTimelineEvent): void {
  const current = this.storage.getDay(this.dateKey());
  if (current) {
    this.storage.saveDay({ ...current, extra: current.extra.filter(extra => extra.id !== item.id) });
  }
  this.itemToDelete.set(null);
  afterNextRender(() => document.querySelector<HTMLElement>('#extra-title')?.focus(), { injector: this.injector });
}

confirmActivityDelete(event: TimelineEvent): void {
  // L'attività è salvata nel suo giorno d'inizio, che può essere il giorno prima di quello mostrato.
  const current = this.storage.getDay(event.start.slice(0, 10));
  if (current) {
    this.storage.saveDay({ ...current, timeline: current.timeline.filter(activity => activity.id !== event.id) });
  }
  this.itemToDelete.set(null);
  afterNextRender(() => document.querySelector<HTMLElement>('#activities-title')?.focus(), { injector: this.injector });
}
```

**Scopo**
Eliminano un'attività o una voce senza orario direttamente dalla sua card, chiedendo prima
conferma, così un clic sbagliato non cancella nulla.

**Quando viene chiamato**
Dal template, con i pulsanti delle card dei pannelli delle attività e di "Spese, note e altre info":
- `requestDelete`: pulsante "Elimina" di un'attività o di una voce;
- `cancelDelete`: pulsante "Annulla" della domanda di conferma;
- `confirmExtraDelete`: pulsante "Conferma" nella card di una voce;
- `confirmActivityDelete`: pulsante "Conferma" nella card di un'attività.

**Come funziona**
1. `itemToDelete` ricorda quale card mostra la domanda ("Eliminare questa attività?" o
   "Eliminare questa voce?"): il template la confronta con ogni attività e ogni voce
   (`itemToDelete()?.id === activity.id` e `=== item.id`) e, per quella card, mostra la domanda
   con "Conferma" e "Annulla" al posto di "Modifica" ed "Elimina".
   Essendo un solo signal per i due elenchi, una sola card per volta, in tutta la pagina, è in conferma.
2. `requestDelete` imposta l'attività o la voce e porta il focus su "Annulla", la scelta sicura.
3. `cancelDelete` riporta `itemToDelete` a `null` e il focus sul pulsante "Elimina"
   della card, ritrovato con il suo `id` (`delete-` seguito dall'`id` dell'attività o della voce;
   gli `id` sono creati con `crypto.randomUUID()`, quindi non si ripetono tra i due elenchi).
4. `confirmExtraDelete` legge la giornata mostrata, la risalva senza quella voce
   e porta il focus sul titolo del pannello (`#extra-title`), perché la card non esiste più.
5. `confirmActivityDelete` fa lo stesso per un'attività, ma legge e risalva la giornata del suo
   giorno d'inizio (`event.start.slice(0, 10)`), che per un'attività oltre la mezzanotte è il giorno
   prima di quello mostrato; il focus va sul titolo del pannello attività (`#activities-title`).

**Note**
- `afterNextRender` aspetta che Angular abbia ridisegnato la card prima di spostare il focus:
  prima di allora il pulsante da raggiungere non esiste ancora. Fuori dal `constructor`
  ha bisogno dell'`Injector`, che la classe ottiene con `inject(Injector)`.
- I titoli dei due pannelli (`#extra-title`, `#activities-title`) hanno `tabindex="-1"`:
  possono ricevere il focus dal codice, ma non dal tasto Tab, quindi la navigazione normale non cambia.
- `saveDay` sostituisce la giornata intera (blocco 6.6 di `StorageService`): `...current`
  ricopia anche la parte che non cambia (la `timeline` quando si elimina una voce, gli `extra`
  quando si elimina un'attività), così non si perde nulla. Lo sorvegliano i test
  "deletes an extra entry from its card and keeps the timed activities" e
  "deletes an activity from its card and keeps the extra entries".
- Un'attività oltre la mezzanotte è salvata una volta sola, nel suo giorno d'inizio: eliminata da
  uno dei due giorni, sparisce da entrambi. Lo sorveglia il test
  "deletes an activity past midnight from the card of the following day".
- Accessibilità: "Elimina" è descritto dall'intestazione della card (`aria-describedby`: il titolo
  per le voci, titolo e orario per le attività), quindi lo screen reader dice di quale elemento si
  tratta; "Annulla" è descritto dalla domanda di conferma.
- Non serve aggiornare gli elenchi a mano: `timeline` ed `extra` (4.4) leggono i dati tramite signal.
