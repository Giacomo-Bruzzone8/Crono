# DayDetail — code documentation

## 1. The component at a glance

It is the page of a single day, opened by the route `/day/YYYY-MM-DD`
(`/day` goes to today). It shows the date, the weekday and whether it is today,
with the links to the previous and next day and the link to go back to the calendar
on the month of the day shown.
It contains three panels: the circular timeline (component `CircularTimeline`),
the list of timed activities and the list of information without a time.
Activities that continue past midnight appear on both days:
the card shows the full time with the start or end day, while the circular
timeline, the duration and the summary count only the hours of the day shown.
The "+ Add" buttons, next to the title of the two panels, open the activity window
(`DayActivityEditor`) and the window of expenses, notes and other information
(`DayExtraEditor`); the "Edit" button of
an activity or of an entry opens the matching window already filled in, while "Delete"
removes it from the page itself, after a confirmation. The page updates by itself after every save or deletion,
because it reads the days from `StorageService` through signals.
It is designed to be usable with the keyboard and with a screen reader.

## 2. Libraries and imports

### Angular — `@angular/core`
| Import | What it is used for here |
|---|---|
| `Component` | Declares the class as an Angular component (selector, template, styles). |
| `signal`, `computed` | Reactive state of the page and values derived from the date (e.g. `dateKey`, `timeline`, `activityPortions`). |
| `inject` | Obtains the required services (`ActivatedRoute`, `StorageService`, `Injector`). |
| `afterNextRender`, `Injector` | Move the focus after Angular has redrawn a card (block 4.11). |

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
| `EVENT_COLORS`, `eventTitle`, `extraAmount`, `extraDetails` | `functions/event-presentation` | Colour of each activity type and title to show in the list (`eventColors`, `activityTitle`); signed amount and details of the information without a time (`extraAmount`, `extraDetails`), used by the template. |
| `dayEventPortions`, `EventPortion` | `functions/timeline-portions` | Cuts the activities at the boundaries of the day shown, into portions; `EventPortion` is the type of a portion. |
| `formatDate`, `parseDate` | `functions/date-utils` | Turn a date into the `YYYY-MM-DD` text and back, checking that it is valid. |
| `eventsOnDay` | `functions/day-events` | Returns the activities of the day, including those started the day before. |
| `StorageService` | `services/storage.service` | Provides the saved days. |
| `CircularTimeline` | `ui/circular-timeline` | Component that draws the circular timeline of the day. |
| `DayActivityEditor` | `ui/day-activity-editor` | Window to add, edit and delete the activities of the day. |
| `DayExtraEditor` | `ui/day-extra-editor` | Window to add or edit the expenses, notes and other information of the day. |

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
- The small arrows are empty `<span class="pixel-arrow" aria-hidden="true">` drawn by the styles:
  the screen reader does not read them.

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
in the template; `extra` by the "Expenses, notes and other info" panel.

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

### 4.5 — activityPortions / totalMinutes

```ts
activityPortions = computed(() => dayEventPortions(this.timeline(), this.date()));
totalMinutes = computed(() => this.activityPortions()
  .reduce((total, portion) => total + this.activityMinutes(portion), 0));
```

**Purpose**
They prepare the list of the "Daily activities" panel and its summary:
the activities that fall on the day shown and how many minutes they take in total.

**When it is called**
They are `computed`: Angular recalculates them when the activities (`timeline`, 4.4)
or the date (4.1) change. The template reads them: the list goes through `activityPortions`,
the summary uses their number and `totalMinutes`.

**How it works**
1. `dayEventPortions` cuts each activity at the boundaries of the day: for each activity
   that touches the day it returns one portion, that is its part between
   midnight and midnight, in order of start. Activities that do not touch the day
   produce no portions.
2. `totalMinutes` adds up the duration of all the portions, calculated by `activityMinutes` (4.9).

