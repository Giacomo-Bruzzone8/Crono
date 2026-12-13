import { Expense, Income, NonTimelineEvent, TimelineEvent } from '../models/calendar-event.model';

export const EVENT_COLORS: Record<TimelineEvent['type'], string> = {
  Sleep: 'var(--event-sleep)',
  Work: 'var(--event-work)',
  Study: 'var(--event-study)',
  Reading: 'var(--event-reading)',
  Sport: 'var(--event-sport)',
  FreeTime: 'var(--event-free-time)',
  CustomActivity: 'var(--event-custom-activity)',
};

export function eventTitle(event: TimelineEvent): string {
  switch (event.type) {
    case 'Study': return event.subject;
    case 'Reading': return event.book;
    case 'Sport': return event.sport;
    case 'FreeTime': return event.hobby ?? '';
    case 'CustomActivity': return event.activity;
    default: return '';
  }
}

// Dettagli di una voce senza orario, importo escluso.
export function extraDetails(extra: NonTimelineEvent): string {
  switch (extra.type) {
    case 'Memo': return extra.note;
    case 'Reminder': return [extra.time, extra.message, extra.note].filter(Boolean).join(' · ');
    case 'Expense':
    case 'Income': return extra.category;
  }
}

// Importo in euro nel formato della lingua, con il segno: − per le spese, + per le entrate.
export function extraAmount(extra: Expense | Income, lang: string): string {
  const amount = new Intl.NumberFormat(lang, { style: 'currency', currency: 'EUR' }).format(extra.amount);
  return `${extra.type === 'Expense' ? '−' : '+'} ${amount}`;
}
