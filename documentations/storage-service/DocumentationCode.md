# StorageService — code documentation

## 1. The service at a glance

Keeps the user's days, with their activities, and shares them with the whole app.
It is a single Angular service for the whole application: the calendar, the day page,
the two editing windows (activities and other information) and the home page receive
the same instance and see the same data.
The days are kept in a signal, indexed by date (`YYYY-MM-DD`): the components
read them and Angular updates the page when they change.
The data survives a reload because it is saved in the browser's `localStorage`,
a small storage tied to the site that holds only text: at every save all the days
are turned into JSON text and written under a single key; at startup the text is
read again and turned back into objects.
On the first visit, or if the saved text cannot be read, the app starts without days.
The days change only through `saveDay`, which replaces the whole day: adding,
editing and deleting an activity or an entry all go through it.
The data stays in the user's browser: it is not sent to any server.

## 2. Libraries and imports

### Angular — `@angular/core`
| Import | What it is used for here |
|---|---|
| `Injectable` | Declares the class as a service; with `providedIn: 'root'` Angular creates a single instance for the whole app. |
| `signal` | Holds the days (`daysState`) and notifies the components when they change. |

### Project files
| Import | From | What it is used for here |
|---|---|---|
| `DayDetail` | `models/calendar-event.model` | Type of a day: date, timed activities (`timeline`) and other information (`extra`). |
| `parseDate` | `functions/date-utils` | Checks that the date of a day is in the `YYYY-MM-DD` format and real, before saving it. |

## 3. Code blocks

### 6.1 — STORAGE_KEY

```ts
const STORAGE_KEY = 'crono-days';
```

**Purpose**
It is the key under which the days are saved in `localStorage`: the name of the
"drawer" that holds all the user's data.

**When it is called**
It is a constant outside the class: `loadDays` (6.2) uses it to read and `saveDay` (6.6)
to write.

**How it works**
Written only once, it guarantees that reading and writing use the same drawer:
a typo in one of the two places would save the data in one place and look for it
in another.

**Notes**
- Changing its value is the same as losing the data: the user's browser still keeps
  the old drawer, but the app would no longer look for it. The test
  `starts without days when the saved text is unreadable` in `storage.service.spec.ts`
  writes the key in full precisely to notice an unintended change.
- The name has the project prefix because `localStorage` is shared by everything
  running on the same address (for example `localhost:4200` during development).

### 6.2 — loadDays()

```ts
function loadDays(): Record<string, DayDetail> {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === null ? {} : JSON.parse(saved);
  } catch {
    return {};
  }
}
```

**Purpose**
Retrieves the days saved in the browser, to find them again after a page reload.

**When it is called**
Only once, when Angular creates the service at app startup: it provides the initial
value of `daysState` (6.3).

**How it works**
1. `localStorage.getItem` reads the text saved under `STORAGE_KEY` (6.1); if the drawer
   has never been filled it returns `null`.
2. With `null`, that is on the first visit, it returns `{}`: an object without days.
3. Otherwise `JSON.parse` turns the text back into the object with the days,
   indexed by date.
4. If something goes wrong (damaged text, a browser that blocks `localStorage`)
   the error ends up in the `catch`, which returns `{}`: the app starts empty instead
   of stopping.

**Notes**
- It is a function outside the class because it is needed before the service exists:
  it gives the signal its initial value.
- `JSON.parse` does not check the shape of the data: TypeScript trusts that the text
  really contains `DayDetail` objects. Since the text is written only by `saveDay` (6.6),
  a full check would be a complication for an unlikely case.
- With unreadable text, the next save replaces it: the damaged data is lost, but it
  was already unusable.

### 6.3 — daysState

```ts
private readonly daysState = signal<Record<string, DayDetail>>(loadDays());
```

**Purpose**
Holds all the user's days while the app is open: it is the single source of data
for all the components.

**When it is called**
It receives its initial value from `loadDays` (6.2) when Angular creates the service.
`days` (6.4) and `getDay` (6.5) read it; only `saveDay` (6.6) changes it.

**How it works**
It is a signal holding an object: each key is a date (`YYYY-MM-DD`) and its value
is the `DayDetail` of that day. Indexing by date makes it possible to find a day
at once, without going through a list.

**Notes**
- It is `private`: it cannot be changed from outside, so every change goes through
  `saveDay`, which checks the date and saves to `localStorage`.
- A day without activities can remain with an empty `timeline`: this happens when
  all its activities are deleted.

### 6.4 — days

```ts
readonly days = this.daysState.asReadonly();
```

**Purpose**
Exposes the days to the components as read-only.

**When it is called**
It is read by the calendar, to mark the days with content, and by the day page,
to find the activities of a day including those that started the day before.

**How it works**
`asReadonly()` creates a version of the signal that can be read but not changed:
the components see every change of `daysState` (6.3) and Angular recalculates their
`computed` values, but they cannot call `set` or `update`.

**Notes**
- It is for whoever needs several days together; for a single one `getDay` (6.5)
  is enough.

### 6.5 — getDay()

```ts
getDay(date: string): DayDetail | null {
  return this.daysState()[date] ?? null;
}
```

**Purpose**
Returns the day of a date, if it exists.

**When it is called**
By the home page, for today's activities; by the day page, for the other information
(`extra`, 4.4) and before deleting an activity or an entry (4.11); by the activity and
extra windows, before saving (`save()`, 5.7 and 7.6).

**How it works**
It looks for the date among the keys of `daysState` (6.3); if it is not there, `?? null`
returns `null` instead of `undefined`, so the caller has a single "missing day" case.

**Notes**
- Since it reads the signal, a `computed` that uses it is recalculated when the days
  change.
- The returned day is the one kept in the service: whoever receives it must not
  change it directly, but pass a new one to `saveDay` (6.6).

### 6.6 — saveDay()

```ts
saveDay(day: DayDetail): void {
  if (!parseDate(day.date)) throw new Error('La data della giornata deve essere YYYY-MM-DD.');
  const savedDay = structuredClone(day);
  this.daysState.update(days => ({ ...days, [savedDay.date]: savedDay }));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(this.daysState()));
}
```

**Purpose**
Saves a day, replacing the one with the same date or adding it if it was not there.
It is the only place where the days change.

**When it is called**
By the activity and extra windows, in `save()` (5.7 and 7.6), to add or
edit; by the day page, in `confirmActivityDelete()` and `confirmExtraDelete()`
(4.11), to delete.

**How it works**
1. `parseDate` checks the date: if it is not valid it throws an error and saves nothing,
   so no wrong key gets into the data.
2. `structuredClone` makes a full copy of the day: later changes to the original object,
   made by whoever passed it, do not affect the saved data.
3. `update` creates a new object with all the days and, under its date, the new day;
   Angular notifies the components that read the days.
4. `localStorage.setItem` turns all the days into JSON text and writes it under
   `STORAGE_KEY` (6.1), replacing the previous text.

**Notes**
- It receives the whole day and does not know what changed: adding, editing and
  deleting an activity are prepared by the caller. This is fine for the browser,
  where the drawer is rewritten in full anyway; with a database, one operation per
  activity, identified by its `id`, will be needed instead.
- If the browser refuses the write (full or blocked storage), `setItem` throws
  an error: a case considered unlikely and not handled.