**Notes**
- Each portion contains the activity (`event`) and its start and end on the day
  (`start`, `end`): in the template `@let activity = portion.event` gives the name `activity`
  to the activity of each row.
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

### 4.7 — opening and closing the windows

```ts
openActivityEditor(item: TimelineEvent | null = null): void {
  this.activityToEdit.set(item);
  this.activityEditorOpen.set(true);
}

closeActivityEditor(): void {
  const item = this.activityToEdit();
  this.activityEditorOpen.set(false);
  this.activityToEdit.set(null);
  // Accessibilità: riporta il focus sul pulsante che ha aperto la finestra, così chi usa uno screen reader riprende da lì.
  document.querySelector<HTMLElement>(item ? `#edit-activity-${item.id}` : '.manage-activities')?.focus();
}

openExtraEditor(item: NonTimelineEvent | null = null): void {
  this.extraToEdit.set(item);
  this.extraEditorOpen.set(true);
}

closeExtraEditor(): void {
  const item = this.extraToEdit();
  this.extraEditorOpen.set(false);
  this.extraToEdit.set(null);
  document.querySelector<HTMLElement>(item ? `#edit-extra-${item.id}` : '.manage-extra')?.focus();
}
```

**Purpose**
They open and close the two windows of the day shown: the activity window
(`DayActivityEditor`) and the window of expenses, notes and other information (`DayExtraEditor`).

**When it is called**
- `openActivityEditor` and `openExtraEditor`: from the template, with the "+ Add" buttons next
  to the title of the two panels (classes `manage-activities` and `manage-extra`);
- `openActivityEditor(activity)` and `openExtraEditor(item)`: from the template, with the
  "Edit" button of a card of the activities panel or of the "Expenses, notes and other info" panel;
- `closeActivityEditor` and `closeExtraEditor`: from the template, when the window emits `closed`
  (× button, Esc, click on the background, "Cancel" while editing, or after
  saving an edit).

**How it works**
1. `activityEditorOpen` and `extraEditorOpen` tell whether each window is open: in the template
   `@if (activityEditorOpen())` and `@if (extraEditorOpen())` create or remove it.
2. Each window receives the page day with `[date]="date()"`.
3. `openActivityEditor` and `openExtraEditor` have an optional parameter: without arguments
   `item` is `null` and the window opens empty, in "Add" mode; with an activity
   or an entry, `activityToEdit` or `extraToEdit` remembers it and the window receives it with
   `[item]="activityToEdit()"` or `[item]="extraToEdit()"`, opening in "Edit" mode.
4. On closing, the window's signals go back to `false` and `null` and the focus returns to the
   button that opened the window: `manage-activities` or `manage-extra` ("+ Add"), or
   the "Edit" button of the card, found by its `id` (`edit-activity-` or `edit-extra-`
   followed by the `id` of the activity or the entry).

**Notes**
- Accessibility: without point 4, closing the window would lose the focus and
  keyboard or screen reader users would start again from the top of the page.
- The two "+ Add" buttons have the same text: in the template `aria-describedby` links them
  to the title of their panel (`activities-title`, `extra-title`), so the screen reader reads
  for example "Add, Daily activities".
- `closeActivityEditor` and `closeExtraEditor` read `activityToEdit` and `extraToEdit` before
  setting them back to `null`: they need them to know which button must receive the focus.
- After a save the card stays the same in the page, because the lists use
  `track portion.event.id` (activities) and `track item.id` (entries): its "Edit" button still
  exists and can receive the focus. If an edit changes the start time, the card moves
  in the list together with its activity, and the focus with it.
- Nothing needs updating after closing: timeline and lists read the data
  through signals (4.4) and already show the changes.

### 4.8 — timeLabel(value)

```ts
timeLabel(value: string): { key: string; time: string }
{
  const time = value.slice(11, 16);
  const day = value.slice(0, 10);
  if (day === this.dateKey()) return { key: 'DayDetailComponent.Time', time };
  return { key: day < this.dateKey() ? 'DayDetailComponent.PreviousDayTime' : 'DayDetailComponent.NextDayTime', time };
}
```

**Purpose**
It prepares a time of an activity to show in its card: it returns the time
(e.g. `09:30`) and the translation key to use, which tells whether the time falls
on the day shown, on the previous one or on the next one.

**When it is called**
From the template, in the header of each card of the activity list:
```html
@let start = timeLabel(activity.start);
@let end = timeLabel(activity.end);
<span>{{ start.key | translate: start }} – {{ end.key | translate: end }}</span>
```
`@let` creates a local variable in the template, so the method is called
only once per time. `translate: start` passes the object as the parameters
of the translation: `time` fills the placeholder `{{time}}`, `key` is ignored.

**How it works**
1. `value` has the format `YYYY-MM-DDTHH:mm`, for example `2026-11-09T09:30`.
2. `time = value.slice(11, 16)` takes the time (`09:30`).
3. `day = value.slice(0, 10)` takes the date part (`2026-11-09`)
   and compares it with `dateKey()` (4.1), the day shown.
4. If it is the same day, it returns the key `DayDetailComponent.Time`
   (text: the time only, e.g. `09:30`).
5. If it is an earlier day it returns `DayDetailComponent.PreviousDayTime`
   (e.g. `22:34 [ Previous day ]`), otherwise `DayDetailComponent.NextDayTime`
   (e.g. `07:00 [ Next day ]`). Dates in the `YYYY-MM-DD` format are
   compared as texts: the alphabetical order matches the calendar order.

**Notes**
- The time is the whole time of the activity, not the one of the portion: for a sleep
  22:34 → 09:00 the card shows "22:34 – 09:00 [ Next day ]" on the day it
  starts and "22:34 [ Previous day ] – 09:00" on the day it ends (see 4.4).
  The duration and the summary, instead, count only the hours of the day shown (4.5, 4.9).
- Midnight appears as `00:00 [ Next day ]`, consistent with how it is
  entered in the window (end `00:00`).
- The time is in the card header, which describes "Edit" and "Delete"
  (`aria-describedby`): the screen reader also announces the day the activity continues on.
- The text is only in the translation files: the method picks the key, the
  `translate` pipe writes the text and updates it by itself when the language changes.
- The `Time` key contains only `{{time}}`: it lets the template treat
  the three cases the same way, without an `@if`.
- The translations stay generic ("previous day", not "yesterday"): the reference
  is the day shown, which is not necessarily today.

### 4.9 — activityMinutes(portion)

```ts
activityMinutes(portion: EventPortion): number {
  return portion.end.diff(portion.start, 'minute');
}
```

**Purpose**
Returns how many minutes of an activity fall on the day shown.

**When it is called**
- from the template, in the line under the title of each activity, inside the
  `DayDetailComponent.Duration` translation;
- from `totalMinutes` (4.5), for the summary.

**How it works**
Calculates the minutes between the start and the end of the portion.

**Notes**
- It counts only the hours of the day shown: a sleep 22:34 → 09:00 is worth the minutes
  up to midnight on the first day and those from midnight on the second.

### 4.10 — activityDescription(event)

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
  `activityTitle`, that is `eventTitle` from `functions/event-presentation`.
- `Work` and `FreeTime` only have the note.

### 4.11 — deleting from the cards

```ts
requestDelete(item: TimelineEvent | NonTimelineEvent): void {
  this.itemToDelete.set(item);
  afterNextRender(() => document.querySelector<HTMLElement>('.cancel-delete')?.focus(), { injector: this.injector });
}

