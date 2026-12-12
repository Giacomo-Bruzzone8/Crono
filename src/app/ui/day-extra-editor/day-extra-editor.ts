import { Component, ElementRef, HostListener, ViewChild, computed, input, output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { formatDate } from '../../functions/date-utils';

@Component({
  selector: 'app-day-extra-editor',
  imports: [TranslateModule],
  templateUrl: './day-extra-editor.html',
  styleUrl: './day-extra-editor.scss',
})
export class DayExtraEditor {
  readonly date = input.required<Date>();
  readonly closed = output<void>();

  readonly dateKey = computed(() => formatDate(this.date()));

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
}
