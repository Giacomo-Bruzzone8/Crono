import { TestBed } from '@angular/core/testing';
import { DayDetail } from '../models/calendar-event.model';
import { StorageService } from './storage.service';

describe('StorageService', () => {
  // Ogni test parte con il cassetto vuoto.
  beforeEach(() => localStorage.clear());

  it('starts without days when nothing is saved', () => {
    const service = TestBed.inject(StorageService);
    expect(service.days()).toEqual({});
  });

  it('finds a saved day again after a reload', () => {
    const day: DayDetail = {
      id: 'day-2026-12-11',
      date: '2026-12-11',
      timeline: [{ id: 'activity-1', type: 'Work', start: '2026-12-11T09:00', end: '2026-12-11T12:00' }],
      extra: [],
    };
    TestBed.inject(StorageService).saveDay(day);

    // Simula la ricarica della pagina: Angular crea il servizio da capo e rilegge il cassetto.
    TestBed.resetTestingModule();
    const reloaded = TestBed.inject(StorageService);
    expect(reloaded.getDay('2026-12-11')).toEqual(day);
  });

  it('starts without days when the saved text is unreadable', () => {
    localStorage.setItem('crono-days', '{rotto');
    const service = TestBed.inject(StorageService);
    expect(service.days()).toEqual({});
  });
});
