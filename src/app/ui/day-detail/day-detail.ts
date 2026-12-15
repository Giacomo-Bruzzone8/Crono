import { afterNextRender, Component, computed, inject, Injector, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import dayjs from 'dayjs';
import 'dayjs/locale/it';
import 'dayjs/locale/en';
import { NonTimelineEvent, TimelineEvent } from '../../models/calendar-event.model';
import { EVENT_COLORS, eventTitle, extraAmount, extraDetails } from '../../functions/event-presentation';
import { dayEventPortions, EventPortion } from '../../functions/timeline-portions';
import { formatDate, parseDate } from '../../functions/date-utils';
import { eventsOnDay } from '../../functions/day-events';
import { StorageService } from '../../services/storage.service';
import { CircularTimeline } from '../circular-timeline/circular-timeline';
import { DayActivityEditor } from '../day-activity-editor/day-activity-editor';
import { DayExtraEditor } from '../day-extra-editor/day-extra-editor';

@Component({
  selector: 'app-day-detail',
  standalone: true,
  imports: [RouterLink, TranslateModule, CircularTimeline, DayActivityEditor, DayExtraEditor],
  templateUrl: './day-detail.html',
  styleUrl: './day-detail.scss',
})
export class DayDetailComponent {
  // DATI DELLA GIORNATA
  private readonly route = inject(ActivatedRoute);
  private readonly storage = inject(StorageService);
  private readonly injector = inject(Injector);
  private readonly params = toSignal(this.route.paramMap, { initialValue: this.route.snapshot.paramMap });
  // 4.1
  date = computed(() => parseDate(this.params().get('date') ?? '') ?? new Date());
  dateKey = computed(() => formatDate(this.date()));

  // SIGNAL
  currentLang = signal<string>('en');
  activityEditorOpen = signal(false);
  extraEditorOpen = signal(false);
  // Attività aperta in modifica nella finestra delle attività; null quando si aggiunge.
  activityToEdit = signal<TimelineEvent | null>(null);
  // Voce aperta in modifica nella finestra degli extra; null quando si aggiunge.
  extraToEdit = signal<NonTimelineEvent | null>(null);
  // Attività o voce la cui card mostra la domanda di conferma dell'eliminazione; null se nessuna.
  itemToDelete = signal<TimelineEvent | NonTimelineEvent | null>(null);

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
  totalMinutes = computed(() => this.activityPortions()
    .reduce((total, portion) => total + this.activityMinutes(portion), 0));

  eventColors = EVENT_COLORS;
  activityTitle = eventTitle;
  extraAmount = extraAmount;
  extraDetails = extraDetails;

  // 4.6
  constructor(private translate: TranslateService) {
    this.currentLang.set(translate.getCurrentLang() || 'en');
    // takeUntilDestroyed interrompe l'ascolto della lingua quando Angular rimuove la pagina.
    translate.onLangChange.pipe(takeUntilDestroyed())
      .subscribe(event => this.currentLang.set(event.lang));
  }

  // 4.7
  openActivityEditor(item: TimelineEvent | null = null): void {
    this.activityToEdit.set(item);
    this.activityEditorOpen.set(true);
  }

  closeActivityEditor(): void {
    const item = this.activityToEdit();
    this.activityEditorOpen.set(false);
    this.activityToEdit.set(null);
    // Accessibilità: riporta il focus sul pulsante che ha aperto la finestra, così chi usa uno screen reader riprende da lì.
    document.querySelector<HTMLElement>(item ? `#edit-activity-${item.id}` : '.manage-activities')?.focus();
  }

  openExtraEditor(item: NonTimelineEvent | null = null): void {
    this.extraToEdit.set(item);
    this.extraEditorOpen.set(true);
  }

  closeExtraEditor(): void {
    const item = this.extraToEdit();
    this.extraEditorOpen.set(false);
    this.extraToEdit.set(null);
    document.querySelector<HTMLElement>(item ? `#edit-extra-${item.id}` : '.manage-extra')?.focus();
  }

  // 4.8
  timeLabel(value: string): { key: string; time: string }
  {
    const time = value.slice(11, 16);
    const day = value.slice(0, 10);
    if (day === this.dateKey()) return { key: 'DayDetailComponent.Time', time };
    return { key: day < this.dateKey() ? 'DayDetailComponent.PreviousDayTime' : 'DayDetailComponent.NextDayTime', time };
  }

  // 4.9
  activityMinutes(portion: EventPortion): number {
    return portion.end.diff(portion.start, 'minute');
  }

  // 4.10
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

  // 4.11
  requestDelete(item: TimelineEvent | NonTimelineEvent): void {
    this.itemToDelete.set(item);
    afterNextRender(() => document.querySelector<HTMLElement>('.cancel-delete')?.focus(), { injector: this.injector });
  }

  cancelDelete(item: TimelineEvent | NonTimelineEvent): void {
    this.itemToDelete.set(null);
    afterNextRender(() => document.querySelector<HTMLElement>(`#delete-${item.id}`)?.focus(), { injector: this.injector });
  }

  confirmExtraDelete(item: NonTimelineEvent): void {
    const current = this.storage.getDay(this.dateKey());
    if (current) {
      this.storage.saveDay({ ...current, extra: current.extra.filter(extra => extra.id !== item.id) });
    }
    this.itemToDelete.set(null);
    afterNextRender(() => document.querySelector<HTMLElement>('#extra-title')?.focus(), { injector: this.injector });
  }

  confirmActivityDelete(event: TimelineEvent): void {
    // L'attività è salvata nel suo giorno d'inizio, che può essere il giorno prima di quello mostrato.
    const current = this.storage.getDay(event.start.slice(0, 10));
    if (current) {
      this.storage.saveDay({ ...current, timeline: current.timeline.filter(activity => activity.id !== event.id) });
    }
    this.itemToDelete.set(null);
    afterNextRender(() => document.querySelector<HTMLElement>('#activities-title')?.focus(), { injector: this.injector });
  }
}
