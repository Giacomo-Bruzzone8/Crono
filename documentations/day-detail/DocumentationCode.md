# DayDetail — code documentation

## 1. The component at a glance

It is the page of a single day, opened by the route `/day/YYYY-MM-DD`
(`/day` goes to today). It shows the date, the weekday and whether it is today,
with the links to the previous and next day and the link to go back to the calendar
on the month of the day shown.
It contains three panels: the circular timeline (component `CircularTimeline`),
the list of timed activities and the list of information without a time.
Activities that continue past midnight appear on both days,
limited to the hours of the day shown.
The button under the date opens the activity window (`DayActivityEditor`):
the page does not change the data directly, but it updates by itself after every
save, because it reads the days from `StorageService` through signals.
It is designed to be usable with the keyboard and with a screen reader.

## 2. Libraries and imports

### Angular — `@angular/core`
| Import | What it is used for here |
|---|---|
| `Component` | Declares the class as an Angular component (selector, template, styles). |
| `signal`, `computed` | Reactive state of the page and values derived from the date (e.g. `dateKey`, `timeline`, `activities`). |
| `inject` | Obtains the required services (`ActivatedRoute`, `StorageService`). |

### Angular — `@angular/core/rxjs-interop`
| Import | What it is used for here |
|---|---|
| `toSignal` | Turns the address parameters into a signal, so the page updates when the day changes. |
| `takeUntilDestroyed` | Stops listening to language changes when the page is removed. |

### Angular — `@angular/router`
| Import | What it is used for here |
|---|---|
| `ActivatedRoute` | Gives access to the date contained in the address (`/day/YYYY-MM-DD`). |
| `RouterLink` | Connects the "‹ Calendar" and previous / next day links. |

### Translations — `@ngx-translate/core`
| Import | What it is used for here |
|---|---|
| `TranslateModule` | Makes the `translate` pipe available in the template for Italian and English texts. |
| `TranslateService` | Provides the current language and signals its changes. |

### Dates — `dayjs`
| Import | What it is used for here |
|---|---|
| `dayjs` | Writes the date in the current language, calculates the nearby days and compares dates. |
| `dayjs/locale/it`, `dayjs/locale/en` | Month and day names in Italian and English. |

### Project files
| Import | From | What it is used for here |
|---|---|---|
| `TimelineEvent`, `NonTimelineEvent` | `models/calendar-event.model` | Types of the timed activities and of the information without a time. |
| `EVENT_COLORS`, `eventTitle` | `models/event-presentation` | Colour of each activity type and title to show in the list (`eventColors`, `activityTitle`). |
| `dayEventPortions` | `functions/timeline-portions` | Cuts the activities at the boundaries of the day shown, into portions. |
| `formatDate`, `parseDate` | `functions/date-utils` | Turn a date into the `YYYY-MM-DD` text and back, checking that it is valid. |
| `eventsOnDay` | `functions/day-events` | Returns the activities of the day, including those started the day before. |
| `StorageService` | `services/storage.service` | Provides the saved days. |
| `CircularTimeline` | `ui/circular-timeline` | Component that draws the circular timeline of the day. |
| `DayActivityEditor` | `ui/day-activity-editor` | Window to add, edit and delete the activities of the day. |

## 3. Code blocks

### 4.1 — date / dateKey

```ts
date = computed(() => parseDate(this.params().get('date') ?? '') ?? new Date());
dateKey = computed(() => formatDate(this.date()));
```

**Purpose**
They give the day shown by the page: `date` as a date, `dateKey` as the text
`YYYY-MM-DD`, the key under which the days are saved.

**When it is called**
They are `computed`: Angular recalculates them when the date in the address changes
(`params`). `date` is read by blocks 4.2 and 4.5, by the timeline and by the activity
window in the template; `dateKey` by the day data (4.4).

**How it works**
1. `params` is a signal with the address parameters, obtained with `toSignal`
   from `ActivatedRoute`; `get('date')` reads the date, for example `2026-11-19`.
2. `parseDate` turns it into a date, checking that it is valid.
3. `dateKey` brings it back to the `YYYY-MM-DD` format with `formatDate`.

**Notes**
- Invalid dates never get here: the `day/:date` route in `app.routes.ts`
  checks them first and goes back to the calendar. `?? new Date()` is only a safeguard.
- When moving from one day to another (for example with the links of block 4.3), Angular
  reuses the same page and only changes the address: all the values derived from the date
  are recalculated by themselves.

