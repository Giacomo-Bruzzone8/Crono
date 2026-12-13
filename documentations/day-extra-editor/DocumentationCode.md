# DayExtraEditor — code documentation

## 1. The component at a glance

Modal window that the day detail page (`DayDetail`) opens with the
"Expenses, notes and other info" button, next to the timed activities one.
It lets the user add, edit and delete the entries without a time of that day:
notes, expenses, incomes and reminders.
Each type has its own fields; before saving, it checks the required ones of the chosen type
and, for expenses and incomes, that the amount is greater than zero.
The entries appear in the "Recorded entries" list as cards with the icon of their type
and, for expenses and incomes, the amount with its sign.
Saving or deleting an entry changes only the list of the entries without a time:
the timed activities of the day stay unchanged.
Data is read and saved through `StorageService`.
It has the same look and behaviour as `DayActivityEditor` and is designed
to be usable with the keyboard and with a screen reader.

## 2. Libraries and imports

### Angular — `@angular/core`
| Import | What it is used for here |
|---|---|
| `Component` | Declares the class as an Angular component (selector, template, styles). |
| `input`, `output` | Receive from the page that opens the window the day (`date`) and the entry to edit, if any (`item`), and notify it of the closing (`closed`). |
| `signal`, `computed` | Reactive state of the window and values derived from the date (e.g. `dateKey`, `extra`). |
| `inject` | Obtains the required services (`StorageService`, `Injector`, `TranslateService`). |
| `Injector` | Needed by `afterNextRender` when it is called inside a method. |
| `afterNextRender` | Runs code after Angular has updated the page (focus management). |
| `ViewChild`, `ElementRef` | Reach the close button in the template to give it focus. |
| `HostListener` | Closes the window when Esc is pressed. |

### Angular — `@angular/core/rxjs-interop`
| Import | What it is used for here |
|---|---|
| `takeUntilDestroyed` | Stops listening to the form when the window is closed, avoiding wasted memory. |

### Angular — `@angular/forms`
| Import | What it is used for here |
|---|---|
| `FormGroup`, `FormControl` | Build the typed form with all the fields of the entries. |
| `Validators` | Validation rules (required fields, non-empty text, amount greater than zero). |
| `ReactiveFormsModule` | Connects the TypeScript form to the HTML fields (`formGroup`, `formControlName`). |

### Translations — `@ngx-translate/core`
| Import | What it is used for here |
|---|---|
| `TranslateModule` | Makes the `translate` pipe available in the template for the Italian and English texts. |
| `TranslateService` | Provides the current language, to write the amounts in its format (`amountLabel`). |

### Project files
| Import | From | What it is used for here |
|---|---|---|
| `formatDate` | `functions/date-utils` | Turns a `Date` into the `YYYY-MM-DD` text used as the day key. |
| `NonTimelineEvent`, `Expense`, `Income` | `models/calendar-event.model` | Types of the entries without a time; `Expense` and `Income` are the entries with an amount. |
| `extraAmount`, `extraDetails` | `functions/event-presentation` | Signed amount and details of an entry, shared with the day detail page. |
| `StorageService` | `services/storage.service` | Reads and saves the days with their entries. |

## 3. Code blocks

### 7.1 — constructor()

```ts
constructor()
{
  this.form.controls.type.valueChanges.pipe(takeUntilDestroyed()).subscribe(type => {
    this.selectedType.set(type);
    this.updateRequiredFields(type);
  });
  this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
    this.invalidFields.set(false);
    this.savedMessage.set(null);
  });
  this.updateRequiredFields(this.form.controls.type.value);
}
```

**Purpose**
Sets up the automatic behaviours of the window as soon as it is created:
it reacts to the change of the entry type, hides the messages when the user
edits a field and applies straight away the rules of the initial type.

**When it is called**
Only once, by Angular, when the day detail page opens the window.

**How it works**
1. **Change of the entry type**
   `form.controls.type.valueChanges` emits a value every time the type
   drop-down changes. On every change:
   - `selectedType` is updated, and the template shows the fields of that type;
   - `updateRequiredFields(type)` (7.13) makes required the fields listed in `REQUIRED_BY_TYPE`.
2. **Change of any field**
   `form.valueChanges` emits on every change of the form: `invalidFields` goes back to `false`
   and `savedMessage` to `null`, so the error and the save notice disappear
   as soon as the user types.
