# Navbar — documentazione del codice

## 1. Il componente in sintesi

È la barra di navigazione principale. `App` la inserisce una sola volta in `app.html`,
sopra il `<router-outlet>` dove si alternano le pagine: per questo resta sempre visibile.
Contiene tre parti:
- il **logo**, un link alla home con il nome dell'app tradotto;
- le **voci di navigazione** (Home, Calendario, Oggi, Profilo), link creati con
  `RouterLink` e segnati come attivi con `RouterLinkActive`;
- il **selettore della lingua**, che cambia la lingua di tutta l'interfaccia.

Il componente non decide quali pagine esistono: gli indirizzi e le pagine collegate sono
dichiarati in `app.routes.ts` (blocco 2.6). La navbar costruisce solo i link verso quegli
indirizzi. Il TypeScript è breve: l'indirizzo della pagina di oggi (2.1) e la gestione della
lingua (2.2, 2.3). Il resto del lavoro lo fanno il template (2.4, 2.5) e lo stile (2.7–2.9).

Lo stile è in pixel art: tutte le misure grafiche si basano sull'unità `--icon-pixel`,
cioè la dimensione di un pixel del disegno delle icone, così icone, logo, bandiere,
bordo e stelline restano nitidi su ogni schermo. Sotto la larghezza "telefono" le voci
diventano una barra fissa in fondo allo schermo.

## 2. Librerie e import

### Angular — `@angular/core`
| Import | A cosa serve qui |
|---|---|
| `Component` | Dichiara la classe come componente Angular (selettore `app-navbar`, template, stili). |
| `inject` | Ottiene il servizio delle traduzioni (`TranslateService`) senza passare dal costruttore. |
| `signal` | Contiene la lingua mostrata nel selettore (`currentLang`): quando cambia, il template si aggiorna da solo. |

### Navigazione — `@angular/router`
| Import | A cosa serve qui |
|---|---|
| `RouterLink` | Trasforma un normale `<a>` in un link interno dell'app (vedi sotto). |
| `RouterLinkActive` | Aggiunge una classe CSS al link quando la pagina mostrata è quella del link (vedi sotto). |