### 4.2 — currentDate / weekday / fullDate / isToday

```ts
currentDate = computed(() => dayjs(this.date()).locale(this.currentLang()));
weekday = computed(() => this.currentDate().format('dddd'));
fullDate = computed(() => this.currentDate().format('D MMMM YYYY'));
isToday = computed(() => this.currentDate().isSame(dayjs(), 'day'));
```

**Purpose**
They prepare the page date in the current language and the title texts:
weekday, full date and the "Today" mark.

**When it is called**
They are `computed`: Angular recalculates them when the date (4.1) or the language
(`currentLang`, 4.6) changes. The template reads them in the header; `currentDate` is also
used by the nearby days (4.3) and by the "‹ Calendar" link, for the month.

**How it works**
1. `currentDate` is the page date as a `dayjs` date, with the current language.
2. `weekday` writes its weekday (e.g. "Thursday"), `fullDate` the full date
   (e.g. "19 November 2026").
3. `isToday` compares the date with today's (`dayjs()`), considering only the day.

**Notes**
- The language applies only to this date: the global `dayjs` setting is not touched.
- The "‹ Calendar" link uses `currentDate().format('YYYY-MM')` as the `month` parameter:
  the calendar reopens on the month of the day shown.

### 4.3 — previousDay / nextDay

```ts
previousDay = computed(() => this.currentDate().subtract(1, 'day'));
nextDay = computed(() => this.currentDate().add(1, 'day'));
```

**Purpose**
They calculate the previous and the next day, for the links that let the user
move between days without going back to the calendar.

**When it is called**
They are `computed`: Angular recalculates them when `currentDate` (4.2) changes.
The template reads them in the `<nav class="day-nav">` block under the date.

**How it works**
1. They start from `currentDate` and subtract or add one day: `dayjs` handles
   month and year changes by itself (from 31 December to 1 January).
2. In the template each link uses:
   - `format('YYYY-MM-DD')` for the address of the day (`/day/2026-11-18`);
   - `format('D MMMM')` for the visible text (e.g. "18 November");
   - `format('dddd D MMMM YYYY')` for the full name read by the screen reader,
     inside the `PreviousDay` / `NextDay` translations.

**Notes**
- They keep the language of `currentDate`, so the texts change by themselves when the language changes.
- The name read by the screen reader contains the visible text, as the accessibility
  guidelines require: voice-control users can say "click 18 November".
- The ‹ and › symbols are in a `<span aria-hidden="true">`, so the screen reader does not read them.

### 4.4 — timeline / extra

```ts
timeline = computed(() => eventsOnDay(this.storage.days(), this.dateKey()));
extra = computed(() => this.storage.getDay(this.dateKey())?.extra ?? []);
```

**Purpose**
They read the data of the day shown: `timeline` the timed activities,
`extra` the information without a time (notes, reminders, expenses, incomes).

**When it is called**
They are `computed`: Angular recalculates them when the day (`dateKey`, 4.1) changes
or when the saved days change, for example after a save in the activity
window. `timeline` is read by the portions (4.5) and by the circular timeline
in the template; `extra` by the "Notes and other information" panel.

**How it works**
1. `eventsOnDay` returns the activities that touch the day, including those
   started the day before that continue past midnight.
2. `getDay(dateKey)` reads the saved day; `?.extra ?? []` takes its
   information without a time, or an empty list if the day does not exist.

**Notes**
- `storage.days()` and `getDay` read a signal: this is why the page updates
  by itself when the activity window saves or deletes something.
- The midnight rule is not written here: it is applied by `eventsOnDay`, the same
  function used by the calendar and by the activity window.
- Looking ahead to a database: these are the only two places where the page reads data.

### 4.5 — activityPortions / activities / totalMinutes

```ts
activityPortions = computed(() => dayEventPortions(this.timeline(), this.date()));
activities = computed(() => [...new Set(this.activityPortions().map(portion => portion.event))]);
totalMinutes = computed(() => this.activityPortions()
  .reduce((total, portion) => total + portion.end.diff(portion.start, 'minute'), 0));
```

**Purpose**
They prepare the activity list of the "Daily activities" panel and its
summary: how many activities and how many minutes fall on the day shown.

**When it is called**
They are `computed`: Angular recalculates them when the activities (`timeline`, 4.4)
or the date (4.1) change. The template reads `activities` and `totalMinutes`; `activityPortions`
is also used by `portionsOf` (4.10).