3. **Rules of the initial type**
   The last line applies straight away the rules of the type the form starts with:
   without it the required fields of the first type would not be required
   until the user changes type.

**Notes**
- `takeUntilDestroyed()` automatically stops listeners 1 and 2
  when the window is closed, so they do not stay active in memory.
- Unlike the constructor of `DayActivityEditor` (5.1) there is no `effect` on the day:
  the form does not depend on the date (there are no times to preset),
  so the initial rules are applied directly in point 3.

### 7.2 — trapFocus(event)

```ts
trapFocus(event: Event): void
{
  const window = event.currentTarget as HTMLElement;
  const focusable = window.querySelectorAll<HTMLElement>('button, input, select, textarea');
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const shift = (event as KeyboardEvent).shiftKey;
  if (!shift && document.activeElement === last) { first.focus(); event.preventDefault(); }
  if (shift && document.activeElement === first) { last.focus(); event.preventDefault(); }
}
```

**Purpose**
Keeps the focus inside the window while it is open: Tab on the last element
goes back to the first, Shift+Tab on the first goes to the last. This way screen reader
or keyboard-only users do not leave the window without noticing.

**When it is called**
From the template, on the `<section role="dialog">`: `(keydown.tab)` and `(keydown.shift.tab)`.

**How it works**
1. It collects the elements reachable with Tab inside the window
   (`button, input, select, textarea`), in page order.
2. Going forward from the last one, the focus moves to the first; going backward
   from the first one, it moves to the last.
3. `event.preventDefault()` blocks the normal Tab movement,
   which would bring the focus to the page underneath.

**Notes**
- Identical to `DayActivityEditor` (5.2), where every line is explained in detail.

### 7.3 — ngOnInit() + @ViewChild closeButton + ngAfterViewInit()

```ts
ngOnInit(): void
{
  const item = this.item();
  if (item) this.edit(item);
}

@ViewChild('closeButton') private closeButton?: ElementRef<HTMLButtonElement>;
ngAfterViewInit(): void
{
  this.closeButton?.nativeElement.focus();
}
```

**Purpose**
Prepares the window as soon as it opens: if the page passed it an entry to edit,
it loads it into the form; then it moves the focus to the close button (the X),
so keyboard or screen reader users find themselves inside the window straight away.

**When it is called**
By Angular, only once each: `ngOnInit` as soon as the inputs are available,
`ngAfterViewInit` as soon as the template of the window has been drawn.

**How it works**
1. `ngOnInit` reads the `item` input: if there is an entry, `edit` (7.8) loads it into the form
   and the window starts in "Edit entry" mode; if it is `null`, it starts empty, in "Add entry" mode.
2. `@ViewChild('closeButton')` finds in the template the button marked with `#closeButton`.
3. In `ngAfterViewInit` the button is already in the page and receives the focus.

**Notes**
- The entry is loaded in `ngOnInit` and not in the `constructor`, because in the `constructor`
  the inputs are not available yet.
- The focus part is identical to `DayActivityEditor` (5.3), which explains why
  it cannot be given in the `constructor`.

### 7.4 — close()

```ts
@HostListener('document:keydown.escape')
close(): void
{
  this.closed.emit();
}
```

**Purpose**
Asks the day detail page to close the window:
the window does not close by itself, it notifies the page, which removes it.

**When it is called**
- click on the close button (the X);
- click on the semi-transparent background (`.editor-overlay`);
- Esc key, thanks to `@HostListener('document:keydown.escape')`;
- click on "Cancel", which replaces "Clear form" in "Edit entry" mode;
- from `save` (7.6), after saving an edit.

**How it works**
1. `this.closed.emit()` sends the `closed` output event to the day detail page.
2. The page receives it with `(closed)="closeExtraEditor()"` (block 4.7 of `DayDetail`):
   it sets `extraEditorOpen` to `false`, so the window is removed,
   and brings the focus back to the "Expenses, notes and other info" button.

**Notes**
- A click inside the window does not close it, because the `<section>` stops the click
  with `$event.stopPropagation()` before it reaches the background.
- Identical to `DayActivityEditor` (5.4).

### 7.5 — resetForm()

