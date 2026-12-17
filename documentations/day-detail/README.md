# Day Detail

## English

### What it does
`DayDetail` is the page of a single day, opened by selecting a day in the
calendar (address `/day/YYYY-MM-DD`; `/day` opens today). It shows the date
and the weekday, marks today, and links to the previous and next day.
The "+ Add" button next to the title of each panel opens the window to add
timed activities or expenses, notes and other information; after saving, the
page updates straight away.
An activity that continues past midnight appears on both days: its card shows
the full time with the start or end day, while the timeline and the duration
count only the hours of the day shown.
"‹ Calendar" returns to the calendar on the month of the day shown.
The page can be used entirely with the keyboard and with a screen reader:
the day links are read with their full date, and closing a window brings
the focus back to the button that opened it.

### What it shows
- **Timeline**: the circular timeline of the day, split into day and night.
- **Activities**: each timed activity with its time range,
  type, duration and details, plus a summary of how many activities and
  minutes have been recorded. The "Edit" button of each card opens the
  window with that activity ready to be changed; the "Delete" button removes it
  after a confirmation shown in the card itself.
- **Expenses, notes and other info**: reminders, notes, expenses and incomes
  of the day, which have no time range, each with the icon of its type and,
  for expenses and incomes, the amount with its sign. The "Edit" button of each
  card opens the window with that entry ready to be changed; the "Delete" button
  removes it after a confirmation shown in the card itself.

### Data
The page reads the days from `StorageService`, which saves them in the browser:
they are kept when the app is reloaded. Data is added and changed through
the two windows (timed activities; expenses, notes and other info); activities
and entries are deleted directly from their card.
In the future they can also be saved in a database.

Code details: [DocumentationCode.md](DocumentationCode.md)

---

## Italiano

### Cosa fa
`DayDetail` è la pagina di un singolo giorno, che si apre selezionando un
giorno nel calendario (indirizzo `/day/YYYY-MM-DD`; `/day` apre oggi).
Mostra la data e il giorno della settimana, segnala se è oggi e collega
al giorno precedente e successivo.
Il pulsante "+ Aggiungi" accanto al titolo di ciascun pannello apre la finestra
per aggiungere attività con orario oppure spese, note e altre informazioni; dopo
il salvataggio la pagina si aggiorna subito.
Un'attività che prosegue oltre la mezzanotte compare in entrambi i giorni: la sua
card mostra l'orario intero con il giorno di inizio o di fine, mentre la timeline
e la durata contano solo le ore del giorno mostrato.
"‹ Calendario" riporta al calendario sul mese del giorno mostrato.
La pagina è utilizzabile interamente da tastiera e con screen reader:
i link ai giorni vengono letti con la data completa e, chiudendo una
finestra, il focus torna sul pulsante che l'ha aperta.

### Cosa mostra
- **Timeline**: la timeline circolare della giornata, divisa tra giorno e notte.
- **Attività**: ogni attività con orario, con la sua fascia oraria,
  il tipo, la durata e i dettagli, più un riepilogo di quante attività e
  quanti minuti sono stati registrati. Il pulsante "Modifica" di ogni card apre
  la finestra con quell'attività pronta da cambiare; il pulsante "Elimina" la cancella
  dopo una conferma mostrata nella card stessa.
- **Spese, note e altre info**: promemoria, note, spese ed entrate del giorno,
  che non hanno una fascia oraria, ognuna con l'icona del suo tipo e, per spese
  ed entrate, l'importo con il segno. Il pulsante "Modifica" di ogni card apre
  la finestra con quella voce pronta da cambiare; il pulsante "Elimina" la cancella
  dopo una conferma mostrata nella card stessa.

### Dati
La pagina legge le giornate da `StorageService`, che le salva nel browser:
restano anche ricaricando l'app. I dati si aggiungono e si modificano tramite
le due finestre (attività temporali; spese, note e altre info); attività e
voci si eliminano direttamente dalla loro card.
In futuro potranno essere salvate anche in un database.

Dettagli del codice: [DocumentazioneDelCodice.md](DocumentazioneDelCodice.md)
