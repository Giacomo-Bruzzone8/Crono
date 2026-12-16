# Crono — a pixel-art personal diary built with Angular

**Live demo:** https://crono.jakibruzzi.workers.dev/

> 🇮🇹 La versione italiana è più in basso: [Italiano](#crono--diario-personale-in-pixel-art-con-angular)

## Goal
Crono turns a calendar into a personal diary: every day collects what you did,
with timed activities shown on a 24-hour pixel-art dial. The project has two aims:
- build a small, real product with a clean and modern Angular architecture
  (standalone components, signals, typed reactive forms);
- keep the code simple, documented block by block and usable by everyone,
  screen reader users included.

## What it does today
- **Calendar** — monthly grid; each day opens its detail page. Keyboard
  navigation with the arrow keys.
- **Day detail** — the day's activities and its expenses, notes and other info,
  a circular 24-hour timeline and links to the previous and next day.
- **Activity editor** — add and edit timed activities, including
  activities that continue past midnight (they are deleted from their card).
- **Expenses, notes and other info** — add and edit the entries without a time:
  notes, reminders, expenses and incomes (they are deleted from their card).
- **Two languages** — Italian and English, switchable at any time.
- **8-bit style** — pixel fonts, pixel-art icons, frames and a starry navbar;
  on phones the navigation becomes a bottom bar.

Data is saved in the browser for now: a database with authentication is planned.

## Tech stack
| Area | Technology |
|---|---|
| Framework | Angular 21 — standalone components, signals, `computed`, `input()`/`output()`, `inject()` |
| Forms | Typed reactive forms; validation rules only in TypeScript |
| Routing | Angular Router with lazy-loaded pages (`loadComponent`) |
| Translations | ngx-translate (`public/i18n/it.json`, `en.json`) |
| Dates | dayjs |
| Styles | SCSS with a shared theme (`src/styles/_theme.scss`): tokens, mixins, pixel unit |
| Fonts | VT323 and Silkscreen (via `@fontsource`) |
| Tests | Vitest |
| Hosting | Cloudflare Workers (static assets, `wrangler.jsonc`) |

## Project structure
```
src/app/
  ui/              components: calendar, navbar, circular-timeline, day-detail, day-activity-editor,
                   day-extra-editor
  functions/       pure helpers (dates, day events, timeline portions, presentation)
  models/          data types
  services/        StorageService (saves the days in the browser's localStorage)
  app.routes.ts    pages and addresses
src/styles/_theme.scss   colors, pixel unit, shared mixins (surface, panel, pixel-button)
src/styles/_editor.scss  shared look of the editor windows (mixin window)
public/img/        pixel-art images (logo, icons, flags, frames, stars, timeline dial)
documentations/    one folder per component
```

## How the code and the documentation fit together
Every component has a folder in `documentations/` with three files:
- `README.md` — short overview (English first, then Italian);
- `DocumentazioneDelCodice.md` (Italian) and `DocumentationCode.md` (English) —
  the same content: one block for each method or element, with the code copied
  and four sections: **Purpose**, **When it is called**, **How it works**, **Notes**.

Each block has an ID `N.x`, where **N** is the component number:

| N | Component |
|---|---|
| 1 | calendar |
| 2 | navbar |
| 3 | circular-timeline |
| 4 | day-detail |
| 5 | day-activity-editor |
| 6 | storage-service |
| 7 | day-extra-editor |

In the source code the element documented by block `N.x` is marked by a comment
with the same ID (`// 2.1` in TypeScript and SCSS, `<!-- 2.4 -->` in HTML): from the
code you jump to the documentation, and back. Explanations describe the *why* and the
*how*; values that may change (numbers, texts) are read in the copied code.

## Pixel art
Drawings are made with Aseprite; only the exported PNGs live in `public/img/`,
at their native size. They are shown with a whole-number enlargement and
`image-rendering: pixelated`, so every pixel stays sharp. All pixel-art sizes use one
unit, `--icon-pixel`, with a fix for the 125% system scale.

## Accessibility
The app is meant to be usable by everyone: landmarks and names for screen readers,
`aria-current` on the active page, full keyboard navigation in the calendar, text
contrast checked against WCAG, decorative images hidden from screen readers.

## Run locally
Requirements: Node.js 20.19 or later (22.12+ or 24 also work) and npm.
```bash
git clone git@github.com:Giacomo-Bruzzone8/Crono.git
cd Crono
npm install
npm start          # development server on http://localhost:4200
npm run build      # production build in dist/calendarioNG/browser
npm test           # unit tests with Vitest
```

## Deploy
The app is published on Cloudflare Workers as static assets. `wrangler.jsonc` points
to the build folder and enables single-page fallback, so every address of the app
can be reloaded. Cloudflare runs `npm run build` and then `npx wrangler deploy`.

## Roadmap
- 8-bit restyling of the remaining components;
- database with authentication, user roles and dashboards;
- new features (expenses, notes, recurring activities), all in the 8-bit style.

## Contact
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Giacomo%20Bruzzone-blue?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/giacomo-bruzzone-fullstackdeveloper/)

---

# Crono — diario personale in pixel art con Angular

**Demo online:** https://crono.jakibruzzi.workers.dev/

## Obiettivo
Crono trasforma un calendario in un diario personale: ogni giorno raccoglie ciò che
hai fatto, con le attività a orario mostrate su un quadrante da 24 ore in pixel art.
Il progetto ha due scopi:
- costruire un piccolo prodotto reale con un'architettura Angular pulita e moderna
  (componenti standalone, signal, reactive form tipizzati);
