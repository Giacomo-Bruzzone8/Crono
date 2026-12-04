# Navbar

## English

### What it does
`Navbar` is the main navigation of the app. It is placed once in the app
shell (`app.html`), above every page, so it stays visible while the pages
change below it.
On the left there is the logo, a black hole in pixel art with the app name
below it: it leads to the home page. The navigation entries lead to Home,
Calendar, Today and Profile; the entry of the page being shown is marked
with a pixel dotted line under its name and announced as the current page
to screen reader users. On the right there is the language selector, with
the flag of the language in use.
On phones the bar splits in two: the logo and the language selector stay
at the top, while the entries become a bar fixed at the bottom of the
screen, with the icon above the name, easy to reach with a thumb.
The whole bar is drawn in an 8-bit style: a starry sky as background, a
stepped border, pixel-art icons and flags, and a raised pixel button for
the language. Every drawing is enlarged by a whole number of screen pixels,
so it stays sharp on every display.

### What it shows
- **Logo**: the black hole with the translated app name; it links to the home page.
- **Entries**: Home, Calendar, Today (the page of the current day) and Profile
  (not ready yet), each with its icon.
- **Language selector**: the flag of the current language and a selector to
  switch between Italian and English; the whole interface changes language at once.

### Data
The navbar does not read or change saved data. The addresses of the pages
are declared in `app.routes.ts`; the texts come from the translation files
(`public/i18n/it.json`, `en.json`); the images are in `public/img/logo/` and
`public/img/navbar/`. The chosen language is not remembered when the app is
reloaded: the app always starts in Italian.

Code details: [DocumentationCode.md](DocumentationCode.md)

---

## Italiano

### Cosa fa
`Navbar` è la navigazione principale dell'app. Sta una sola volta
nell'involucro dell'app (`app.html`), sopra tutte le pagine, così resta
visibile mentre sotto cambiano le pagine.
A sinistra c'è il logo, un buco nero in pixel art con sotto il nome
dell'app: porta alla home. Le voci di navigazione portano a Home,
Calendario, Oggi e Profilo; la voce della pagina mostrata è segnata da un
tratteggio pixel sotto il nome e viene annunciata come pagina corrente a
chi usa lo screen reader. A destra c'è il selettore della lingua, con la
bandiera della lingua in uso.
Su telefono la barra si divide in due: logo e selettore della lingua
restano in alto, mentre le voci diventano una barra fissa in fondo allo
schermo, con l'icona sopra il nome, comoda da raggiungere con il pollice.
Tutta la barra è disegnata in stile 8-bit: un cielo di stelline come
sfondo, un bordo a gradini, icone e bandiere in pixel art e un pulsante
pixel in rilievo per la lingua. Ogni disegno è ingrandito di un numero
intero di pixel dello schermo, così resta nitido su ogni display.

### Cosa mostra
- **Logo**: il buco nero con il nome dell'app tradotto; porta alla home.
- **Voci**: Home, Calendario, Oggi (la pagina del giorno corrente) e Profilo
  (non ancora pronto), ognuna con la sua icona.
- **Selettore della lingua**: la bandiera della lingua attuale e un selettore
  per passare tra italiano e inglese; tutta l'interfaccia cambia lingua subito.

### Dati
La navbar non legge né modifica i dati salvati. Gli indirizzi delle pagine
sono dichiarati in `app.routes.ts`; i testi arrivano dai file di traduzione
(`public/i18n/it.json`, `en.json`); le immagini sono in `public/img/logo/` e
`public/img/navbar/`. La lingua scelta non viene ricordata al ricaricamento
dell'app: l'app parte sempre in italiano.

Dettagli del codice: [DocumentazioneDelCodice.md](DocumentazioneDelCodice.md)
