# Day Extra Editor

## English

### What it does
`DayExtraEditor` is the form to add or edit an entry without a time of the
selected day: a note, an expense, an income or a reminder. It opens from the day detail
page: empty with the "Expenses, notes and other info" button next to the timed
activities one, or filled in with the "Edit" button of an entry card. The entries,
with their "Edit" and "Delete" buttons, are listed by the day detail page.
Saving an entry never changes the timed activities of the day.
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
`DayExtraEditor` è il form per aggiungere o modificare una voce senza orario
del giorno selezionato: nota, spesa, entrata o promemoria. Si apre dalla pagina del
giorno: vuoto con il pulsante "Spese, note e altre info" accanto a quello delle attività
temporali, oppure già compilato con il pulsante "Modifica" di una card. Le voci, con i
pulsanti "Modifica" ed "Elimina", sono elencate dalla pagina del giorno.
Salvare una voce non cambia mai le attività con orario del giorno.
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
