# Navbar — code documentation

## 1. The component in short

It is the main navigation bar. `App` places it once in `app.html`, above the
`<router-outlet>` where the pages take turns: this is why it is always visible.
It has three parts:
- the **logo**, a link to the home page with the translated app name;
- the **navigation entries** (Home, Calendar, Today, Profile), links created with
  `RouterLink` and marked as active with `RouterLinkActive`;
- the **language selector**, which changes the language of the whole interface.

The component does not decide which pages exist: the addresses and their pages are
declared in `app.routes.ts` (block 2.6). The navbar only builds the links to those
addresses. The TypeScript is short: the address of today's page (2.1) and the language
handling (2.2, 2.3). The rest of the work is done by the template (2.4, 2.5) and the
styles (2.7–2.9).

The style is pixel art: every graphic size is based on the `--icon-pixel` unit, the size
of one pixel of the icon drawings, so icons, logo, flags, border and stars stay sharp on
every screen. Below the "phone" width the entries become a bar fixed at the bottom of the
screen.

## 2. Libraries and imports

### Angular — `@angular/core`
| Import | What it is used for here |
|---|---|
| `Component` | Declares the class as an Angular component (selector `app-navbar`, template, styles). |
| `inject` | Gets the translation service (`TranslateService`) without going through the constructor. |
| `signal` | Holds the language shown in the selector (`currentLang`): when it changes, the template updates by itself. |

### Navigation — `@angular/router`
| Import | What it is used for here |
|---|---|
| `RouterLink` | Turns a normal `<a>` into an internal link of the app (see below). |
| `RouterLinkActive` | Adds a CSS class to the link when the page shown is the link's page (see below). |

**`RouterLink`**
- It is used as an attribute on an `<a>`: `routerLink="/calendar"` (fixed text) or
  `[routerLink]="todayLink"` (a value taken from the component, also as a list of address
  pieces, for example `['/day', '2026-12-04']`, which becomes `/day/2026-12-04`).
- It works out the real address and writes it in the link's `href`. This is why the link
  behaves like a normal link: it can be opened in a new tab (middle click or Ctrl+click),
  copied, and the screen reader announces it as a "link".
- On a normal click it **does not reload the page**: it stops the browser's behaviour and
  asks Angular's router to show the new page in the `<router-outlet>`. The navbar, which is
  outside the outlet, stays where it is.
- An address starting with `/` starts from the root of the app; without `/` it would be
  relative to the current page. In the navbar all addresses start from the root.

**`RouterLinkActive`**
- It is used on the same `<a>` as `RouterLink`: `routerLinkActive="active"` names the CSS
  class to add when the link is "active", that is when it matches the address shown.
- It listens to the router: at every page change it compares its link's address with the
  current one and adds or removes the class. The styles use the class to draw the dotted
  line under the active entry.
- The comparison is tuned with `[routerLinkActiveOptions]`:
  - with no options (or `exact: false`) the link is active even if the current address has
    something more, such as further pieces or parameters after the `?`. For example the
    Calendar entry (`/calendar`) stays active on `/calendar?month=2026-12`;
  - with `{ exact: true }` the address must match completely. The Home entry (`/`) needs
    it: every address of the app starts with `/`, and without `exact` Home would always be
    active.
- `ariaCurrentWhenActive="page"` adds the attribute `aria-current="page"` to the active
  link: the screen reader announces the entry as "current page", so people who cannot see
  the dotted line also know where they are.

Both directives must be listed in the component's `imports`: in a standalone component
the template can only use what is imported there.

### Translations — `@ngx-translate/core`
| Import | What it is used for here |
|---|---|
| `TranslateModule` | Makes the `translate` pipe available in the template, used for the entry names, the app name and the labels read by the screen reader. |
| `TranslateService` | Reads the language already active at startup and changes the language of the interface (2.2, 2.3). |

### Project files
| Import | From | What it is used for here |
|---|---|---|
| `formatDate` | `functions/date-utils` | Writes today's date in the address format (`YYYY-MM-DD`) for the Today entry (2.1). |

