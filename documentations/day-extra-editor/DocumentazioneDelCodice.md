# DayExtraEditor — documentazione del codice

## 1. Il componente in sintesi

Finestra modale che la pagina del giorno (`DayDetail`) apre con il pulsante
"Spese, note e altre info", accanto a quello delle attività temporali.
Contiene solo il form per aggiungere o modificare una voce senza orario di quel giorno:
nota, spesa, entrata o promemoria.
Ogni tipo ha i suoi campi; prima di salvare controlla quelli obbligatori del tipo scelto
e, per spese ed entrate, che l'importo sia maggiore di zero.
Si apre vuota dal pulsante in alto, oppure già compilata dal pulsante "Modifica"
di una card: le voci registrate, con "Modifica" ed "Elimina", sono mostrate dalla
pagina del giorno.
Salvando una voce cambia solo l'elenco delle voci senza orario:
le attività con orario della giornata restano invariate.
I dati vengono letti e salvati tramite `StorageService`.
Ha lo stesso aspetto e lo stesso comportamento di `DayActivityEditor` ed è pensata
per essere usabile anche da tastiera e con screen reader.

## 2. Librerie e import

### Angular — `@angular/core`
| Import | A cosa serve qui |
|---|---|
| `Component` | Dichiara la classe come componente Angular (selettore, template, stili). |
| `input`, `output` | Ricevono dalla pagina che apre la finestra il giorno (`date`) e l'eventuale voce da modificare (`item`), e le segnalano la chiusura (`closed`). |
| `signal`, `computed` | Stato reattivo della finestra e valori derivati dalla data (`dateKey`). |
| `inject` | Ottiene il servizio necessario (`StorageService`). |
| `ViewChild`, `ElementRef` | Raggiungono il pulsante di chiusura nel template per dargli il focus. |
| `HostListener` | Chiude la finestra quando si preme Esc. |

### Angular — `@angular/core/rxjs-interop`
| Import | A cosa serve qui |
|---|---|
| `takeUntilDestroyed` | Interrompe gli ascolti del form quando la finestra viene chiusa, evitando sprechi di memoria. |

### Angular — `@angular/forms`
| Import | A cosa serve qui |
|---|---|
| `FormGroup`, `FormControl` | Costruiscono il form tipizzato con tutti i campi delle voci. |
| `Validators` | Regole di validazione (campi obbligatori, testo non vuoto, importo maggiore di zero). |
| `ReactiveFormsModule` | Collega il form del TypeScript ai campi dell'HTML (`formGroup`, `formControlName`). |

### Traduzioni — `@ngx-translate/core`
| Import | A cosa serve qui |
|---|---|
| `TranslateModule` | Rende disponibile nel template il pipe `translate` per i testi in italiano e inglese. |

### File del progetto
| Import | Da dove | A cosa serve qui |
|---|---|---|
| `formatDate` | `functions/date-utils` | Trasforma una `Date` nel testo `YYYY-MM-DD` usato come chiave del giorno. |
| `NonTimelineEvent` | `models/calendar-event.model` | Tipo delle voci senza orario. |
| `StorageService` | `services/storage.service` | Legge e salva le giornate con le loro voci. |

## 3. Blocchi di codice

### 7.1 — constructor()

```ts
constructor()
{
  this.form.controls.type.valueChanges.pipe(takeUntilDestroyed()).subscribe(type => {
    this.selectedType.set(type);
    this.updateRequiredFields(type);
  });
  this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
    this.invalidFields.set(false);
    this.savedMessage.set(null);
  });
  this.updateRequiredFields(this.form.controls.type.value);
}
```

**Scopo**
Prepara i comportamenti automatici della finestra appena viene creata:
reagisce al cambio del tipo di voce, nasconde i messaggi quando l'utente
modifica un campo e applica subito le regole del tipo iniziale.

**Quando viene chiamato**
Una sola volta, da Angular, quando la pagina del giorno apre la finestra.

**Come funziona**
1. **Cambio del tipo di voce**
   `form.controls.type.valueChanges` emette un valore ogni volta che cambia
   la tendina del tipo. A ogni cambio:
   - `selectedType` viene aggiornato, e il template mostra i campi di quel tipo;
   - `updateRequiredFields(type)` (7.9) rende obbligatori i campi previsti da `REQUIRED_BY_TYPE`.
2. **Modifica di un qualsiasi campo**
   `form.valueChanges` emette a ogni modifica del form: `invalidFields` torna a `false`
   e `savedMessage` a `null`, così l'errore e l'avviso di salvataggio spariscono
   appena l'utente scrive.
3. **Regole del tipo iniziale**
   L'ultima riga applica subito le regole del tipo con cui parte il form:
   senza di essa i campi obbligatori del primo tipo non lo sarebbero
   finché l'utente non cambia tipo.

