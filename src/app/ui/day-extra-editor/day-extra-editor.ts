import { Component, ElementRef, HostListener, ViewChild, computed, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { formatDate } from '../../functions/date-utils';
import { NonTimelineEvent } from '../../models/calendar-event.model';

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

  // Mostra i campi del tipo scelto e ne aggiorna le regole di validazione.
  constructor()
  {
    this.form.controls.type.valueChanges.pipe(takeUntilDestroyed()).subscribe(type => {
      this.selectedType.set(type);
      this.updateRequiredFields(type);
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
