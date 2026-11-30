import dayjs, { Dayjs } from 'dayjs';
import { TimelineEvent } from '../models/calendar-event.model';

export interface EventPortion {
  event: TimelineEvent;
  start: Dayjs;
  end: Dayjs;
}

// Parte di ogni attività che cade nel giorno `date`, da mezzanotte a mezzanotte,
// ordinata per inizio. Le attività che non toccano il giorno non producono porzioni.
export function dayEventPortions(events: readonly TimelineEvent[], date: Date): EventPortion[] {
  const dayStart = dayjs(date).startOf('day');
  const dayEnd = dayStart.add(1, 'day');

  return events.flatMap(event => {
    const start = dayjs(event.start);
    const end = dayjs(event.end);
    if (!start.isValid() || !end.isValid()) return [];

    const portionStart = start.isAfter(dayStart) ? start : dayStart;
    const portionEnd = end.isBefore(dayEnd) ? end : dayEnd;
    return portionEnd.isAfter(portionStart) ? [{ event, start: portionStart, end: portionEnd }] : [];
  }).sort((a, b) => a.start.valueOf() - b.start.valueOf());
}