```ts
resetForm(): void
{
  this.editingExtra.set(null);
  this.invalidFields.set(false);
  this.form.reset({ type: this.form.controls.type.value });
}
```

**Purpose**
Empties the form and leaves the editing mode, keeping the current type selected.

**When it is called**
- from the template, with the "Clear form" button;
- from `save` (7.6), after every successful save;
- from `edit` (7.8) and `requestDelete` (7.9), before loading an entry or asking for confirmation.

**How it works**
1. `editingExtra` goes back to `null`: the form returns to "Add entry" mode.
2. `invalidFields` goes back to `false`, hiding any error.
3. `form.reset({ type: … })` empties all the fields, but puts back in the type
   the value it had: whoever enters several expenses in a row does not have to choose it every time.

**Notes**
- Different from `DayActivityEditor` (5.8), which always goes back to the default type
  and sets the current time as start: here there are no times.

### 7.6 — save()

```ts
save(): void
{
  if (this.form.invalid) {
    this.form.markAllAsTouched();
    this.invalidFields.set(true);
    return;
  }

  const day = this.dateKey();
  const current = this.storage.getDay(day);
  const editing = this.editingExtra();
  const extra = this.toExtra();
  const list = editing
    ? (current?.extra ?? []).map(item => item.id === editing.id ? extra : item)
    : [...(current?.extra ?? []), extra];

  this.storage.saveDay({
    id: current?.id ?? `day-${day}`,
    date: day,
    timeline: current?.timeline ?? [],
    extra: list,
  });
  if (editing) {
    this.close();
    return;
  }
  this.resetForm();
  this.savedMessage.set('DayExtraEditor.Added');
  setTimeout(() => this.savedMessage.set(null), 2500);
}
```

**Purpose**
Adds a new entry to the day, or replaces the one being edited,
leaving the timed activities unchanged.

**When it is called**
From the template, when the form is submitted (`(ngSubmit)="save()"`), that is with the "Save" button
or by pressing Enter in a field.

**How it works**
1. **Field check**
   If the form is not valid (required fields empty or amount not greater than zero),
   `markAllAsTouched()` marks the fields as visited, `invalidFields` shows
   the error and the save stops.
2. **New list of entries**
   `getDay` reads the current day (or `null`, if it does not exist yet) and `toExtra` (7.7)
   builds the entry from the form. Then:
   - when editing, `map` creates a list equal to the previous one in which the entry
     with the same `id` is replaced by the new one;
   - otherwise the new entry is added at the end of the list.
3. **Saving the day**
   `saveDay` receives the whole day: same `id` (or a new one, `day-YYYY-MM-DD`),
   same date, the previous `timeline` as it is and the new list of entries.
4. **Conclusion**
   - after an edit, `close` (7.4) asks the page to close the window:
     the edit starts from a card and goes back there;
   - after an addition, the form is emptied (`resetForm`, 7.5) and `savedMessage` shows
     "Entry added", which disappears by itself after a few seconds: the window stays open
     to enter more entries.

**Notes**
- `saveDay` replaces the whole day (block 6.6 of `StorageService`):
  this is why the `timeline` must be copied over, otherwise the timed activities would be lost.
  The test "adds an entry without touching the timed activities" watches exactly this point.
- Entries are recognised by their `id`, not by the object: `saveDay` saves a copy of the
  day, so after a save the objects change, while the `id` stays the same.
- Compared with `DayActivityEditor` (5.9) there are no checks on times and overlaps,
  and the entries stay in the order they were added.

### 7.7 — toExtra()

```ts
private toExtra(): NonTimelineEvent
{
  const value = this.form.getRawValue();
  const id = this.editingExtra()?.id ?? crypto.randomUUID();
  const note = value.note.trim();
  switch (value.type) {
    case 'Memo': return { id, type: 'Memo', note };
    case 'Expense':
    case 'Income': return { id, type: value.type, amount: value.amount ?? 0, category: value.category.trim() };
    case 'Reminder': return { id, type: 'Reminder', message: value.message.trim(),
      ...(value.time ? { time: value.time } : {}), ...(note ? { note } : {}) };
  }
}
```

**Purpose**
Turns the values of the form into the entry of the chosen type, ready to be saved.

**When it is called**
Only from inside the component (`private`): from `save` (7.6).