### Links with the rest of the app
| File | How it relates to the navbar |
|---|---|
| `app.ts`, `app.html` | `App` imports `Navbar` and places it above the `<router-outlet>`. `App` also chooses the starting language and updates `<html lang>` at every language change. |
| `app.routes.ts` | Declares the addresses the entries lead to and the pages they show (2.6). |
| `app.scss` | On phones it leaves at the bottom of the page the space taken by the entries bar. |
| `styles/_theme.scss`, `styles.scss` | Colours, "phone" width (`$phone-width`), height of the bottom bar (`--bottom-nav-height`) and the `--icon-pixel` pixel unit with its fix for the 125% scale (2.7). |
| `public/i18n/it.json`, `en.json` | Texts of the `NavbarComponent` group. |
| `public/img/logo/`, `public/img/navbar/` | Logo, entry icons, flags and star tiles, in pixel art. |

## 3. Code blocks

### 2.1 — todayLink

```ts
readonly todayLink = ['/day', formatDate(new Date())];
```

**Purpose**
Address of the page of the current day, used by the Today entry.

**When it is called**
Once, when the component is created. The template reads it with
`[routerLink]="todayLink"` (2.4).

**How it works**
It is a list of two pieces: the fixed part `/day` and today's date written by `formatDate`.
`RouterLink` joins them into the address `/day/YYYY-MM-DD`.

**Notes**
- `app.routes.ts` also has the short address `/day`, which leads to today (2.6).
  The entry uses the full address instead: `RouterLinkActive` compares the link's address
  with the one shown, which after the redirect is always `/day/YYYY-MM-DD`. With `/day`
  the Today entry would never be active.
- The date is worked out when the app opens: if the app stays open past midnight, the
  entry still leads to the previous day until it is reloaded.

### 2.2 — availableLangs, currentLang, flagMap

```ts
availableLangs = ['en', 'it'];
currentLang = signal(this.translate.getCurrentLang() || 'it');
flagMap: Record<string, string> = {
  en: '/img/navbar/flag-en.png',
  it: '/img/navbar/flag-it.png'
};
```

**Purpose**
The state of the language selector: the languages offered, the one shown and the flag
of each.

**When it is called**
When the component is created. The template reads them in 2.5: `availableLangs` for the
options, `currentLang()` for the selected option and the flag, `flagMap` for the image path.

**How it works**
- `availableLangs`: the codes of the languages offered in the selector.
- `currentLang`: a `signal` that starts from the language already chosen by `App` at
  startup (`getCurrentLang()`); if there is none yet, it uses Italian. When it changes,
  the template updates the selected option and the flag.
- `flagMap`: links each code to the path of its pixel-art flag.

**Notes**
- The starting language is decided by `App` (`app.ts`), not by the navbar: here it is only read.
- To add a language you need its file in `public/i18n/`, its code in `availableLangs`
  (and in `App`) and its flag in `flagMap`.

### 2.3 — changeLanguage()

```ts
changeLanguage(event: Event) {
  const lang = (event.target as HTMLSelectElement).value;
  if (!this.availableLangs.includes(lang)) return;
  this.currentLang.set(lang);
  this.translate.use(lang);
}
```

**Purpose**
Changes the language of the whole interface when the user picks another option in the selector.

**When it is called**
From the template, on the `change` event of the `<select>` (2.5).

**How it works**
1. Reads the code of the chosen language from the `<select>` that fired the event.
2. If the code is not among the ones offered, it stops (safety check).
3. Updates `currentLang`, so the flag changes.
4. `translate.use(lang)` loads the texts of the new language: every `translate` pipe of
   the app updates.

**Notes**
- The language change notifies `App`, which updates the page's `lang` attribute: the
  screen reader then reads with the right pronunciation.
- The choice is not saved: when reloaded, the app starts again in Italian.

### 2.4 — Logo and navigation entries (template)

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

**Purpose**
Draws the logo and the navigation entries, each with icon and name, and marks the entry
of the page shown.

**When it is called**
It is the template: Angular shows it when `App` creates the navbar and updates it at every
page change (active entry) and language change (texts).

**How it works**
- `<nav>` with a translated `aria-label`: the screen reader announces "Main navigation".
- The **logo** is a link to the home page (`routerLink="/"`). The app name is the text of
  the link, so the image has `alt=""` to avoid reading the name twice. It has no
  `RouterLinkActive`: it is an extra way to reach the home page, not an entry.
