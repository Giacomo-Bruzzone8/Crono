# Day Activity Editor

## English

### What it does
`DayActivityEditor` connects the selected calendar day to its timeline: it lets you
add and edit the timed activities of that day, which are then deleted from their
card. It opens from the day detail page: with "+ Add" in the activities panel to add,
with "Edit" of a card to edit.
An activity can continue past midnight: it is saved in the day it starts and is
shown, and can be edited, in both days.
The window can be used entirely with the keyboard and with a screen reader.

### Activity types
Every activity has a start, an end and an optional note. Fields marked * are required.
- **Sleep**: dream
- **Work**
- **Study**: subject*, goal
- **Reading**: book*, author*
- **Sport**: sport*, workout
- **Free time**: hobby
- **Custom activity**: activity*, category

### Data
Activities are saved in the browser by `StorageService` and are kept when the
app is reloaded. In the future they can also be saved in a database.

Code details: [DocumentationCode.md](DocumentationCode.md)

---

## Italiano

### Cosa fa
`DayActivityEditor` fa da tramite tra il giorno selezionato nel calendario e la sua
timeline: permette di aggiungere e modificare le attività con orario di quel giorno,
che si eliminano poi dalla loro card. Si apre dalla pagina del giorno: con il pulsante
"+ Aggiungi" del pannello delle attività per aggiungere, con "Modifica" di una card per modificare.
Un'attività può proseguire oltre la mezzanotte: si salva nel giorno in cui inizia ed è
visibile, e modificabile, in entrambi i giorni.
La finestra è utilizzabile interamente da tastiera e con screen reader.

### Tipi di attività
Ogni attività ha un inizio, una fine e una nota facoltativa. I campi con * sono obbligatori.
- **Sonno**: sogno
- **Lavoro**
- **Studio**: materia*, obiettivo
- **Lettura**: libro*, autore*
- **Sport**: sport*, allenamento
- **Tempo libero**: passatempo
- **Attività personalizzata**: attività*, categoria

### Dati
Le attività sono salvate nel browser da `StorageService` e restano anche
ricaricando l'app. In futuro potranno essere salvate anche in un database.

Dettagli del codice: [DocumentazioneDelCodice.md](DocumentazioneDelCodice.md)