**`RouterLink`**
- Si usa come attributo su un `<a>`: `routerLink="/calendar"` (testo fisso) oppure
  `[routerLink]="todayLink"` (valore preso dal componente, anche come elenco di pezzi
  dell'indirizzo, per esempio `['/day', '2026-12-04']`, che diventa `/day/2026-12-04`).
- Calcola l'indirizzo vero e lo scrive nell'`href` del link. Per questo il link funziona
  come un link normale: si può aprire in una nuova scheda (clic centrale o Ctrl+clic),
  copiare, e lo screen reader lo annuncia come "link".
- Al clic normale **non ricarica la pagina**: ferma il comportamento del browser e chiede
  al router di Angular di mostrare la nuova pagina nel `<router-outlet>`. La navbar, che sta
  fuori dall'outlet, resta al suo posto.
- Un indirizzo che inizia con `/` parte dalla radice dell'app; senza `/` sarebbe relativo
  alla pagina corrente. Nella navbar sono tutti indirizzi dalla radice.

**`RouterLinkActive`**
- Si usa sullo stesso `<a>` di `RouterLink`: `routerLinkActive="active"` indica la classe
  CSS da aggiungere quando il link è "attivo", cioè quando corrisponde all'indirizzo mostrato.
- Ascolta il router: a ogni cambio di pagina confronta l'indirizzo del suo link con quello
  attuale e aggiunge o toglie la classe. Lo stile usa la classe per disegnare il tratteggio
  sotto la voce attiva.
- Il confronto si regola con `[routerLinkActiveOptions]`:
  - senza opzioni (o `exact: false`) il link è attivo anche se l'indirizzo attuale ha
    qualcosa in più, come pezzi successivi o parametri dopo il `?`. Per esempio la voce
    Calendario (`/calendar`) resta attiva su `/calendar?month=2026-12`;
  - con `{ exact: true }` l'indirizzo deve coincidere del tutto. Serve alla voce Home (`/`):
    ogni indirizzo dell'app inizia con `/`, e senza `exact` la Home sarebbe sempre attiva.
- `ariaCurrentWhenActive="page"` aggiunge al link attivo l'attributo `aria-current="page"`:
  lo screen reader annuncia la voce come "pagina corrente", così anche chi non vede il
  tratteggio sa dove si trova.

Entrambe le direttive vanno elencate negli `imports` del componente: in un componente
standalone il template può usare solo ciò che è importato lì.

### Traduzioni — `@ngx-translate/core`
| Import | A cosa serve qui |
|---|---|
| `TranslateModule` | Rende disponibile nel template il pipe `translate`, usato per i nomi delle voci, il nome dell'app e le etichette lette dallo screen reader. |
| `TranslateService` | Legge la lingua già attiva all'avvio e cambia la lingua dell'interfaccia (2.2, 2.3). |

### File del progetto
| Import | Da dove | A cosa serve qui |
|---|---|---|
| `formatDate` | `functions/date-utils` | Scrive la data di oggi nel formato degli indirizzi (`YYYY-MM-DD`) per la voce Oggi (2.1). |

### Collegamenti con il resto dell'app
| File | Che cosa c'entra con la navbar |
|---|---|
| `app.ts`, `app.html` | `App` importa `Navbar` e la mette sopra il `<router-outlet>`. `App` sceglie anche la lingua iniziale e aggiorna `<html lang>` a ogni cambio di lingua. |
| `app.routes.ts` | Dichiara gli indirizzi a cui portano le voci e le pagine che mostrano (2.6). |
| `app.scss` | Su telefono lascia in fondo alla pagina lo spazio occupato dalla barra delle voci. |
| `styles/_theme.scss`, `styles.scss` | Colori, larghezza "telefono" (`$phone-width`), altezza della barra in basso (`--bottom-nav-height`) e unità pixel `--icon-pixel` con la sua correzione per la scala al 125% (2.7). |
| `public/i18n/it.json`, `en.json` | Testi del gruppo `NavbarComponent`. |
| `public/img/logo/`, `public/img/navbar/` | Logo, icone delle voci, bandiere e piastrelle delle stelline, in pixel art. |

## 3. Blocchi di codice

### 2.1 — todayLink

```ts
readonly todayLink = ['/day', formatDate(new Date())];
```

**Scopo**
Indirizzo della pagina del giorno corrente, usato dalla voce Oggi.

**Quando viene chiamato**
Una sola volta, alla creazione del componente. Lo legge il template con
`[routerLink]="todayLink"` (2.4).

**Come funziona**
È un elenco di due pezzi: la parte fissa `/day` e la data di oggi scritta da `formatDate`.
`RouterLink` li unisce nell'indirizzo `/day/YYYY-MM-DD`.

**Note**
- In `app.routes.ts` esiste anche l'indirizzo breve `/day`, che porta a oggi (2.6).
  La voce però usa l'indirizzo completo: `RouterLinkActive` confronta l'indirizzo del link
  con quello mostrato, che dopo il reindirizzamento è sempre `/day/YYYY-MM-DD`. Con `/day`
  la voce Oggi non risulterebbe mai attiva.
- La data viene calcolata all'apertura dell'app: se l'app resta aperta oltre la mezzanotte,
  la voce porta ancora al giorno prima fino al ricaricamento.

### 2.2 — availableLangs, currentLang, flagMap

```ts
availableLangs = ['en', 'it'];
currentLang = signal(this.translate.getCurrentLang() || 'it');
flagMap: Record<string, string> = {
  en: '/img/navbar/flag-en.png',
  it: '/img/navbar/flag-it.png'
};
```

**Scopo**
Lo stato del selettore della lingua: le lingue proposte, quella mostrata e la bandiera
di ciascuna.

**Quando viene chiamato**
Alla creazione del componente. Il template li legge in 2.5: `availableLangs` per le opzioni,
`currentLang()` per l'opzione selezionata e per la bandiera, `flagMap` per il percorso
dell'immagine.

**Come funziona**
- `availableLangs`: i codici delle lingue proposte nel selettore.
- `currentLang`: un `signal` che parte dalla lingua già scelta da `App` all'avvio
  (`getCurrentLang()`); se non ce n'è ancora una, usa l'italiano. Quando cambia,
  il template aggiorna opzione selezionata e bandiera.
- `flagMap`: associa a ogni codice il percorso della sua bandiera in pixel art.

**Note**
- La lingua iniziale la decide `App` (`app.ts`), non la navbar: qui la si legge soltanto.
- Per aggiungere una lingua servono il suo file in `public/i18n/`, il codice in
  `availableLangs` (e in `App`) e la bandiera in `flagMap`.

### 2.3 — changeLanguage()

```ts
changeLanguage(event: Event) {
  const lang = (event.target as HTMLSelectElement).value;
  if (!this.availableLangs.includes(lang)) return;
  this.currentLang.set(lang);
  this.translate.use(lang);
}
```

**Scopo**
Cambia la lingua di tutta l'interfaccia quando l'utente sceglie un'altra opzione nel selettore.

**Quando viene chiamato**
Dal template, all'evento `change` del `<select>` (2.5).

**Come funziona**
1. Legge il codice della lingua scelta dal `<select>` che ha generato l'evento.
2. Se il codice non è tra quelli proposti si ferma (controllo di sicurezza).
3. Aggiorna `currentLang`, così cambia la bandiera.
4. `translate.use(lang)` carica i testi della nuova lingua: tutti i pipe `translate`
   dell'app si aggiornano.

**Note**
- Il cambio di lingua avvisa `App`, che aggiorna l'attributo `lang` della pagina: lo screen
  reader legge così con la pronuncia giusta.
- La scelta non viene salvata: al ricaricamento l'app riparte in italiano.

### 2.4 — Logo e voci di navigazione (template)

`navbar.html:2-11`
```html
<nav class="navbar" [attr.aria-label]="'NavbarComponent.Navigation' | translate">
  <a class="logo" routerLink="/"><img src="/img/logo/black-hole.png" alt="" />{{ 'NavbarComponent.AppName' | translate }}</a>

  <div class="right-section">
    <ul class="nav-links">
      <li><a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" ariaCurrentWhenActive="page"><img src="/img/navbar/home.png" alt="" /><span>{{ 'NavbarComponent.Home' | translate }}</span></a></li>
      <li><a routerLink="/calendar" routerLinkActive="active" ariaCurrentWhenActive="page"><img src="/img/navbar/calendar.png" alt="" /><span>{{ 'NavbarComponent.Calendar' | translate }}</span></a></li>
      <li><a [routerLink]="todayLink" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" ariaCurrentWhenActive="page"><img src="/img/navbar/today.png" alt="" /><span>{{ 'NavbarComponent.Today' | translate }}</span></a></li>
      <li><a routerLink="/profile" routerLinkActive="active" ariaCurrentWhenActive="page"><img src="/img/navbar/profile.png" alt="" /><span>{{ 'NavbarComponent.Profile' | translate }}</span></a></li>
    </ul>
```

**Scopo**
Disegna il logo e le voci di navigazione, ognuna con icona e nome, e segna la voce
della pagina mostrata.

**Quando viene chiamato**
È il template: Angular lo mostra quando `App` crea la navbar e lo aggiorna a ogni cambio
di pagina (voce attiva) e di lingua (testi).

**Come funziona**
- `<nav>` con `aria-label` tradotto: lo screen reader annuncia "Navigazione principale".
- Il **logo** è un link alla home (`routerLink="/"`). Il nome dell'app è testo del link,
  quindi l'immagine ha `alt=""` per non far leggere il nome due volte. Non ha
  `RouterLinkActive`: è un collegamento in più verso la home, non una voce.
- Ogni **voce** è un `<li>` con un `<a>` che usa le tre parti spiegate nella sezione 2:
  `RouterLink` per l'indirizzo, `RouterLinkActive` per la classe `active`,
  `ariaCurrentWhenActive` per l'annuncio della pagina corrente.
- Home e Oggi hanno `{ exact: true }`: Home perché `/` è l'inizio di ogni indirizzo,
  Oggi perché il suo indirizzo deve coincidere con quello del giorno corrente.
  Calendario e Profilo usano il confronto normale: Calendario resta attivo anche con
  il mese nell'indirizzo (`?month=…`).
- Le icone hanno `alt=""` perché sono decorative: il nome della voce è già nello `<span>`.
- Lo `<span>` racchiude il nome della voce: lo stile lo usa per disegnare il tratteggio
  della voce attiva solo sotto la parola.

**Note**
- Lo stile della voce attiva è in `navbar.scss:74-80`: un tratteggio a quadratini sotto lo
  `<span>`, spesso un `--icon-pixel`, uguale su desktop e telefono.
- L'ordine delle voci nell'HTML è anche l'ordine del tasto Tab e della barra in basso
  su telefono.

### 2.5 — Selettore della lingua (template)

`navbar.html:14-22`
```html
<div class="lang-switcher">
  <img [src]="flagMap[currentLang()]" alt="" class="lang-flag" />

  <select [attr.aria-label]="'NavbarComponent.Language' | translate" (change)="changeLanguage($event)">
    @for (lang of availableLangs; track lang) {
      <option [value]="lang" [selected]="lang === currentLang()">{{ lang.toUpperCase() }}</option>
    }
  </select>
</div>
```

**Scopo**
Mostra la bandiera della lingua attuale e il selettore per cambiarla.

**Quando viene chiamato**
È il template: si aggiorna quando cambia `currentLang` (2.2).

**Come funziona**
- La bandiera prende il percorso da `flagMap` con la lingua attuale; `alt=""` perché
  è decorativa.
- Il `<select>` ha un nome tradotto per lo screen reader (`aria-label`) e chiama
  `changeLanguage` (2.3) quando cambia.
- `@for` crea un'opzione per ogni lingua di `availableLangs`, con il codice in maiuscolo;
  `[selected]` seleziona quella attuale.

**Note**
- Il selettore è un vero `<select>`: funziona con tastiera, screen reader e con la
  finestra di scelta nativa dei telefoni.
- Lo stile (`navbar.scss:147-164`) toglie l'aspetto del sistema operativo
  (`appearance: none`) e lo disegna come pulsante 8-bit in rilievo: fondo viola, luce,
  ombra e contorno vengono dal mixin `pixel-button` di `_theme.scss` (lo stesso delle frecce
  del calendario e dei pulsanti del dettaglio del giorno); la freccina a gradini è fatta con tre
  `linear-gradient`. La lista che si apre resta quella del sistema operativo; su PC ne
  vengono colorate le opzioni.

### 2.6 — Le rotte collegate alle voci (`app.routes.ts`)

`app.routes.ts:7-46`
```ts
export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    component: Home,
  },

  { path: 'home', redirectTo: '', pathMatch: 'full' },

  // Calendar
  {
    path: 'calendar',
    loadComponent: () => import('./ui/calendar/calendar').then(m => m.CalendarComponent),
  },
  
  // Profile
  {
    path: 'profile',
    data: { title: 'NavbarComponent.Profile' },
    loadComponent: () => import('./pages/coming-soon-page').then(m => m.ComingSoonPage),
  },

  // Detail current Day
  { path: 'day', redirectTo: () => `day/${formatDate(new Date())}`, pathMatch: 'full' },

  // Detail specific Day
  {
    path: 'day/:date',
    canActivate: [
      route => parseDate(route.paramMap.get('date') ?? '') !== null
        || inject(Router).createUrlTree(['/calendar']),
    ],
    loadComponent: () => import('./ui/day-detail/day-detail').then(m => m.DayDetailComponent),
  },

  {
    path: '**',
    redirectTo: '',
  },
];
```

**Scopo**
È l'elenco delle pagine dell'app: per ogni indirizzo dice quale componente mostrare.
I link della navbar portano a questi indirizzi.

**Quando viene chiamato**
All'avvio l'elenco viene consegnato al router da `provideRouter(routes)` in `app.config.ts`. Poi il router
lo consulta a ogni navigazione: clic su una voce, link nelle pagine, indirizzo scritto a mano,
tasti avanti e indietro del browser.

**Come funziona**
Il router legge le rotte in ordine e usa la prima che corrisponde all'indirizzo.

| Rotta | Voce della navbar | Che cosa fa |
|---|---|---|
| `''` | Logo, Home | Mostra `Home`. `pathMatch: 'full'` la usa solo per l'indirizzo vuoto, non come inizio di ogni indirizzo. |
| `'home'` | — | Reindirizza `/home` a `/`. |
| `'calendar'` | Calendario | Mostra il calendario, caricato con `loadComponent`. |
| `'profile'` | Profilo | Mostra `ComingSoonPage`; `data.title` è la chiave di traduzione del titolo che quella pagina mostra. |
| `'day'` | — | Reindirizza `/day` al giorno corrente, calcolato al momento della navigazione. |
| `'day/:date'` | Oggi | Mostra la pagina del giorno. `:date` è un parametro: la parte dell'indirizzo dopo `/day/`. |
| `'**'` | — | Qualsiasi altro indirizzo riporta alla home. |

- `loadComponent` carica il codice della pagina solo la prima volta che serve
  (caricamento "pigro"): l'app parte più leggera. `Home` invece è importata direttamente,
  perché è la prima pagina che si vede.
- `canActivate` su `day/:date` è un controllo prima di aprire la pagina: se la data
  nell'indirizzo non è valida (`parseDate` restituisce `null`), invece della pagina
  il router porta al calendario.

**Note**
- La navbar non importa `app.routes.ts`: lo usa solo attraverso il router, scrivendo gli
  stessi indirizzi nei `routerLink`. Se un indirizzo cambia qui, va aggiornato anche il
  link della voce.
- La voce Oggi punta a `day/:date` con la data di oggi e non al reindirizzamento `day`:
  il motivo è spiegato in 2.1.
- `ComingSoonPage` legge `data.title` con `ActivatedRoute`: così una sola pagina "in arrivo"
  può servire più voci, ognuna con il suo titolo.

### 2.7 — Unità pixel globale e logo al 125%

`_theme.scss:14-15`, `styles.scss:7-10` e `navbar.scss:92-95`
```scss
  // Un pixel del disegno delle icone, unità di misura di tutta la pixel art dell'app.
  --icon-pixel: 2px;
```
```scss
// Con la scala al 125% il pixel del disegno sarebbe ingrandito ×2,5: questo valore dà ×2 esatto.
@media (resolution: 1.25dppx) {
  :root { --icon-pixel: 1.6px; }
}
```
```scss
@media (resolution: 1.25dppx) {
  .navbar .logo img { width: 63.2px; }
}
```

**Scopo**
Dà a tutta l'app una sola unità di misura per la pixel art: la dimensione, in px CSS,
di un pixel del disegno delle icone. La navbar la usa per tutto ciò che è disegnato a pixel,
che così resta nitido.

**Quando viene chiamato**
`--icon-pixel` è una variabile CSS definita su `:root` (il mixin `tokens` di `_theme.scss`,
incluso in `styles.scss`): ogni elemento della pagina la eredita, navbar compresa.
Le media query valgono solo sugli schermi con la scala di sistema al 125%.

**Come funziona**
- Icone, bandiere, tratteggio, bordo, stelline e pulsante della lingua sono misurati in
  multipli di `--icon-pixel` (per esempio la larghezza di un'icona è
  `calc(var(--icon-pixel) * 16)`): ogni pixel del disegno occupa lo stesso spazio.
- Il valore normale fa coincidere ogni pixel del disegno con un numero intero di pixel
  reali sugli schermi più comuni. Con la scala al 125% quel valore darebbe un ingrandimento
  non intero: la media query di `styles.scss` lo sostituisce con uno che torna intero.
- Il logo ha un suo ingrandimento, diverso da quello delle icone: per questo `navbar.scss`
  ha una sua media query che corregge la larghezza del logo.

**Note**
- Con un ingrandimento non intero alcuni pixel del disegno diventano più larghi di altri,
  e contorni e linee appaiono irregolari o sfocati.
- `image-rendering: pixelated` su `.navbar` ingrandisce immagini e sfondi senza sfumature;
  gli elementi interni lo ereditano.
- L'unità è globale perché anche gli altri componenti la useranno per il loro stile pixel.
- Altre scale di sistema poco diffuse possono dare un ingrandimento non intero: è un
  disagio minimo e non viene gestito.

### 2.8 — Barra da telefono

`navbar.scss:102-139`
```scss
@media (max-width: theme.$phone-width) {
  .navbar { padding: 12px 16px; }

  .navbar .right-section .nav-links {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 10;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 0;
    // Altezza della barra più la zona di sistema in fondo allo schermo (0 dove non c'è).
    height: calc(var(--bottom-nav-height) + env(safe-area-inset-bottom));
    padding-bottom: env(safe-area-inset-bottom);
    box-sizing: border-box;
    background: var(--navbar-sky);
    // Bordo a gradini sopra la barra: lilla, viola, quasi nero, verso l'alto.
    border-top: var(--icon-pixel) solid var(--accent);
    box-shadow: 0 calc(var(--icon-pixel) * -1) 0 var(--focus-color), 0 calc(var(--icon-pixel) * -2) 0 var(--navbar-shadow);
  }

  // Icona sopra e testo sotto: la voce riempie la sua colonna, così è facile da toccare.
  .nav-links a {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 4px;
    height: 100%;
    box-sizing: border-box;
    padding: 0;

    span { line-height: 1; }

    &:focus-visible { outline-offset: -4px; }
  }
}
```

**Scopo**
Su schermi stretti sposta le voci in una barra fissa in fondo allo schermo, lasciando in
alto logo e selettore della lingua.

**Quando viene chiamato**
Quando la finestra è larga al massimo `$phone-width` (variabile SCSS in `_theme.scss`):
su telefono, o su PC con una finestra molto stretta.

**Come funziona**
- Si usa lo **stesso HTML** della versione desktop: cambia solo il CSS. Non ci sono voci
  doppie e lo screen reader trova sempre un solo elenco.
- `position: fixed` con `left`, `right` e `bottom` incolla l'elenco al fondo dello schermo,
  largo quanto lo schermo; `z-index` lo tiene sopra il contenuto.
- `grid-template-columns: repeat(4, 1fr)` crea quattro colonne uguali.
- Ogni voce diventa una colonna (`flex-direction: column`): icona sopra, nome sotto.
  Riempie tutta la sua colonna (`height: 100%`), così è facile da toccare.
- Il contorno del focus viene disegnato dentro la voce (`outline-offset` negativo):
  fuori sarebbe tagliato dal bordo dello schermo.
- La barra ha lo stesso cielo e lo stesso bordo a gradini della barra alta (2.9), con i
  gradini rivolti verso l'alto.

**Note**
- `env(safe-area-inset-bottom)` è l'altezza della zona di sistema in fondo allo schermo
  dei telefoni senza tasto Home. Oggi vale 0; servirà quando l'app sarà installabile e
  userà tutto lo schermo (insieme a `viewport-fit=cover` in `index.html`).
- `app.scss` lascia in fondo alla pagina lo spazio della barra, con lo stesso calcolo,
  così l'ultima parte del contenuto non resta nascosta.
- `.right-section`, rimasta senza le voci, contiene solo la lingua e resta a destra del logo.
- L'ordine del tasto Tab segue l'HTML: logo, voci in basso, lingua in alto.

### 2.9 — Cielo di stelline e bordo a gradini

`navbar.scss:5-10` e `navbar.scss:18-22`
```scss
  --navbar-sky:
    url('/img/navbar/stars-37.png') 0 0 / calc(var(--icon-pixel) * 37) calc(var(--icon-pixel) * 48),
    url('/img/navbar/stars-53.png') 0 0 / calc(var(--icon-pixel) * 53) calc(var(--icon-pixel) * 48),
    url('/img/navbar/stars-71.png') 0 0 / calc(var(--icon-pixel) * 71) calc(var(--icon-pixel) * 48),
    var(--navbar-background);
```
```scss
  background: var(--navbar-sky);
  image-rendering: pixelated;
  border-bottom: var(--icon-pixel) solid var(--accent);
  box-shadow: 0 var(--icon-pixel) 0 var(--focus-color), 0 calc(var(--icon-pixel) * 2) 0 var(--navbar-shadow);
```

**Scopo**
Sostituisce la fascia di colore liscio con un cielo di stelline in pixel art e un bordo
a gradini, nello stile dei vecchi videogiochi.

**Quando viene chiamato**
Sempre: è lo sfondo della barra alta. La barra in basso su telefono usa la stessa
variabile `--navbar-sky` (2.8).

**Come funziona**
- `--navbar-sky` contiene tutto lo sfondo: tre strati di stelline e, sotto, il viola
  della navbar. Le due barre scrivono solo `background: var(--navbar-sky)`.
- Ogni strato è una piastrella trasparente con poche stelline, ripetuta su tutta la barra
  e misurata in `--icon-pixel`, come le icone.
- Le tre piastrelle hanno larghezze diverse, scelte tra i numeri primi: ognuna si ripete
  per conto suo, e la combinazione dei tre strati torna identica solo dopo una distanza
  enorme. A chi guarda il cielo sembra casuale, senza uno schema ripetuto.
- Il bordo a gradini è fatto di tre righe alte un `--icon-pixel`: la prima è il
  `border-bottom`, le altre due sono ombre senza sfumatura (`box-shadow` con `0` di
  sfocatura), spostate verso il basso una sotto l'altra.

**Note**
- Le piastrelle sono PNG disegnati con Aseprite; i sorgenti stanno fuori dal repository.
  Le stelline sono scure e poche, così non disturbano la lettura di nomi e icone.
- Lo sfondo è solo decorativo: non cambia cosa legge lo screen reader.
- `image-rendering: pixelated` passa per eredità a tutti gli elementi interni: per questo
  anche bandiere e icone devono essere in pixel art.