**Note**
- `takeUntilDestroyed()` interrompe automaticamente gli ascolti 1 e 2
  quando la finestra viene chiusa, così non restano attivi in memoria.
- A differenza del costruttore di `DayActivityEditor` (5.1) non c'è un `effect` sul giorno:
  il form non dipende dalla data (non ci sono orari da preimpostare),
  quindi le regole iniziali si applicano direttamente al punto 3.

### 7.2 — trapFocus(event)

```ts
trapFocus(event: Event): void
{
  const window = event.currentTarget as HTMLElement;
  const focusable = window.querySelectorAll<HTMLElement>('button, input, select, textarea');
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const shift = (event as KeyboardEvent).shiftKey;
  if (!shift && document.activeElement === last) { first.focus(); event.preventDefault(); }
  if (shift && document.activeElement === first) { last.focus(); event.preventDefault(); }
}
```

**Scopo**
Tiene il focus dentro la finestra mentre è aperta: Tab sull'ultimo elemento
torna al primo, Shift+Tab sul primo va all'ultimo. Così chi usa uno screen reader
o solo la tastiera non esce dalla finestra senza accorgersene.

**Quando viene chiamato**
Dal template, sulla `<section role="dialog">`: `(keydown.tab)` e `(keydown.shift.tab)`.

**Come funziona**
1. Raccoglie gli elementi raggiungibili con Tab dentro la finestra
   (`button, input, select, textarea`), nell'ordine della pagina.
2. Se si va avanti dall'ultimo, il focus passa al primo; se si va indietro
   dal primo, passa all'ultimo.
3. `event.preventDefault()` blocca lo spostamento normale del Tab,
   che porterebbe il focus sulla pagina sottostante.

**Note**
- Identico a `DayActivityEditor` (5.2), dove ogni riga è spiegata nel dettaglio.

### 7.3 — ngOnInit() + @ViewChild closeButton + ngAfterViewInit()

```ts
ngOnInit(): void
{
  const item = this.item();
  if (item) this.edit(item);
}

@ViewChild('closeButton') private closeButton?: ElementRef<HTMLButtonElement>;
ngAfterViewInit(): void
{
  this.closeButton?.nativeElement.focus();
}
```

**Scopo**
Prepara la finestra appena si apre: se la pagina le ha passato una voce da modificare,
la carica nel form; poi porta il focus sul pulsante di chiusura (la X),
così chi usa la tastiera o uno screen reader si trova subito dentro la finestra.

**Quando viene chiamato**
Da Angular, una sola volta ciascuno: `ngOnInit` appena gli input sono disponibili,
`ngAfterViewInit` appena il template della finestra è stato disegnato.

**Come funziona**
1. `ngOnInit` legge l'input `item`: se c'è una voce, `edit` (7.8) la carica nel form
   e la finestra parte in modalità "Modifica voce"; se è `null`, parte vuota, in modalità "Aggiungi voce".
2. `@ViewChild('closeButton')` trova nel template il pulsante segnato con `#closeButton`.
3. In `ngAfterViewInit` il pulsante esiste ormai nella pagina e riceve il focus.

**Note**
- La voce si carica in `ngOnInit` e non nel `constructor`, perché nel `constructor`
  gli input non sono ancora disponibili.
- La parte del focus è identica a `DayActivityEditor` (5.3), dove è spiegato perché
  non si può dare nel `constructor`.

### 7.4 — close()

```ts
@HostListener('document:keydown.escape')
close(): void
{
  this.closed.emit();
}
```

**Scopo**
Chiede alla pagina del giorno di chiudere la finestra:
la finestra non si chiude da sola, avvisa la pagina, che la rimuove.

**Quando viene chiamato**
- clic sul pulsante di chiusura (la X);
- clic sullo sfondo semitrasparente (`.editor-overlay`);
- tasto Esc, grazie a `@HostListener('document:keydown.escape')`;
- clic su "Annulla", che in modalità "Modifica voce" sostituisce "Pulisci modulo";
- da `save` (7.6), dopo aver salvato una modifica.

**Come funziona**
1. `this.closed.emit()` invia l'evento di output `closed` alla pagina del giorno.
2. La pagina lo riceve con `(closed)="closeExtraEditor()"` (blocco 4.7 di `DayDetail`):
   imposta `extraEditorOpen` a `false`, così la finestra viene rimossa,
   e riporta il focus sul pulsante "Spese, note e altre info".

**Note**
- Un clic dentro la finestra non la chiude, perché la `<section>` blocca il clic
  con `$event.stopPropagation()` prima che arrivi allo sfondo.
- Identico a `DayActivityEditor` (5.4).

### 7.5 — resetForm()

```ts
resetForm(): void
{
  this.editingExtra.set(null);
  this.invalidFields.set(false);
  this.form.reset({ type: this.form.controls.type.value });
}
```

