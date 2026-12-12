import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';

import { DayExtraEditor } from './day-extra-editor';

describe('DayExtraEditor', () => {
  let component: DayExtraEditor;
  let fixture: ComponentFixture<DayExtraEditor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DayExtraEditor],
      providers: [provideTranslateService()]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DayExtraEditor);
    fixture.componentRef.setInput('date', new Date(2026, 11, 12));
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