**How it works**
1. `getRawValue()` reads all the values of the form.
2. The `id` is the one of the entry being edited or, for a new entry,
   a unique code created with `crypto.randomUUID()`.
3. The `switch` builds the object with only the fields of the chosen type, with the spaces
   at the beginning and end removed (`trim`).
4. For the reminder, time and note are added only if filled in: `...(condition ? { field } : {})`
   inserts the field or nothing.

**Notes**
- `value.amount ?? 0` is only for TypeScript, which sees the amount as possibly `null`:
  the validator of 7.13 already guarantees that it is present and greater than zero.
- The fields of the other types left in the form do not end up in the saved entry.
- Same pattern as `DayActivityEditor` (5.15).

### 7.8 — edit(item)

```ts
edit(item: NonTimelineEvent): void
{
  this.resetForm();
  this.pendingDelete.set(null);
  this.editingExtra.set(item);
  this.form.patchValue(item);
}
```

**Purpose**
Loads a recorded entry into the form, to edit it.

**When it is called**
From the template, with the "Edit entry" button of each card of the "Recorded entries" list.

**How it works**
1. `resetForm()` (7.5) empties the form, so no values of another entry are left.
2. `pendingDelete` goes back to `null`, closing any delete confirmation.
3. `editingExtra` remembers the entry: the form title becomes "Edit entry"
   and `save` (7.6) will replace it instead of adding a new one.
4. `form.patchValue(item)` copies the values of the entry into the fields.

**Notes**
- `patchValue` copies only the properties that have a field with the same name
  (`type`, `note`, `amount`, `category`, `message`, `time`) and ignores the others, such as `id`.
  This is why the `switch` of `DayActivityEditor` (5.7) is not needed: the names of the model
  and of the form are the same.
- Copying `type` triggers the listener of 7.1: the template shows the right fields
  and the validation rules are updated.

### 7.9 — requestDelete(item)

```ts
requestDelete(item: NonTimelineEvent): void
{
  this.resetForm();
  this.pendingDelete.set(item);
  afterNextRender(() => document.querySelector<HTMLElement>('.cancel-delete')?.focus(), { injector: this.injector });
}
```

**Purpose**
Asks for confirmation before deleting an entry, instead of deleting it straight away.

**When it is called**
From the template, with the "Delete" button of each card.

**How it works**
1. `resetForm()` (7.5) leaves any editing in progress.
2. `pendingDelete` remembers the entry: in its card the template shows the question
   "Delete this entry?" with the "Confirm" and "Cancel" buttons.
3. `afterNextRender` waits for Angular to draw the question,
   then moves the focus to "Cancel".

**Notes**
- The focus goes to "Cancel", the harmless choice: whoever presses Enter by mistake
  does not lose the entry.
- The card being confirmed is recognised by comparing the `id`s (`pendingDelete()?.id === item.id`),
  for the same reason explained in 7.6.
- Works the same as `DayActivityEditor` (5.11).

### 7.10 — cancelDelete(click)

```ts
cancelDelete(click: Event): void
{
  const item = (click.currentTarget as HTMLElement).closest('li');
  this.pendingDelete.set(null);
  afterNextRender(() => item?.querySelector<HTMLElement>('.request-delete')?.focus(), { injector: this.injector });
}
```

**Purpose**
Cancels the deletion and brings the focus back to the "Delete" button of the same entry.

**When it is called**
From the template, with the "Cancel" button of the confirmation question.

**How it works**
1. `closest('li')` finds the card that contains the pressed button.
2. `pendingDelete` goes back to `null`: the card shows "Edit entry" and "Delete" again.
3. After the new drawing, the focus goes to the "Delete" button of that card.

**Notes**
- Without point 3 the focus would be lost, because the "Cancel" button disappears.
- Identical to `DayActivityEditor` (5.10).

### 7.11 — confirmDelete(item)

```ts
confirmDelete(item: NonTimelineEvent): void
{
  const current = this.storage.getDay(this.dateKey());
  if (current) {
    this.storage.saveDay({ ...current, extra: current.extra.filter(extra => extra.id !== item.id) });
  }
  this.pendingDelete.set(null);
  afterNextRender(() => document.querySelector<HTMLElement>('.recorded-title')?.focus(), { injector: this.injector });
}
```