**Scopo**
Svuota il form ed esce dalla modifica, lasciando scelto il tipo attuale.

**Quando viene chiamato**
- dal template, con il pulsante "Pulisci modulo";
- da `save` (7.6), dopo ogni salvataggio riuscito;
- da `edit` (7.8), prima di caricare una voce.

**Come funziona**
1. `editingExtra` torna a `null`: il form torna in modalità "Aggiungi voce".
2. `invalidFields` torna a `false`, nascondendo l'eventuale errore.
3. `form.reset({ type: … })` svuota tutti i campi, ma rimette nel tipo
   il valore che aveva: chi inserisce più spese di fila non deve sceglierlo ogni volta.

**Note**
- Diverso da `DayActivityEditor` (5.8), che torna sempre al tipo predefinito
  e imposta come inizio l'ora attuale: qui non ci sono orari.

### 7.6 — save()

```ts
save(): void
{
  if (this.form.invalid) {
    this.form.markAllAsTouched();
    this.invalidFields.set(true);
    return;
  }

  const day = this.dateKey();
  const current = this.storage.getDay(day);
  const editing = this.editingExtra();
  const extra = this.toExtra();
  const list = editing
    ? (current?.extra ?? []).map(item => item.id === editing.id ? extra : item)
    : [...(current?.extra ?? []), extra];

  this.storage.saveDay({
    id: current?.id ?? `day-${day}`,
    date: day,
    timeline: current?.timeline ?? [],
    extra: list,
  });
  if (editing) {
    this.close();
    return;
  }
  this.resetForm();
  this.savedMessage.set('DayExtraEditor.Added');
  setTimeout(() => this.savedMessage.set(null), 2500);
}
```

**Scopo**
Aggiunge una nuova voce al giorno, o sostituisce quella in modifica,
lasciando invariate le attività con orario.

**Quando viene chiamato**
Dal template, all'invio del form (`(ngSubmit)="save()"`), cioè con il pulsante "Salva"
o premendo Invio in un campo.

**Come funziona**
1. **Controllo dei campi**
   Se il form non è valido (campi obbligatori vuoti o importo non maggiore di zero),
   `markAllAsTouched()` segna i campi come visitati, `invalidFields` mostra
   l'errore e il salvataggio si ferma.
2. **Nuova lista di voci**
   `getDay` legge la giornata attuale (o `null`, se non esiste ancora) e `toExtra` (7.7)
   costruisce la voce dal form. Poi:
   - in modifica, `map` crea una lista uguale alla precedente in cui la voce
     con lo stesso `id` viene sostituita dalla nuova;
   - altrimenti la nuova voce si aggiunge in fondo alla lista.
3. **Salvataggio della giornata**
   `saveDay` riceve la giornata intera: stesso `id` (o uno nuovo, `day-YYYY-MM-DD`),
   stessa data, la `timeline` di prima così com'è e la nuova lista di voci.
4. **Conclusione**
   - dopo una modifica, `close` (7.4) chiede alla pagina di chiudere la finestra:
     la modifica nasce da una card e lì riporta;
   - dopo un'aggiunta, il form si svuota (`resetForm`, 7.5) e `savedMessage` mostra
     "Voce aggiunta", che sparisce da solo dopo qualche secondo: la finestra resta aperta
     per inserire altre voci.

**Note**
- `saveDay` sostituisce la giornata intera (blocco 6.6 di `StorageService`):
  per questo la `timeline` va ricopiata, altrimenti le attività con orario andrebbero perse.
  Il test "adds an entry without touching the timed activities" sorveglia proprio questo punto.
- Le voci si riconoscono dall'`id`, non dall'oggetto: `saveDay` salva una copia della
  giornata, quindi dopo un salvataggio gli oggetti cambiano, mentre l'`id` resta lo stesso.
- Rispetto a `DayActivityEditor` (5.9) non ci sono controlli su orari e sovrapposizioni,
  e le voci restano nell'ordine di inserimento.

### 7.7 — toExtra()

```ts
private toExtra(): NonTimelineEvent
{
  const value = this.form.getRawValue();
  const id = this.editingExtra()?.id ?? crypto.randomUUID();
  const note = value.note.trim();
  switch (value.type) {
    case 'Memo': return { id, type: 'Memo', note };
    case 'Expense':
    case 'Income': return { id, type: value.type, amount: value.amount ?? 0, category: value.category.trim() };
    case 'Reminder': return { id, type: 'Reminder', message: value.message.trim(),
      ...(value.time ? { time: value.time } : {}), ...(note ? { note } : {}) };
  }
}
```

**Scopo**
Trasforma i valori del form nella voce del tipo scelto, pronta da salvare.

**Quando viene chiamato**
Solo dall'interno del componente (`private`): da `save` (7.6).

