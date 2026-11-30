import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import dayjs from 'dayjs';
import 'dayjs/locale/it';
import 'dayjs/locale/en';
import { TimelineEvent, NonTimelineEvent } from '../../models/calendar-event.model';
import { EVENT_COLORS, eventTitle } from '../../models/event-presentation';
import { dayEventPortions } from '../../functions/timeline-portions';
import { formatDate, parseDate } from '../../functions/date-utils';
import { eventsOnDay } from '../../functions/day-events';
import { StorageService } from '../../services/storage.service';
import { CircularTimeline } from '../circular-timeline/circular-timeline';
import { DayActivityEditor } from '../day-activity-editor/day-activity-editor';

@Component({
  selector: 'app-day-detail',
  standalone: true,
  imports: [RouterLink, TranslateModule, CircularTimeline, DayActivityEditor],
  templateUrl: './day-detail.html',
  styleUrl: './day-detail.scss',
})
export class DayDetailComponent {
  // DATI DELLA GIORNATA
  private readonly route = inject(ActivatedRoute);
  private readonly storage = inject(StorageService);
  private readonly params = toSignal(this.route.paramMap, { initialValue: this.route.snapshot.paramMap });
  // 4.1
  date = computed(() => parseDate(this.params().get('date') ?? '') ?? new Date());
  dateKey = computed(() => formatDate(this.date()));

  // SIGNAL
  currentLang = signal<string>('en');
  editorOpen = signal(false);

  // COMPUTED SIGNAL
  // 4.2
  currentDate = computed(() => dayjs(this.date()).locale(this.currentLang()));
  weekday = computed(() => this.currentDate().format('dddd'));
  fullDate = computed(() => this.currentDate().format('D MMMM YYYY'));
  isToday = computed(() => this.currentDate().isSame(dayjs(), 'day'));
  // 4.3
  previousDay = computed(() => this.currentDate().subtract(1, 'day'));
  nextDay = computed(() => this.currentDate().add(1, 'day'));

  // 4.4
  timeline = computed(() => eventsOnDay(this.storage.days(), this.dateKey()));
  extra = computed(() => this.storage.getDay(this.dateKey())?.extra ?? []);
  // 4.5
  activityPortions = computed(() => dayEventPortions(this.timeline(), this.date()));
  activities = computed(() => [...new Set(this.activityPortions().map(portion => portion.event))]);
  totalMinutes = computed(() => this.activityPortions()
    .reduce((total, portion) => total + portion.end.diff(portion.start, 'minute'), 0));

  eventColors = EVENT_COLORS;
  activityTitle = eventTitle;

  // 4.6
  constructor(private translate: TranslateService) {
    this.currentLang.set(translate.getCurrentLang() || 'en');
    // takeUntilDestroyed interrompe l'ascolto della lingua quando Angular rimuove la pagina.
    translate.onLangChange.pipe(takeUntilDestroyed())
      .subscribe(event => this.currentLang.set(event.lang));
  }

  // 4.7
  openActivityEditor(): void {
    this.editorOpen.set(true);
  }

  closeActivityEditor(): void {
    this.editorOpen.set(false);
    // Accessibilità: riporta il focus sul pulsante che ha aperto la finestra, così chi usa uno screen reader riprende da lì.
    document.querySelector<HTMLElement>('.manage-activities')?.focus();
  }

  // 4.8
  activityTime(event: TimelineEvent): string {
    const portions = this.portionsOf(event);
    const start = portions[0].start;
    const end = portions[portions.length - 1].end;
    const endLabel = end.isSame(start, 'day') ? end.format('HH:mm') : '24:00';
    return `${start.format('HH:mm')} – ${endLabel}`;
  }

  // 4.9
  activityMinutes(event: TimelineEvent): number {
    return this.portionsOf(event).reduce((total, portion) => total + portion.end.diff(portion.start, 'minute'), 0);
  }

  // 4.10
  private portionsOf(event: TimelineEvent) {
    return this.activityPortions().filter(portion => portion.event === event);
  }

  // 4.11
  activityDescription(event: TimelineEvent): string {
    const details: string[] = [];
    if (event.type === 'Sleep' && event.dream) details.push(event.dream);
    if (event.type === 'Study' && event.goal) details.push(event.goal);
    if (event.type === 'Reading') details.push(event.author);
    if (event.type === 'Sport' && event.workout) details.push(event.workout);
    if (event.type === 'CustomActivity' && event.category) details.push(event.category);
    if (event.note) details.push(event.note);
    return details.filter(Boolean).join(' · ');
  }

  // 4.12
  extraDescription(event: NonTimelineEvent): string {
    switch (event.type) {
      case 'Memo': return event.note;
      case 'Reminder': return [event.time, event.message, event.note].filter(Boolean).join(' · ');
      case 'Expense':
      case 'RecurringExpense':
        return `${event.category} · ${this.formatAmount(event.amountSpent)}`;
      case 'Income': return `${event.category} · ${this.formatAmount(event.amountReceived)}`;
    }
  }

  // 4.13
  private formatAmount(amount: number): string {
    return new Intl.NumberFormat(this.currentLang(), { maximumFractionDigits: 2 }).format(amount);
  }
}
