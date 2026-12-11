import { Injectable, signal } from '@angular/core';
import dayjs from 'dayjs';
import { DayDetail } from '../models/calendar-event.model';
import { parseDate } from '../functions/date-utils';

// Chiave del cassetto del localStorage che contiene tutte le giornate.
const STORAGE_KEY = 'crono-days';

// Dati dimostrativi centralizzati: le date seguono il giorno corrente,
// così gli esempi sono visibili nel calendario al primo accesso.
function createDemoDays(): Record<string, DayDetail> {
  const today = dayjs().startOf('day');
  const yesterday = today.subtract(1, 'day').format('YYYY-MM-DD');
  const current = today.format('YYYY-MM-DD');
  const tomorrow = today.add(1, 'day').format('YYYY-MM-DD');

  const days: DayDetail[] = [
    {
      id: `demo-${yesterday}`,
      date: yesterday,
      timeline: [
        { id: crypto.randomUUID(), type: 'Work', start: `${yesterday}T09:00`, end: `${yesterday}T13:00`, note: 'Organizzazione del progetto' },
        { id: crypto.randomUUID(), type: 'Reading', start: `${yesterday}T17:00`, end: `${yesterday}T18:00`, book: 'Il nome della rosa', author: 'Umberto Eco' },
      ],
      extra: [
        { type: 'Memo', note: 'Una giornata dedicata al lavoro e alla lettura.' },
        { type: 'Expense', amountSpent: 12.5, category: 'Pranzo' },
      ],
    },
    {
      id: `demo-${current}`,
      date: current,
      timeline: [
        { id: crypto.randomUUID(), type: 'Sleep', start: `${current}T00:00`, end: `${current}T07:30` },
        { id: crypto.randomUUID(), type: 'Work', start: `${current}T09:00`, end: `${current}T12:30`, note: 'Sviluppo del calendario' },
        { id: crypto.randomUUID(), type: 'Study', start: `${current}T14:00`, end: `${current}T16:00`, subject: 'Angular Signals', goal: 'Gestire lo stato condiviso' },
        { id: crypto.randomUUID(), type: 'Sport', start: `${current}T19:00`, end: `${current}T20:30`, sport: 'Corsa', workout: 'Allenamento al parco' },
        { id: crypto.randomUUID(), type: 'FreeTime', start: `${current}T21:00`, end: `${current}T22:00`, hobby: 'Musica' },
      ],
      extra: [
        { type: 'Memo', note: 'Ricordarsi di fare una pausa tra lavoro e studio.' },
        { type: 'Reminder', date: current, time: '18:00', message: 'Preparare le scarpe da corsa' },
        { type: 'Expense', amountSpent: 4.5, category: 'Colazione' },
      ],
    },
    {
      id: `demo-${tomorrow}`,
      date: tomorrow,
      timeline: [
        { id: crypto.randomUUID(), type: 'Study', start: `${tomorrow}T10:00`, end: `${tomorrow}T11:30`, subject: 'TypeScript' },
        { id: crypto.randomUUID(), type: 'CustomActivity', start: `${tomorrow}T17:00`, end: `${tomorrow}T18:00`, activity: 'Chitarra', category: 'Musica', note: 'Esercizi di arpeggio' },
      ],
      extra: [
        { type: 'Reminder', date: tomorrow, time: '09:00', message: 'Organizzare la giornata' },
        { type: 'Income', amountReceived: 50, category: 'Rimborso' },
      ],
    },
  ];

  return Object.fromEntries(days.map(day => [day.date, day]));
}

// Legge le giornate salvate nel localStorage; se il cassetto è vuoto usa gli esempi.
function loadDays(): Record<string, DayDetail> {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === null ? createDemoDays() : JSON.parse(saved);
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
