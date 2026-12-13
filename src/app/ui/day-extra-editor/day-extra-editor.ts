import { Component, ElementRef, HostListener, Injector, ViewChild, afterNextRender, computed, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { formatDate } from '../../functions/date-utils';
import { Expense, Income, NonTimelineEvent } from '../../models/calendar-event.model';
import { extraAmount, extraDetails } from '../../functions/event-presentation';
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
  // SERVIZI
  // Legge e salva le giornate nel browser.
  private readonly storage = inject(StorageService);
  // Serve ad afterNextRender per spostare il focus dopo che la pagina è stata aggiornata.
  private readonly injector = inject(Injector);
  // Fornisce la lingua attuale per scrivere gli importi nel suo formato.
  private readonly translate = inject(TranslateService);

  // COMUNICAZIONE CON LA PAGINA DEL GIORNO
  // Giorno mostrato dalla pagina che apre la finestra.
  readonly date = input.required<Date>();
  // Voce da modificare, se la finestra è aperta dal pulsante "Modifica" di una card; null per aggiungere.
  readonly item = input<NonTimelineEvent | null>(null);
  // Avvisa la pagina che la finestra va chiusa.
  readonly closed = output<void>();

  // DATI DEL GIORNO
  // Data come testo YYYY-MM-DD: è la chiave con cui il giorno è salvato.
  readonly dateKey = computed(() => formatDate(this.date()));
  // Voci senza orario del giorno; si aggiorna da sola a ogni salvataggio o eliminazione.
  readonly extra = computed(() => this.storage.getDay(this.dateKey())?.extra ?? []);
  // Dettagli di una voce da mostrare nella card (funzione condivisa con la pagina del giorno).
  readonly details = extraDetails;
  // Tipi di voce del menu, ricavati da REQUIRED_BY_TYPE: sono scritti in un solo posto.
  readonly types = Object.keys(REQUIRED_BY_TYPE) as NonTimelineEvent['type'][];

  // FORM
  // Un campo per ogni proprietà delle voci; le regole di validazione le applica updateRequiredFields (7.13).
  readonly form = new FormGroup({
    type: new FormControl<NonTimelineEvent['type']>('Memo', { nonNullable: true }),
    note: new FormControl('', { nonNullable: true }),
    amount: new FormControl<number | null>(null),
    category: new FormControl('', { nonNullable: true }),
    message: new FormControl('', { nonNullable: true }),
    time: new FormControl('', { nonNullable: true }),
  });

  // STATO DELLA FINESTRA
  // Tipo scelto nel menu: decide quali campi mostrare.
  readonly selectedType = signal<NonTimelineEvent['type']>('Memo');
  // Voce in modifica; null quando si aggiunge una voce nuova.
  readonly editingExtra = signal<NonTimelineEvent | null>(null);
  // Voce di cui si sta chiedendo la conferma di eliminazione; null se nessuna.
  readonly pendingDelete = signal<NonTimelineEvent | null>(null);
  // true quando un salvataggio è stato bloccato da campi non validi: mostra l'errore.
  readonly invalidFields = signal(false);
  // Chiave della traduzione del messaggio di conferma ("Voce aggiunta" / "Voce modificata"); null se nascosto.
  readonly savedMessage = signal<string | null>(null);

  // 7.1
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

  // 7.2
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

  // 7.3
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

  // 7.4
  @HostListener('document:keydown.escape')
  close(): void
  {
    this.closed.emit();
  }

  // 7.5
  resetForm(): void
  {
    this.editingExtra.set(null);
    this.invalidFields.set(false);
    this.form.reset({ type: this.form.controls.type.value });
  }

  // 7.6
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

  // 7.7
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

  // 7.8
  edit(item: NonTimelineEvent): void
  {
    this.resetForm();
    this.pendingDelete.set(null);
    this.editingExtra.set(item);
    this.form.patchValue(item);
  }

  // 7.9
  requestDelete(item: NonTimelineEvent): void
  {
    this.resetForm();
    this.pendingDelete.set(item);
    afterNextRender(() => document.querySelector<HTMLElement>('.cancel-delete')?.focus(), { injector: this.injector });
  }

  // 7.10
  cancelDelete(click: Event): void
  {
    const item = (click.currentTarget as HTMLElement).closest('li');
    this.pendingDelete.set(null);
    afterNextRender(() => item?.querySelector<HTMLElement>('.request-delete')?.focus(), { injector: this.injector });
  }

  // 7.11
  confirmDelete(item: NonTimelineEvent): void
  {
    const current = this.storage.getDay(this.dateKey());
    if (current) {
      this.storage.saveDay({ ...current, extra: current.extra.filter(extra => extra.id !== item.id) });
    }
    this.pendingDelete.set(null);
    afterNextRender(() => document.querySelector<HTMLElement>('.recorded-title')?.focus(), { injector: this.injector });
  }

  // 7.12
  amountLabel(item: Expense | Income): string
  {
    return extraAmount(item, this.translate.getCurrentLang() || 'en');
  }

  // 7.13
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