- mantenere il codice semplice, documentato blocco per blocco e utilizzabile da tutti,
  anche da chi usa uno screen reader.

## Cosa fa oggi
- **Calendario** — griglia mensile; ogni giorno apre la sua pagina di dettaglio.
  Navigazione da tastiera con le frecce.
- **Dettaglio del giorno** — le attività del giorno e le sue spese, note e altre info,
  una timeline circolare da 24 ore e i link al giorno precedente e successivo.
- **Gestione attività** — aggiungere e modificare attività a orario,
  anche quelle che proseguono oltre la mezzanotte (si eliminano dalla loro card).
- **Spese, note e altre info** — aggiungere e modificare le voci senza orario:
  note, promemoria, spese ed entrate (si eliminano dalla loro card).
- **Due lingue** — italiano e inglese, cambiabili in qualsiasi momento.
- **Stile 8-bit** — font pixel, icone, cornici e una navbar stellata in pixel art;
  su telefono la navigazione diventa una barra in basso.

Per ora i dati sono salvati nel browser: è previsto un database con autenticazione.

## Tecnologie
| Ambito | Tecnologia |
|---|---|
| Framework | Angular 21 — componenti standalone, signal, `computed`, `input()`/`output()`, `inject()` |
| Form | Reactive form tipizzati; regole di validazione solo nel TypeScript |
| Rotte | Angular Router con pagine caricate al bisogno (`loadComponent`) |
| Traduzioni | ngx-translate (`public/i18n/it.json`, `en.json`) |
| Date | dayjs |
| Stili | SCSS con un tema condiviso (`src/styles/_theme.scss`): token, mixin, unità pixel |
| Font | VT323 e Silkscreen (tramite `@fontsource`) |
| Test | Vitest |
| Pubblicazione | Cloudflare Workers (file statici, `wrangler.jsonc`) |

## Struttura del progetto
```
src/app/
  ui/              componenti: calendar, navbar, circular-timeline, day-detail, day-activity-editor,
                   day-extra-editor
  functions/       funzioni pure (date, attività del giorno, porzioni della timeline, presentazione)
  models/          tipi dei dati
  services/        StorageService (salva le giornate nel localStorage del browser)
  app.routes.ts    pagine e indirizzi
src/styles/_theme.scss   colori, unità pixel, mixin condivisi (surface, panel, pixel-button)
src/styles/_editor.scss  aspetto comune delle finestre di modifica (mixin window)
public/img/        immagini in pixel art (logo, icone, bandiere, cornici, stelline, quadrante)
documentations/    una cartella per componente
```

## Come si collegano codice e documentazione
Ogni componente ha una cartella in `documentations/` con tre file:
- `README.md` — panoramica breve (prima inglese, poi italiano);
- `DocumentazioneDelCodice.md` (italiano) e `DocumentationCode.md` (inglese) — stesso
  contenuto: un blocco per ogni metodo o elemento, con il codice copiato e quattro
  sezioni: **Scopo**, **Quando viene chiamato**, **Come funziona**, **Note**.

Ogni blocco ha un ID `N.x`, dove **N** è il numero del componente:

| N | Componente |
|---|---|
| 1 | calendar |
| 2 | navbar |
| 3 | circular-timeline |
| 4 | day-detail |
| 5 | day-activity-editor |
| 6 | storage-service |
| 7 | day-extra-editor |

Nel codice, l'elemento documentato dal blocco `N.x` è segnato da un commento con lo stesso
ID (`// 2.1` in TypeScript e SCSS, `<!-- 2.4 -->` in HTML): dal codice si arriva alla
documentazione, e viceversa. Le spiegazioni descrivono il *perché* e il *come*; i valori
che possono cambiare (numeri, testi) si leggono nel codice copiato.

## Pixel art
I disegni si fanno con Aseprite; in `public/img/` ci sono solo i PNG esportati, a
dimensione nativa. Vengono mostrati con un ingrandimento intero e
`image-rendering: pixelated`, così ogni pixel resta nitido. Tutte le misure della pixel art
usano un'unica unità, `--icon-pixel`, con una correzione per la scala di sistema al 125%.

## Accessibilità
L'app vuole essere usabile da tutti: punti di riferimento e nomi per gli screen reader,
`aria-current` sulla pagina attiva, navigazione completa da tastiera nel calendario,
contrasto dei testi verificato secondo le WCAG, immagini decorative nascoste agli
screen reader.

## Avvio in locale
Requisiti: Node.js 20.19 o successivo (vanno bene anche 22.12+ o 24) e npm.
```bash
git clone git@github.com:Giacomo-Bruzzone8/Crono.git
cd Crono
npm install
npm start          # server di sviluppo su http://localhost:4200
npm run build      # build di produzione in dist/calendarioNG/browser
npm test           # test unitari con Vitest
```

## Pubblicazione
L'app è pubblicata su Cloudflare Workers come file statici. `wrangler.jsonc` indica la
cartella del build e attiva il ritorno all'app per ogni indirizzo, così ogni pagina si può
ricaricare. Cloudflare esegue `npm run build` e poi `npx wrangler deploy`.

## Prossimi passi
- restyling 8-bit dei componenti rimanenti;
- database con autenticazione, ruoli utente e dashboard;
- nuove funzioni (spese, note, attività periodiche), tutte nello stile 8-bit.

## Contatti
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Giacomo%20Bruzzone-blue?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/giacomo-bruzzone-fullstackdeveloper/)