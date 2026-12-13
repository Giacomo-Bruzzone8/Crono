import { Component, computed, input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import dayjs from 'dayjs';
import { TimelineEvent } from '../../models/calendar-event.model';
import { EVENT_COLORS } from '../../functions/event-presentation';
import { dayEventPortions } from '../../functions/timeline-portions';

// 3.1
const DIAL = { size: 128, center: 64, trackInner: 52.5, trackOuter: 57.5, maxWidth: 320 };

type TrackPixel = { x: number; y: number; hour: number };

// 3.2
function trackPixels(): TrackPixel[] {
  const pixels: TrackPixel[] = [];
  for (let y = 0; y < DIAL.size; y++) {
    for (let x = 0; x < DIAL.size; x++) {
      const dx = x + 0.5 - DIAL.center;
      const dy = y + 0.5 - DIAL.center;
      const radius = Math.hypot(dx, dy);
      if (radius < DIAL.trackInner || radius > DIAL.trackOuter) continue;
      const degrees = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360; // 0° in alto, senso orario
      pixels.push({ x, y, hour: ((degrees + 180) % 360) / 15 });
    }
  }
  return pixels;
}

@Component({
  selector: 'app-circular-timeline',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './circular-timeline.html',
  styleUrls: ['./circular-timeline.scss'],
})
export class CircularTimeline {
  // DATI DELLA GIORNATA
  events = input<readonly TimelineEvent[]>([]);
  date = input<Date>(new Date());

  private readonly pixels = trackPixels();

  // 3.3
  readonly dialWidth = DIAL.size * Math.max(1, Math.floor(DIAL.maxWidth * devicePixelRatio / DIAL.size)) / devicePixelRatio;

  // 3.4
  arcs = computed(() => {
    const dayStart = dayjs(this.date()).startOf('day');
    const ranges = dayEventPortions(this.events(), this.date()).map(portion => ({
      from: portion.start.diff(dayStart, 'minute') / 60,
      to: portion.end.diff(dayStart, 'minute') / 60,
      color: EVENT_COLORS[portion.event.type],
    }));

    const paths = new Map<string, string>();
    for (const pixel of this.pixels) {
      const range = ranges.find(r => pixel.hour >= r.from && pixel.hour < r.to);
      if (range) paths.set(range.color, (paths.get(range.color) ?? '') + `M${pixel.x} ${pixel.y}h1v1h-1z`);
    }
    return [...paths].map(([color, d]) => ({ color, d }));
  });
}