**How it works**
1. `dayEventPortions` cuts each activity at the boundaries of the day and splits it into
   portions, one for each part of the day (night or day) it crosses.
   Activities that do not touch the day produce no portions.
2. `activities` takes the activity of each portion and removes duplicates with `Set`:
   an activity split into several portions appears only once in the list.
3. `totalMinutes` adds up the duration in minutes of all the portions.

**Notes**
- The portions are the same ones the circular timeline uses to draw the arcs:
  list and drawing therefore count the same hours.
- A sleep 22:34 → 09:00 counts only the minutes from 00:00 to 09:00 on the day
  it ends, and only those from 22:34 to midnight on the day it starts.

### 4.6 — constructor()

```ts
constructor(private translate: TranslateService) {
  this.currentLang.set(translate.getCurrentLang() || 'en');
  // takeUntilDestroyed interrompe l'ascolto della lingua quando Angular rimuove la pagina.
  translate.onLangChange.pipe(takeUntilDestroyed())
    .subscribe(event => this.currentLang.set(event.lang));
}
```

**Purpose**
Sets the initial language of the page and keeps it updated when the user
changes language.

**When it is called**
Only once, by Angular, when the page is created.

**How it works**
1. `translate.getCurrentLang()` reads the current language of the app; if it is not set yet,
   English is used. The value goes into the `currentLang` signal.
2. `translate.onLangChange` signals every language change, and on each signal
   `currentLang` is updated: date, nearby days and amounts are rewritten by themselves.
3. `takeUntilDestroyed()` stops listening when the page is removed,
   so it does not stay active in memory.

**Notes**
- `takeUntilDestroyed()` only works inside the `constructor`, because that is where Angular
  knows which component to attach it to.
- The texts translated with the `translate` pipe (panel titles, messages) update
  by themselves; `currentLang` is needed only for what `dayjs` or `Intl.NumberFormat` write.

### 4.7 — openActivityEditor() / closeActivityEditor()

```ts
openActivityEditor(): void {
  this.editorOpen.set(true);
}

closeActivityEditor(): void {
  this.editorOpen.set(false);
  // Accessibilità: riporta il focus sul pulsante che ha aperto la finestra, così chi usa uno screen reader riprende da lì.
  document.querySelector<HTMLElement>('.manage-activities')?.focus();
}
```

**Purpose**
They open and close the activity window (`DayActivityEditor`) of the day shown.

**When it is called**
- `openActivityEditor`: from the template, with the button under the date (class `manage-activities`);
- `closeActivityEditor`: from the template, when the window emits `closed`
  (× button, Esc or click on the background).

**How it works**
1. `editorOpen` tells whether the window is open: in the template
   `@if (editorOpen())` creates or removes it.
2. The window receives the page day with `[date]="date()"`.
3. On closing, `editorOpen` goes back to `false` and the focus returns to the button
   with class `manage-activities`.

**Notes**
- Accessibility: without point 3, closing the window would lose the focus and
  keyboard or screen reader users would start again from the top of the page.
- Nothing needs updating after closing: timeline and lists read the data
  through signals (4.4) and already show the changes.

### 4.8 — activityTime(event)

```ts
activityTime(event: TimelineEvent): string {
  const portions = this.portionsOf(event);
  const start = portions[0].start;
  const end = portions[portions.length - 1].end;
  const endLabel = end.isSame(start, 'day') ? end.format('HH:mm') : '24:00';
  return `${start.format('HH:mm')} – ${endLabel}`;
}
```

**Purpose**
Returns the time range of an activity on the day shown (e.g. "00:00 – 09:00"),
already limited to the hours of the day.

**When it is called**
From the template, next to the title of each activity in the list.

**How it works**
1. `portionsOf` (4.10) returns the portions of the activity on the day, in order.
2. The start is the one of the first portion, the end the one of the last.
3. If the end falls on the next day, that is exactly at midnight, "24:00" is written.

**Notes**
- For a sleep 22:34 → 09:00 it shows "22:34 – 24:00" on the day it starts and
  "00:00 – 09:00" on the day it ends.
- `portions[0]` always exists: the activity list (4.5) is built from the portions
  themselves, so every activity shown has at least one.
- The day boundaries are decided only by `dayEventPortions`: list and timeline
  cannot give different times.

### 4.9 — activityMinutes(event)

```ts
activityMinutes(event: TimelineEvent): number {
  return this.portionsOf(event).reduce((total, portion) => total + portion.end.diff(portion.start, 'minute'), 0);
}
```