**Purpose**
Deletes the confirmed entry, leaving the timed activities unchanged.

**When it is called**
From the template, with the "Confirm" button of the confirmation question.

**How it works**
1. `getDay` reads the current day.
2. `{ ...current, extra: … }` copies the day as it is (`id`, date and `timeline`)
   and replaces only the list of entries, from which `filter` removes the one with the same `id`.
3. `saveDay` saves the day and the list updates by itself through signals.
4. `pendingDelete` goes back to `null` and the focus goes to the "Recorded entries" title.

**Notes**
- The focus goes to the title because the deleted card, with its buttons, no longer exists.
  The title has `tabindex="-1"`: it can receive the focus from the code without entering
  the Tab sequence.
- The test "deletes an entry and keeps the timed activities" watches that the `timeline` stays intact.
- Compared with `DayActivityEditor` (5.12) the entry is found by `id` instead of with `indexOf`.

### 7.12 — amountLabel(item)

```ts
amountLabel(item: Expense | Income): string
{
  return extraAmount(item, this.translate.getCurrentLang() || 'en');
}
```

**Purpose**
Returns the amount to show in the card of an expense or an income
(e.g. "− 12,50 €" in Italian, "+ €50.00" in English).

**When it is called**
From the template, in the cards of the "Recorded entries" list, only for expenses and incomes.

**How it works**
1. `translate.getCurrentLang()` gives the current language of the app; if it is not
   set yet, English is used.
2. `extraAmount` (from `functions/event-presentation`) writes the amount in euros in the format
   of that language, with the sign − for expenses and + for incomes.

**Notes**
- The same `extraAmount` function writes the amounts in the day detail page:
  window and page show them the same way.
- The language is read when drawing and changes are not listened to: while
  the window is open, the background covers the language selector, so it cannot change.

### 7.13 — updateRequiredFields(type)

```ts
private updateRequiredFields(type: NonTimelineEvent['type']): void
{
  const required = REQUIRED_BY_TYPE[type];

  for (const field of REQUIRED_FIELDS)
  {
    const control = this.form.controls[field];
    const rules = field === 'amount'
      ? [Validators.required, Validators.min(0.01)]
      : [Validators.required, Validators.pattern(/\S/)];
    control.setValidators(required.includes(field) ? rules : []);
    control.updateValueAndValidity({ emitEvent: false });
  }
}
```

It uses the constants at the top of the file:

```ts
type RequiredField = 'note' | 'amount' | 'category' | 'message';

const REQUIRED_BY_TYPE: Record<NonTimelineEvent['type'], readonly RequiredField[]> = {
  Memo: ['note'],
  Expense: ['amount', 'category'],
  Income: ['amount', 'category'],
  Reminder: ['message'],
};

const REQUIRED_FIELDS = Object.values(REQUIRED_BY_TYPE).flat();
```

**Purpose**
Applies the validation rules of the chosen type: it makes its fields required
and leaves all the others free.

**When it is called**
Only from inside the component (`private`): from the `constructor` (7.1), when the window
opens and on every change of the entry type.

**How it works**
1. `REQUIRED_BY_TYPE[type]` returns the required fields of the type
   (e.g. for `Expense`: amount and category).
2. The loop goes through all the fields that at least one type makes required (`REQUIRED_FIELDS`).
3. The rules depend on the field:
   - `amount`: present (`required`) and greater than zero (`min(0.01)`);
   - the texts: present and with at least one character that is not a space (`pattern(/\S/)`).
4. `setValidators` applies the rules if the field is required for the type,
   otherwise it removes them (`[]`).
5. `updateValueAndValidity` recalculates the validity of the field straight away;
   `emitEvent: false` avoids triggering the form listeners (7.1).

**Notes**
- Project convention: the rules live only here and in `REQUIRED_BY_TYPE`.
  In the HTML the required fields only have `aria-required="true"`, which must match
  these rules; the amount field has no `min` attribute, which Angular would turn
  into a validator hidden in the HTML.
- The note is required for `Memo` and optional for `Reminder`: it is the same field,
  and the template announces it as required only for `Memo`.
- The test "does not save an expense without a positive amount" watches the amount rule.
- Same pattern as `DayActivityEditor` (5.13), with the amount rule in addition.
