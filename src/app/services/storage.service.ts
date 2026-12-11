import { Injectable, signal } from '@angular/core';
import { DayDetail } from '../models/calendar-event.model';
import { parseDate } from '../functions/date-utils';

// 6.1
const STORAGE_KEY = 'crono-days';

// 6.2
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
  // 6.3
  private readonly daysState = signal<Record<string, DayDetail>>(loadDays());
  // 6.4
  readonly days = this.daysState.asReadonly();

  // 6.5
  getDay(date: string): DayDetail | null {
    return this.daysState()[date] ?? null;
  }

  // 6.6
  saveDay(day: DayDetail): void {
    if (!parseDate(day.date)) throw new Error('La data della giornata deve essere YYYY-MM-DD.');
    const savedDay = structuredClone(day);
    this.daysState.update(days => ({ ...days, [savedDay.date]: savedDay }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.daysState()));
  }
}