**Purpose**
Returns how many minutes of an activity fall on the day shown.

**When it is called**
From the template, in the line under the title of each activity, inside the
`DayDetailComponent.Duration` translation.

**How it works**
Adds up the duration in minutes of all the portions of the activity (4.10).

**Notes**
- It counts only the hours of the day shown: a sleep 22:34 → 09:00 is worth the minutes
  up to midnight on the first day and those from midnight on the second.

### 4.10 — portionsOf(event)

```ts
private portionsOf(event: TimelineEvent) {
  return this.activityPortions().filter(portion => portion.event === event);
}
```

**Purpose**
Returns the portions of a single activity on the day shown, already cut
at the boundaries of the day by `dayEventPortions`.

**When it is called**
Only from inside the component (`private`): from `activityTime` (4.8)
and from `activityMinutes` (4.9).

**How it works**
Filters `activityPortions` (4.5), keeping only the portions that belong to the activity.

**Notes**
- The portions stay in the order in which `dayEventPortions` returns them,
  that is from the earliest to the latest: this is why `activityTime` can use
  the first and the last.

### 4.11 — activityDescription(event)

```ts
activityDescription(event: TimelineEvent): string {
  const details: string[] = [];
  if (event.type === 'Sleep' && event.dream) details.push(event.dream);
  if (event.type === 'Study' && event.goal) details.push(event.goal);
  if (event.type === 'Reading') details.push(event.author);
  if (event.type === 'Sport' && event.workout) details.push(event.workout);
  if (event.type === 'CustomActivity' && event.category) details.push(event.category);
  if (event.note) details.push(event.note);
  return details.filter(Boolean).join(' · ');
}
```

**Purpose**
Returns the secondary details of an activity on a single line
(e.g. "nightmare · nothing"): dream, goal, author, workout or category, plus the note.

**When it is called**
From the template, in the last line of each activity in the list. The line appears
only if the text is not empty.

**How it works**
1. `details` collects the details that are present, depending on the activity type.
2. The note, if any, is added last, for all types.
3. `filter(Boolean)` discards any empty text, then `join(' · ')` joins them
   with a dot separator.

**Notes**
- The "main" details are not here, because they make up the title of the activity:
  for example the subject for `Study` or the book for `Reading`. The title is written by
  `activityTitle`, that is `eventTitle` from `models/event-presentation`.
- `Work` and `FreeTime` only have the note.

### 4.12 — extraDescription(event)

```ts
extraDescription(event: NonTimelineEvent): string {
  switch (event.type) {
    case 'Memo': return event.note;
    case 'Reminder': return [event.time, event.message, event.note].filter(Boolean).join(' · ');
    case 'Expense':
    case 'RecurringExpense':
      return `${event.category} · ${this.formatAmount(event.amountSpent)}`;
    case 'Income': return `${event.category} · ${this.formatAmount(event.amountReceived)}`;
  }
}
```

**Purpose**
Returns the text to show for a piece of information without a time, depending on its
type (e.g. "09:00 · Plan the day" for a reminder, "Refund · 50" for an income).

**When it is called**
From the template, under the title of each item of the "Notes and other information" panel.

**How it works**
The `switch` chooses the text depending on the type:
- `Memo`: the note;
- `Reminder`: time, message and note, only those present, joined by " · ";
- `Expense` and `RecurringExpense`: category and amount spent;
- `Income`: category and amount received.

**Notes**
- The amounts go through `formatAmount` (4.13), which writes them in the format of the language.
- The `switch` covers all the `NonTimelineEvent` types: if a new one is added in the future,
  TypeScript reports that its case is missing.

### 4.13 — formatAmount(amount)

```ts
private formatAmount(amount: number): string {
  return new Intl.NumberFormat(this.currentLang(), { maximumFractionDigits: 2 }).format(amount);
}
```

**Purpose**
Writes an amount in the format of the current language (e.g. "1.234,5" in Italian,
"1,234.5" in English).

**When it is called**
Only from inside the component (`private`): from `extraDescription` (4.12),
for expenses and incomes.

**How it works**
`Intl.NumberFormat` is the browser tool for writing numbers according to the rules
of a language: thousands separator, comma or point for decimals.
`maximumFractionDigits` limits the decimals shown.

**Notes**
- The amount does not have the currency symbol yet (e.g. "€"): it will have to be added when
  expenses and incomes are managed, choosing where to save the currency.
