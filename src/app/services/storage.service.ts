import { Injectable, signal } from '@angular/core';
import { DayDetail } from '../models/calendar-event.model';
import { parseDate } from '../functions/date-utils';

// Chiave del cassetto del localStorage che contiene tutte le giornate.
const STORAGE_KEY = 'crono-days';

// Legge le giornate salvate nel localStorage; se il cassetto è vuoto o illeggibile parte senza giornate.
function loadDays(): Record<string, DayDetail> {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === null ? {} : JSON.parse(saved);
  } catch {
    return {};
  }
}

@Injectable({ providedIn: 'root' })
export class StorageService {
  // Stato in memoria condiviso per tutta l'applicazione.
  private readonly daysState = signal<Record<string, DayDetail>>(loadDays());
  readonly days = this.daysState.asReadonly();

  getDay(date: string): DayDetail | null {
    return this.daysState()[date] ?? null;
  }

  saveDay(day: DayDetail): void {
    if (!parseDate(day.date)) throw new Error('La data della giornata deve essere YYYY-MM-DD.');
    const savedDay = structuredClone(day);
    this.daysState.update(days => ({ ...days, [savedDay.date]: savedDay }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.daysState()));
  }
}
