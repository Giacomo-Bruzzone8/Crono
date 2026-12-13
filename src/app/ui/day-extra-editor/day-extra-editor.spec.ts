import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';

import { DayExtraEditor } from './day-extra-editor';
import { TimelineEvent } from '../../models/calendar-event.model';
import { StorageService } from '../../services/storage.service';

describe('DayExtraEditor', () => {
  let component: DayExtraEditor;
  let fixture: ComponentFixture<DayExtraEditor>;
  let storage: StorageService;

  // Giorno della finestra, con un'attività con orario che nessun test deve perdere.
  const day = '2026-12-12';
  const work: TimelineEvent = { id: 'activity-1', type: 'Work', start: `${day}T09:00`, end: `${day}T12:00` };

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [DayExtraEditor],
      providers: [provideTranslateService()]
    })
    .compileComponents();

    storage = TestBed.inject(StorageService);
    storage.saveDay({ id: `day-${day}`, date: day, timeline: [work], extra: [] });

    fixture = TestBed.createComponent(DayExtraEditor);
    fixture.componentRef.setInput('date', new Date(2026, 11, 12));
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('adds an entry without touching the timed activities', () => {
    component.form.patchValue({ type: 'Expense', amount: 12.5, category: 'Pranzo' });
    component.save();

    const saved = storage.getDay(day)!;
    expect(saved.timeline).toEqual([work]);
    expect(saved.extra).toEqual([{ id: expect.any(String), type: 'Expense', amount: 12.5, category: 'Pranzo' }]);
  });

  it('does not save an expense without a positive amount', () => {
    component.form.patchValue({ type: 'Expense', amount: 0, category: 'Pranzo' });
    component.save();

    expect(storage.getDay(day)!.extra).toEqual([]);
    expect(component.invalidFields()).toBe(true);
  });

  it('edits an entry in place, without duplicating it', async () => {
    component.form.patchValue({ type: 'Memo', note: 'Prima' });
    component.save();
    const [memo] = storage.getDay(day)!.extra;

    // Finestra aperta dal pulsante "Modifica" della card: riceve la voce con l'input item.
    const editFixture = TestBed.createComponent(DayExtraEditor);
    editFixture.componentRef.setInput('date', new Date(2026, 11, 12));
    editFixture.componentRef.setInput('item', memo);
    await editFixture.whenStable();
    const editor = editFixture.componentInstance;

    const closed = vi.fn();
    editor.closed.subscribe(closed);
    editor.form.patchValue({ note: 'Dopo' });
    editor.save();

    expect(storage.getDay(day)!.extra).toEqual([{ ...memo, note: 'Dopo' }]);
    expect(closed).toHaveBeenCalled();
  });
});
