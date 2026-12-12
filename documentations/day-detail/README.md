# Day Detail

## English

### What it does
`DayDetail` is the page of a single day, opened by selecting a day in the
calendar (address `/day/YYYY-MM-DD`; `/day` opens today). It shows the date
and the weekday, marks today, and links to the previous and next day.
The buttons under the date open the windows to manage the timed activities
and the expenses, notes and other information of the day; after saving, the
page updates straight away.
An activity that continues past midnight appears on both days, each time
limited to the hours of the day shown.
"‹ Calendar" returns to the calendar on the month of the day shown.
The page can be used entirely with the keyboard and with a screen reader:
the day links are read with their full date, and closing a window brings
the focus back to the button that opened it.

### What it shows
- **Timeline**: the circular timeline of the day, split into day and night.
- **Activities**: each timed activity with its time range on the day,
  type, duration and details, plus a summary of how many activities and
  minutes have been recorded.
- **Notes and other information**: reminders, notes, expenses and incomes
  of the day, which have no time range.

### Data
The page only reads the days kept in memory by `StorageService`, which are
lost when the app is reloaded; the activities are changed only through the
activity window. Notes and other information cannot be edited yet.
Everything will be saved in a database in the future.

Code details: [DocumentationCode.md](DocumentationCode.md)

---

## Italiano

### Cosa fa
`DayDetail` è la pagina di un singolo giorno, che si apre selezionando un
giorno nel calendario (indirizzo `/day/YYYY-MM-DD`; `/day` apre oggi).
Mostra la data e il giorno della settimana, segnala se è oggi e collega
al giorno precedente e successivo.
I pulsanti sotto la data aprono le finestre per gestire le attività con
orario e le spese, note e altre informazioni del giorno; dopo il
salvataggio la pagina si aggiorna subito.
Un'attività che prosegue oltre la mezzanotte compare in entrambi i giorni,
ogni volta limitata alle ore del giorno mostrato.
"‹ Calendario" riporta al calendario sul mese del giorno mostrato.
La pagina è utilizzabile interamente da tastiera e con screen reader:
i link ai giorni vengono letti con la data completa e, chiudendo una
finestra, il focus torna sul pulsante che l'ha aperta.

### Cosa mostra
- **Timeline**: la timeline circolare della giornata, divisa tra giorno e notte.
- **Attività**: ogni attività con orario, con la sua fascia oraria nel giorno,
  il tipo, la durata e i dettagli, più un riepilogo di quante attività e
  quanti minuti sono stati registrati.
- **Note e altre informazioni**: promemoria, note, spese ed entrate del giorno,
  che non hanno una fascia oraria.

### Dati
La pagina legge soltanto le giornate conservate in memoria da `StorageService`,
che si perdono al ricaricamento dell'app; le attività si modificano solo
tramite la finestra delle attività. Note e altre informazioni non sono
ancora modificabili.
In futuro tutto verrà salvato in un database.

Dettagli del codice: [DocumentazioneDelCodice.md](DocumentazioneDelCodice.md)