cancelDelete(item: TimelineEvent | NonTimelineEvent): void {
  this.itemToDelete.set(null);
  afterNextRender(() => document.querySelector<HTMLElement>(`#delete-${item.id}`)?.focus(), { injector: this.injector });
}

confirmExtraDelete(item: NonTimelineEvent): void {
  const current = this.storage.getDay(this.dateKey());
  if (current) {
    this.storage.saveDay({ ...current, extra: current.extra.filter(extra => extra.id !== item.id) });
  }
  this.itemToDelete.set(null);
  afterNextRender(() => document.querySelector<HTMLElement>('#extra-title')?.focus(), { injector: this.injector });
}

confirmActivityDelete(event: TimelineEvent): void {
  // L'attività è salvata nel suo giorno d'inizio, che può essere il giorno prima di quello mostrato.
  const current = this.storage.getDay(event.start.slice(0, 10));
  if (current) {
    this.storage.saveDay({ ...current, timeline: current.timeline.filter(activity => activity.id !== event.id) });
  }
  this.itemToDelete.set(null);
  afterNextRender(() => document.querySelector<HTMLElement>('#activities-title')?.focus(), { injector: this.injector });
}
```

**Purpose**
They delete an activity or an entry without a time directly from its card, asking for
confirmation first, so a wrong click deletes nothing.

**When it is called**
From the template, with the buttons of the cards of the activities panel and of the "Expenses, notes and other info" panel:
- `requestDelete`: "Delete" button of an activity or of an entry;
- `cancelDelete`: "Cancel" button of the confirmation question;
- `confirmExtraDelete`: "Confirm" button in the card of an entry;
- `confirmActivityDelete`: "Confirm" button in the card of an activity.

**How it works**
1. `itemToDelete` remembers which card shows the question ("Delete this activity?" or
   "Delete this entry?"): the template compares it with each activity and each entry
   (`itemToDelete()?.id === activity.id` and `=== item.id`) and, for that card, shows the question
   with "Confirm" and "Cancel" instead of "Edit" and "Delete".
   Being a single signal for the two lists, only one card at a time, in the whole page, is in confirmation.
2. `requestDelete` sets the activity or the entry and moves the focus to "Cancel", the safe choice.
3. `cancelDelete` sets `itemToDelete` back to `null` and the focus back to the "Delete" button
   of the card, found by its `id` (`delete-` followed by the `id` of the activity or of the entry;
   the `id`s are created with `crypto.randomUUID()`, so they do not repeat across the two lists).
4. `confirmExtraDelete` reads the day shown, saves it again without that entry
   and moves the focus to the panel title (`#extra-title`), because the card no longer exists.
