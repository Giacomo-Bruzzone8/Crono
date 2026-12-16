import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';

import { DayActivityEditor } from './day-activity-editor';
import { NonTimelineEvent, TimelineEvent } from '../../models/calendar-event.model';
import { StorageService } from '../../services/storage.service';

describe('DayActivityEditor', () => {
  let component: DayActivityEditor;
  let fixture: ComponentFixture<DayActivityEditor>;
  let storage: StorageService;

  // Giorno della finestra, con un'attività e una voce extra che nessun test deve perdere.
  const day = '2026-12-12';
  const work: TimelineEvent = { id: 'activity-1', type: 'Work', start: `${day}T09:00`, end: `${day}T12:00` };
  const memo: NonTimelineEvent = { id: 'extra-1', type: 'Memo', note: 'Spesa' };

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [DayActivityEditor],
      providers: [provideTranslateService()]
    })
    .compileComponents();

    storage = TestBed.inject(StorageService);
    storage.saveDay({ id: `day-${day}`, date: day, timeline: [work], extra: [memo] });

    fixture = TestBed.createComponent(DayActivityEditor);
    fixture.componentRef.setInput('date', new Date(2026, 11, 12));
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('adds an activity without touching the extra entries', () => {
    component.form.patchValue({ type: 'Study', subject: 'Angular', start: '14:00', end: '15:00' });
    component.save();

    const saved = storage.getDay(day)!;
    expect(saved.extra).toEqual([memo]);
    expect(saved.timeline).toEqual([
      work,
      { id: expect.any(String), type: 'Study', subject: 'Angular', start: `${day}T14:00`, end: `${day}T15:00` },
    ]);
  });

  it('does not save an activity that overlaps another one', () => {
    component.form.patchValue({ type: 'Work', start: '11:00', end: '13:00' });
    component.save();

    expect(storage.getDay(day)!.timeline).toEqual([work]);
    expect(component.invalidInterval()).toBe(true);
  });

  it('saves an activity past midnight on the day it starts', () => {
    component.form.patchValue({ type: 'Sleep', start: '23:00', end: '07:00' });
    component.save();

    const sleep = storage.getDay(day)!.timeline[1];
    expect(sleep.start).toBe(`${day}T23:00`);
    expect(sleep.end).toBe('2026-12-13T07:00');
  });

  it('edits an activity in place and closes the window', async () => {
    // Finestra aperta dal pulsante "Modifica" della card: riceve l'attività con l'input item.
    const editFixture = TestBed.createComponent(DayActivityEditor);
    editFixture.componentRef.setInput('date', new Date(2026, 11, 12));
    editFixture.componentRef.setInput('item', work);
    await editFixture.whenStable();
    const editor = editFixture.componentInstance;

    const closed = vi.fn();
    editor.closed.subscribe(closed);
    editor.form.patchValue({ end: '13:00' });
    editor.save();

    expect(storage.getDay(day)!.timeline).toEqual([{ ...work, end: `${day}T13:00` }]);
    expect(closed).toHaveBeenCalled();
  });
});
