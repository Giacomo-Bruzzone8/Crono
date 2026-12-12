import { Component, ElementRef, HostListener, ViewChild, computed, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { formatDate } from '../../functions/date-utils';
import { NonTimelineEvent } from '../../models/calendar-event.model';
import { StorageService } from '../../services/storage.service';

// Campi del form che alcuni tipi di voce rendono obbligatori.
type RequiredField = 'note' | 'amount' | 'category' | 'message';

// Campi obbligatori per ciascun tipo di voce: unica fonte di verità per la validazione.
const REQUIRED_BY_TYPE: Record<NonTimelineEvent['type'], readonly RequiredField[]> = {
  Memo: ['note'],
  Expense: ['amount', 'category'],
  Income: ['amount', 'category'],
  Reminder: ['message'],
};

// Tutti i campi che almeno un tipo rende obbligatori, ricavati da `REQUIRED_BY_TYPE`.
const REQUIRED_FIELDS = Object.values(REQUIRED_BY_TYPE).flat();

@Component({
  selector: 'app-day-extra-editor',
  imports: [ReactiveFormsModule, TranslateModule],
  templateUrl: './day-extra-editor.html',
  styleUrl: './day-extra-editor.scss',
})
export class DayExtraEditor {
  private readonly storage = inject(StorageService);
  readonly date = input.required<Date>();
  readonly closed = output<void>();

  readonly dateKey = computed(() => formatDate(this.date()));
  readonly types = Object.keys(REQUIRED_BY_TYPE) as NonTimelineEvent['type'][];

  readonly form = new FormGroup({
    type: new FormControl<NonTimelineEvent['type']>('Memo', { nonNullable: true }),
    note: new FormControl('', { nonNullable: true }),
    amount: new FormControl<number | null>(null),
    category: new FormControl('', { nonNullable: true }),
    message: new FormControl('', { nonNullable: true }),
    time: new FormControl('', { nonNullable: true }),
  });

  readonly selectedType = signal<NonTimelineEvent['type']>('Memo');
  readonly editingExtra = signal<NonTimelineEvent | null>(null);
  readonly invalidFields = signal(false);
  readonly savedMessage = signal<string | null>(null);

  // Mostra i campi del tipo scelto e ne aggiorna le regole di validazione.
  // Appena si modifica un campo, nasconde i messaggi dell'ultimo salvataggio.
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

  // Tiene il Tab dentro la finestra: dall'ultimo elemento si torna al primo e viceversa.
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

  // All'apertura il focus va sul pulsante di chiusura.
  @ViewChild('closeButton') private closeButton?: ElementRef<HTMLButtonElement>;
  ngAfterViewInit(): void
  {
    this.closeButton?.nativeElement.focus();
  }

  // Chiude la finestra: pulsante ×, tasto Esc o clic sullo sfondo.
  @HostListener('document:keydown.escape')
  close(): void
  {
    this.closed.emit();
  }

  // Svuota il form ed esce dalla modifica, tenendo il tipo scelto.
  resetForm(): void
  {
    this.editingExtra.set(null);
    this.invalidFields.set(false);
    this.form.reset({ type: this.form.controls.type.value });
  }

  // Aggiunge la voce, o sostituisce quella in modifica, lasciando invariate le attività con orario.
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
    this.resetForm();
    this.savedMessage.set(editing ? 'DayExtraEditor.Updated' : 'DayExtraEditor.Added');
    setTimeout(() => this.savedMessage.set(null), 2500);
  }

  // Trasforma i valori del form nella voce del tipo scelto; i campi facoltativi vuoti non vengono salvati.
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

  // Applica le regole del tipo scelto: obbligatori i suoi campi, liberi gli altri.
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
}