- Each **entry** is an `<li>` with an `<a>` using the three parts explained in section 2:
  `RouterLink` for the address, `RouterLinkActive` for the `active` class,
  `ariaCurrentWhenActive` to announce the current page.
- Home and Today have `{ exact: true }`: Home because `/` is the start of every address,
  Today because its address must match the one of the current day. Calendar and Profile
  use the normal comparison: Calendar stays active with the month in the address
  (`?month=…`).
- The icons have `alt=""` because they are decorative: the entry name is already in the `<span>`.
- The `<span>` wraps the entry name: the styles use it to draw the dotted line of the
  active entry under the word only.

**Notes**
- The style of the active entry is in `navbar.scss:74-80`: a dotted line of small squares
  under the `<span>`, one `--icon-pixel` thick, the same on desktop and phone.
- The order of the entries in the HTML is also the order of the Tab key and of the bottom
  bar on phones.

### 2.5 — Language selector (template)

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

**Purpose**
Shows the flag of the current language and the selector to change it.

**When it is called**
It is the template: it updates when `currentLang` changes (2.2).

**How it works**
- The flag takes its path from `flagMap` with the current language; `alt=""` because it
  is decorative.
- The `<select>` has a translated name for the screen reader (`aria-label`) and calls
  `changeLanguage` (2.3) when it changes.
- `@for` creates one option for each language of `availableLangs`, with the code in
  capitals; `[selected]` selects the current one.

**Notes**
- The selector is a real `<select>`: it works with the keyboard, screen readers and the
  native picker of phones.
- The styles (`navbar.scss:147-164`) remove the operating system look
  (`appearance: none`) and draw it as a raised 8-bit button: purple background, light,
  shadow and outline come from the `pixel-button` mixin of `_theme.scss` (the same one used by
  the calendar arrows and the day detail buttons); the stepped arrow is made with three
  `linear-gradient`.
  The list that opens is still the operating system's one; on PCs its options are coloured.

### 2.6 — The routes behind the entries (`app.routes.ts`)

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

**Purpose**
It is the list of the app's pages: for each address it says which component to show.
The navbar links lead to these addresses.

**When it is called**
At startup the list is handed to the router by `provideRouter(routes)` in `app.config.ts`.
Then the router looks it up at every navigation: a click on an entry, links in the pages,
an address typed by hand, the browser's back and forward buttons.

**How it works**
The router reads the routes in order and uses the first one that matches the address.

| Route | Navbar entry | What it does |
|---|---|---|
| `''` | Logo, Home | Shows `Home`. `pathMatch: 'full'` uses it only for the empty address, not as the start of every address. |
| `'home'` | — | Redirects `/home` to `/`. |
| `'calendar'` | Calendar | Shows the calendar, loaded with `loadComponent`. |
| `'profile'` | Profile | Shows `ComingSoonPage`; `data.title` is the translation key of the title that page shows. |
| `'day'` | — | Redirects `/day` to the current day, worked out at navigation time. |
| `'day/:date'` | Today | Shows the day page. `:date` is a parameter: the part of the address after `/day/`. |
| `'**'` | — | Any other address leads back to the home page. |

- `loadComponent` loads the code of the page only the first time it is needed ("lazy"
  loading): the app starts lighter. `Home` is imported directly instead, because it is the
  first page people see.
- `canActivate` on `day/:date` is a check before opening the page: if the date in the
  address is not valid (`parseDate` returns `null`), the router leads to the calendar
  instead of the page.

**Notes**
- The navbar does not import `app.routes.ts`: it uses it only through the router, by
  writing the same addresses in the `routerLink`s. If an address changes here, the entry's
  link must be updated too.
- The Today entry points to `day/:date` with today's date, not to the `day` redirect:
  the reason is explained in 2.1.
- `ComingSoonPage` reads `data.title` with `ActivatedRoute`: this way a single "coming soon"
  page can serve several entries, each with its own title.

### 2.7 — Global pixel unit and logo at 125%

`_theme.scss:14-15`, `styles.scss:7-10` and `navbar.scss:92-95`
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

**Purpose**
Gives the whole app a single unit for pixel art: the size, in CSS px, of one pixel of
the icon drawings. The navbar uses it for everything drawn in pixels, which this way
stays sharp.