**Come funziona**
1. `getRawValue()` legge tutti i valori del form.
2. L'`id` è quello della voce in modifica oppure, per una voce nuova,
   un codice unico creato con `crypto.randomUUID()`.
3. Lo `switch` costruisce l'oggetto con i soli campi del tipo scelto, tolti gli spazi
   all'inizio e alla fine (`trim`).
4. Per il promemoria, ora e nota si aggiungono solo se compilate: `...(condizione ? { campo } : {})`
   inserisce il campo oppure niente.

**Note**
- `value.amount ?? 0` serve solo a TypeScript, che vede l'importo come possibile `null`:
  il validatore di 7.9 garantisce già che sia presente e maggiore di zero.
- I campi degli altri tipi rimasti nel form non finiscono nella voce salvata.
- Stesso schema di `DayActivityEditor` (5.15).

### 7.8 — edit(item)

```ts
edit(item: NonTimelineEvent): void
{
  this.resetForm();
  this.editingExtra.set(item);
  this.form.patchValue(item);
}
```

**Scopo**
Carica nel form la voce da modificare.

**Quando viene chiamato**
Da `ngOnInit` (7.3), quando la pagina del giorno apre la finestra dal pulsante "Modifica"
di una card e le passa la voce con l'input `item`.

**Come funziona**
1. `resetForm()` (7.5) svuota il form, così non restano valori di un'altra voce.
2. `editingExtra` ricorda la voce: il titolo del form diventa "Modifica voce"
   e `save` (7.6) la sostituirà invece di aggiungerne una nuova.
3. `form.patchValue(item)` copia nei campi i valori della voce.

**Note**
- `patchValue` copia solo le proprietà che hanno un campo con lo stesso nome
  (`type`, `note`, `amount`, `category`, `message`, `time`) e ignora le altre, come `id`.
  Per questo non serve lo `switch` di `DayActivityEditor` (5.7): i nomi del modello
  e del form coincidono.
- Copiando `type`, scatta l'ascolto di 7.1: il template mostra i campi giusti
  e le regole di validazione si aggiornano.

### 7.9 — updateRequiredFields(type)

```ts
private updateRequiredFields(type: NonTimelineEvent['type']): void
{
  const required = REQUIRED_BY_TYPE[type];

  for (const field of REQUIRED_FIELDS)
  {
    const control = this.form.controls[field];
    const rules = field === 'amount'
      ? [Validators.required, Validators.min(0.01)]
      : [Validators.required, Validators.pattern(/\S/)];
    control.setValidators(required.includes(field) ? rules : []);
    control.updateValueAndValidity({ emitEvent: false });
  }
}
```

Usa le costanti in cima al file:

```ts
type RequiredField = 'note' | 'amount' | 'category' | 'message';

const REQUIRED_BY_TYPE: Record<NonTimelineEvent['type'], readonly RequiredField[]> = {
  Memo: ['note'],
  Expense: ['amount', 'category'],
  Income: ['amount', 'category'],
  Reminder: ['message'],
};

const REQUIRED_FIELDS = Object.values(REQUIRED_BY_TYPE).flat();
```

**Scopo**
Applica le regole di validazione del tipo scelto: rende obbligatori i suoi campi
e lascia liberi tutti gli altri.

**Quando viene chiamato**
Solo dall'interno del componente (`private`): dal `constructor` (7.1), all'apertura
della finestra e a ogni cambio del tipo di voce.

**Come funziona**
1. `REQUIRED_BY_TYPE[type]` restituisce i campi obbligatori del tipo
   (es. per `Expense`: importo e categoria).
2. Il ciclo passa tutti i campi che almeno un tipo rende obbligatori (`REQUIRED_FIELDS`).
3. Le regole dipendono dal campo:
   - `amount`: presente (`required`) e maggiore di zero (`min(0.01)`);
   - i testi: presenti e con almeno un carattere che non sia uno spazio (`pattern(/\S/)`).
4. `setValidators` applica le regole se il campo è obbligatorio per il tipo,
   altrimenti le toglie (`[]`).
5. `updateValueAndValidity` ricalcola subito la validità del campo;
   `emitEvent: false` evita di far scattare gli ascolti del form (7.1).

**Note**
- Convenzione del progetto: le regole stanno solo qui e in `REQUIRED_BY_TYPE`.
  Nell'HTML i campi obbligatori hanno solo `aria-required="true"`, che deve corrispondere
  a queste regole; il campo importo non ha l'attributo `min`, che Angular trasformerebbe
  in un validatore nascosto nell'HTML.
- La nota è obbligatoria per `Memo` e facoltativa per `Reminder`: è lo stesso campo,
  e il template la annuncia come obbligatoria solo per `Memo`.
- Il test "does not save an expense without a positive amount" sorveglia la regola dell'importo.
- Stesso schema di `DayActivityEditor` (5.13), con in più la regola dell'importo.
