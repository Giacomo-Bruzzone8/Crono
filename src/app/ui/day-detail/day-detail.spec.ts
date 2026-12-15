import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DayDetailComponent as DayDetail } from './day-detail';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { NonTimelineEvent, TimelineEvent } from '../../models/calendar-event.model';
import { StorageService } from '../../services/storage.service';

describe('DayDetail', () => {
  let component: DayDetail;
  let fixture: ComponentFixture<DayDetail>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [DayDetail],
      providers: [provideRouter([]), provideTranslateService()]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DayDetail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('deletes an extra entry from its card and keeps the timed activities', () => {
    const storage = TestBed.inject(StorageService);
    const day = component.dateKey();
    const work: TimelineEvent = { id: 'activity-1', type: 'Work', start: `${day}T09:00`, end: `${day}T12:00` };
    const memo: NonTimelineEvent = { id: 'memo-1', type: 'Memo', note: 'Da eliminare' };
    storage.saveDay({ id: `day-${day}`, date: day, timeline: [work], extra: [memo] });

    component.confirmExtraDelete(memo);

    const saved = storage.getDay(day)!;
    expect(saved.extra).toEqual([]);
    expect(saved.timeline).toEqual([work]);
  });

  it('deletes an activity from its card and keeps the extra entries', () => {
    const storage = TestBed.inject(StorageService);
    const day = component.dateKey();
    const work: TimelineEvent = { id: 'activity-1', type: 'Work', start: `${day}T09:00`, end: `${day}T12:00` };
    const memo: NonTimelineEvent = { id: 'memo-1', type: 'Memo', note: 'Da tenere' };
    storage.saveDay({ id: `day-${day}`, date: day, timeline: [work], extra: [memo] });

    component.confirmActivityDelete(work);

    const saved = storage.getDay(day)!;
    expect(saved.timeline).toEqual([]);
    expect(saved.extra).toEqual([memo]);
  });

  it('deletes an activity past midnight from the card of the following day', () => {
    const storage = TestBed.inject(StorageService);
    const day = component.dateKey();
    const previousDay = component.previousDay().format('YYYY-MM-DD');
    const sleep: TimelineEvent = { id: 'activity-1', type: 'Sleep', start: `${previousDay}T23:00`, end: `${day}T07:00` };
    storage.saveDay({ id: `day-${previousDay}`, date: previousDay, timeline: [sleep], extra: [] });
    expect(component.timeline()).toEqual([sleep]);

    component.confirmActivityDelete(sleep);

    expect(storage.getDay(previousDay)!.timeline).toEqual([]);
    expect(component.timeline()).toEqual([]);
  });
});
