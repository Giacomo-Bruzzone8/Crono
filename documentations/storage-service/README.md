# Storage Service

## English

### What it does
`StorageService` keeps the user's days and their activities, and shares them
with the whole app: the calendar, the day detail page, the activity editor and
the home page all see the same data, and update as soon as it changes.
The days are saved in the browser, so they are kept when the page is reloaded
or the browser is closed. On the first visit the calendar starts empty.
If the saved data cannot be read, the app starts empty instead of stopping.

### What it keeps
- **Days**: one for each date with recorded content.
- **Timed activities**: the activities of each day, with start, end and the
  details of their type.
- **Other information**: notes, expenses, income and reminders of each day.
  The data model already has them, but they cannot be created yet.

### Data
The days are stored in the browser's `localStorage`, on the user's device:
nothing is sent to a server. Data saved in one browser is not visible in
another browser or on another device. Clearing the site data in the browser
deletes it.

Code details: [DocumentationCode.md](DocumentationCode.md)

---

## Italiano

### Cosa fa
`StorageService` conserva le giornate dell'utente con le loro attività e le
condivide con tutta l'app: calendario, pagina del giorno, editor delle
attività e home vedono gli stessi dati e si aggiornano appena cambiano.
Le giornate vengono salvate nel browser, quindi restano anche ricaricando la
pagina o chiudendo il browser. Alla prima visita il calendario parte vuoto.
Se i dati salvati non si possono leggere, l'app parte vuota invece di bloccarsi.

### Cosa conserva
- **Giornate**: una per ogni data con contenuti registrati.
- **Attività con orario**: le attività di ogni giornata, con inizio, fine e i
  dettagli del loro tipo.
- **Altre informazioni**: note, spese, entrate e promemoria di ogni giornata.
  Il modello dei dati le prevede già, ma non si possono ancora creare.

### Dati
Le giornate sono conservate nel `localStorage` del browser, sul dispositivo
dell'utente: nulla viene inviato a un server. I dati salvati in un browser
non sono visibili in un altro browser o su un altro dispositivo. Cancellando
i dati del sito dal browser, vengono eliminati.

Dettagli del codice: [DocumentazioneDelCodice.md](DocumentazioneDelCodice.md)
