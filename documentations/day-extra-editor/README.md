# Day Extra Editor

## English

### What it does
`DayExtraEditor` lets you add, edit and delete the entries without a time of the
selected day: notes, expenses, incomes and reminders. It opens from the day detail
page, with the "Expenses, notes and other info" button next to the timed activities one.
The entries are listed as cards with the icon of their type; expenses and incomes
show the amount with its sign. Saving or deleting an entry never changes the
timed activities of the day.
The window can be used entirely with the keyboard and with a screen reader.

### Entry types
Fields marked * are required.
- **Note**: note*
- **Expense**: amount* (greater than zero), category*
- **Income**: amount* (greater than zero), category*
- **Reminder**: message*, time, note

### Data
Entries are saved in the browser by `StorageService` and are kept when the
app is reloaded. In the future they can also be saved in a database.

Code details: [DocumentationCode.md](DocumentationCode.md)

---

## Italiano

### Cosa fa
`DayExtraEditor` permette di aggiungere, modificare ed eliminare le voci senza orario
del giorno selezionato: note, spese, entrate e promemoria. Si apre dalla pagina del
giorno, con il pulsante "Spese, note e altre info" accanto a quello delle attività temporali.
Le voci sono elencate come card con l'icona del loro tipo; spese ed entrate mostrano
l'importo con il segno. Salvare o eliminare una voce non cambia mai le attività con
orario del giorno.
La finestra è utilizzabile interamente da tastiera e con screen reader.

### Tipi di voce
I campi con * sono obbligatori.
- **Nota**: nota*
- **Spesa**: importo* (maggiore di zero), categoria*
- **Entrata**: importo* (maggiore di zero), categoria*
- **Promemoria**: messaggio*, ora, nota

### Dati
Le voci sono salvate nel browser da `StorageService` e restano anche
ricaricando l'app. In futuro potranno essere salvate anche in un database.

Dettagli del codice: [DocumentazioneDelCodice.md](DocumentazioneDelCodice.md)