5. `confirmActivityDelete` does the same for an activity, but reads and saves again the day it
   starts on (`event.start.slice(0, 10)`), which for an activity past midnight is the day before
   the one shown; the focus moves to the activities panel title (`#activities-title`).

**Notes**
- `afterNextRender` waits for Angular to redraw the card before moving the focus:
  until then the button to reach does not exist yet. Outside the `constructor`
  it needs the `Injector`, which the class obtains with `inject(Injector)`.
- The titles of the two panels (`#extra-title`, `#activities-title`) have `tabindex="-1"`:
  they can receive the focus from the code, but not from the Tab key, so normal navigation does not change.
- `saveDay` replaces the whole day (block 6.6 of `StorageService`): `...current`
  also copies the part that does not change (the `timeline` when an entry is deleted, the `extra`
  when an activity is deleted), so nothing is lost. The tests
  "deletes an extra entry from its card and keeps the timed activities" and
  "deletes an activity from its card and keeps the extra entries" watch this.
- An activity past midnight is saved only once, on the day it starts: deleted from
  either of the two days, it disappears from both. The test
  "deletes an activity past midnight from the card of the following day" watches this.
- Accessibility: "Delete" is described by the card header (`aria-describedby`: the title
  for the entries, title and time for the activities), so the screen reader says which item it
  is about; "Cancel" is described by the confirmation question.
- There is no need to update the lists by hand: `timeline` and `extra` (4.4) read the data through signals.