**When it is called**
`--icon-pixel` is a CSS variable defined on `:root` (the `tokens` mixin of `_theme.scss`,
included in `styles.scss`): every element of the page inherits it, the navbar included.
The media queries apply only to screens with the system scale set to 125%.

**How it works**
- Icons, flags, dotted line, border, stars and language button are measured in multiples
  of `--icon-pixel` (for example the width of an icon is `calc(var(--icon-pixel) * 16)`):
  each pixel of the drawing takes the same space.
- The normal value makes each pixel of the drawing match a whole number of real pixels on
  the most common screens. With the 125% scale that value would give a non-whole
  enlargement: the media query in `styles.scss` replaces it with one that is whole again.
- The logo has its own enlargement, different from the icons': this is why `navbar.scss`
  has its own media query that fixes the logo width.

**Notes**
- With a non-whole enlargement some pixels of the drawing become wider than others, and
  outlines and lines look uneven or blurred.
- `image-rendering: pixelated` on `.navbar` enlarges images and backgrounds without
  smoothing; the inner elements inherit it.
- The unit is global because the other components will use it for their pixel style too.
- Other, less common system scales may give a non-whole enlargement: the discomfort is
  minimal and it is not handled.

### 2.8 — Phone bar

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

**Purpose**
On narrow screens it moves the entries into a bar fixed at the bottom of the screen,
leaving the logo and the language selector at the top.

**When it is called**
When the window is at most `$phone-width` wide (SCSS variable in `_theme.scss`): on phones,
or on a PC with a very narrow window.

**How it works**
- It uses the **same HTML** as the desktop version: only the CSS changes. There are no
  duplicated entries and the screen reader always finds a single list.
- `position: fixed` with `left`, `right` and `bottom` sticks the list to the bottom of the
  screen, as wide as the screen; `z-index` keeps it above the content.
- `grid-template-columns: repeat(4, 1fr)` creates four equal columns.
- Each entry becomes a column (`flex-direction: column`): icon above, name below. It fills
  its whole column (`height: 100%`), so it is easy to tap.
- The focus outline is drawn inside the entry (negative `outline-offset`): outside it would
  be cut by the edge of the screen.
- The bar has the same sky and stepped border as the top bar (2.9), with the steps
  facing upwards.

**Notes**
- `env(safe-area-inset-bottom)` is the height of the system area at the bottom of phones
  without a Home button. Today it is 0; it will matter when the app becomes installable and
  uses the whole screen (together with `viewport-fit=cover` in `index.html`).
- `app.scss` leaves the space of the bar at the bottom of the page, with the same
  calculation, so the last part of the content is not hidden.
- `.right-section`, left without the entries, only holds the language and stays to the
  right of the logo.
- The Tab order follows the HTML: logo, entries at the bottom, language at the top.

### 2.9 — Starry sky and stepped border

`navbar.scss:5-10` and `navbar.scss:18-22`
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

**Purpose**
Replaces the flat colour band with a pixel-art starry sky and a stepped border, in the
style of old video games.

**When it is called**
Always: it is the background of the top bar. The bottom bar on phones uses the same
`--navbar-sky` variable (2.8).

**How it works**
- `--navbar-sky` holds the whole background: three layers of stars and, below them, the
  navbar purple. Both bars only write `background: var(--navbar-sky)`.
- Each layer is a transparent tile with a few stars, repeated over the whole bar and
  measured in `--icon-pixel`, like the icons.
- The three tiles have different widths, chosen among prime numbers: each repeats on its
  own, and the combination of the three layers comes back identical only after a huge
  distance. To the viewer the sky looks random, with no repeated pattern.
- The stepped border is made of three rows one `--icon-pixel` tall: the first is the
  `border-bottom`, the other two are unblurred shadows (`box-shadow` with `0` blur),
  moved down one below the other.

**Notes**
- The tiles are PNGs drawn with Aseprite; the sources are kept outside the repository.
  The stars are dark and few, so they do not get in the way of reading names and icons.
- The background is only decorative: it does not change what the screen reader reads.
- `image-rendering: pixelated` is inherited by all inner elements: this is why flags and
  icons must be pixel art too.
