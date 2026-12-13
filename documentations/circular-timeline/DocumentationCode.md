# CircularTimeline — code documentation

## 1. The component at a glance

Draws the timed activities of a day as coloured arcs on a 24-hour dial in pixel art.
It receives the activities (`events`) and the day (`date`) from outside:
it does not read or change saved data.
The dial is an image drawn with Aseprite (`public/img/timeline/timeline-dial.png`):
it contains hours, ticks, frame and logo. The component only adds the arcs, on a transparent
SVG sheet laid over the image and as large as it.
The arcs are made of pixels: the code colours, in the ring between frame and ticks,
the pixels whose hour falls within an activity. Image and arcs are then enlarged together,
by a whole number of screen pixels, so the drawing stays sharp.
Midnight is at the bottom, noon at the top, 6:00 on the left and 18:00 on the right.
It is used by the day detail page and by the home page.

## 2. Libraries and imports

### Angular — `@angular/core`
| Import | What it is used for here |
|---|---|
| `Component` | Declares the class as an Angular component (selector, template, styles). |
| `input` | Receives from the page the activities (`events`) and the day (`date`). |
| `computed` | Recalculates the arcs (`arcs`) when the activities or the day change. |

### Translations — `@ngx-translate/core`
| Import | What it is used for here |
|---|---|
| `TranslateModule` | Makes the `translate` pipe available in the template, used for the image name read by the screen reader. |

### Dates — `dayjs`
| Import | What it is used for here |
|---|---|
| `dayjs` | Finds the start of the day and calculates the hours of the activities from there. |

### Project files
| Import | From | What it is used for here |
|---|---|---|
| `TimelineEvent` | `models/calendar-event.model` | Type of the timed activities received in `events`. |
| `EVENT_COLORS` | `functions/event-presentation` | Colour of each activity type, used for the arcs. |
| `dayEventPortions` | `functions/timeline-portions` | Cuts the activities at the boundaries of the day, into portions: the same ones used by the list of the day detail page. |

## 3. Code blocks

### 3.1 — DIAL

```ts
const DIAL = { size: 128, center: 64, trackInner: 52.5, trackOuter: 57.5, maxWidth: 320 };
```

**Purpose**
Gathers in one place the measurements of the dial, expressed in pixels of the image
`public/img/timeline/timeline-dial.png`: it is the "contract" between the drawing made in Aseprite
and the code that draws the arcs on it.

**When it is called**
It is a constant outside the class: it is read by `trackPixels` (3.2) and `dialWidth` (3.3).

**How it works**
- `size`: side of the image, in pixels.
- `center`: centre of the dial, the same horizontally and vertically.
- `trackInner`, `trackOuter`: distance from the centre within which the arcs are coloured, inside
  the ring left free in the drawing, with a one-pixel margin on each side.
- `maxWidth`: maximum width of the dial on screen, in CSS px.

**Notes**
- If the dial is redrawn with different measurements, these values are all that needs updating.
- The centre falls on the border between two pixels: this is why the calculations of block 3.2 use
  the centre of each pixel (`x + 0.5`, `y + 0.5`), so the circle stays symmetrical.

### 3.2 — trackPixels()

```ts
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
```

**Purpose**
Lists the pixels of the arc ring and, for each one, the hour of the day it represents
(from 0 to 24, with decimals for the minutes).

**When it is called**
Only once, when the component is created: the result is stored in the private
field `pixels` and reused by `arcs` (3.4) on every recalculation.

**How it works**
1. It goes through all the pixels of the image; `dx` and `dy` are the distance of the pixel centre
   from the centre of the dial.
2. `radius` is the distance from the centre: pixels outside the ring are skipped.
3. `Math.atan2(dx, -dy)` gives the angle of the pixel, converted into degrees from 0 to 360,
   with 0° at the top and clockwise.
4. The angle becomes an hour: adding 180° puts midnight at the bottom, and each hour
   takes 15° (360° / 24 hours). So 6:00 is on the left, 12:00 at the top, 18:00 on the right.
5. Each pixel of the ring is stored as a `TrackPixel`, that is `{ x, y, hour }`.

**Notes**
- It is a function outside the class because it does not depend on the component: the result is
  always the same, for any day.
- The ring contains a few thousand pixels: calculating them only once avoids
  repeating sines and cosines at every change of activity.

### 3.3 — dialWidth

```ts
readonly dialWidth = DIAL.size * Math.max(1, Math.floor(DIAL.maxWidth * devicePixelRatio / DIAL.size)) / devicePixelRatio;
```

**Purpose**
Calculates the width of the dial on screen, in CSS px, so that each pixel of the
drawing takes a whole number of real screen pixels. This keeps the pixel art
sharp even when the system uses a scale other than 100% (for example 125% on Windows).

**When it is called**
Only once, when the component is created. The template reads it, with
`[style.width.px]="dialWidth"` on the dial container.

**How it works**
1. `devicePixelRatio` tells how many real pixels there are for each CSS px (e.g. 1.25).
2. `DIAL.maxWidth * devicePixelRatio / DIAL.size` is the enlargement that would be obtained
   at the maximum width; `Math.floor` rounds it down to the nearest whole number.
   `Math.max(1, …)` guarantees at least ×1.
3. The result, multiplied by `DIAL.size`, gives the width in real pixels;
   divided by `devicePixelRatio`, it is brought back to CSS px.

**Notes**
- With a non-whole enlargement some pixels of the drawing would become wider
  than others, and ticks and numbers would look irregular.
- If the browser zoom is changed with the page open, the width is updated
  the next time the page is opened.
- In the styles, `image-rendering: pixelated` enlarges the image without blurring,
  and `max-width: 100%` shrinks it only if the available space is smaller.

### 3.4 — arcs

```ts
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
```

**Purpose**
Prepares the arcs to draw: one SVG path for each colour, made of the pixels
of the ring that fall within an activity of the day.

**When it is called**
It is a `computed`: Angular recalculates it when the activities (`events`) or the day
(`date`) change. The template reads it:
```html
<svg viewBox="0 0 128 128" shape-rendering="crispEdges" aria-hidden="true">
  @for (arc of arcs(); track arc.color) {
    <path [attr.d]="arc.d" [style.fill]="arc.color" />
  }
</svg>
```

**How it works**
1. `dayEventPortions` cuts the activities at the boundaries of the day; for each one the
   start and end hours from midnight are calculated (`from`, `to`, e.g. 22.57 and 24), together with the colour of its type.
2. For each pixel of the ring (3.2), the activity whose range contains the hour of the pixel is looked up.
3. Pixels of the same colour are joined into a single path: each pixel adds
   `M x y h1 v1 h-1 z`, that is "go to x,y, one to the right, one down, one to the left, close":
   a 1×1 square.
4. The result is a list `{ color, d }`, one per colour.

**Notes**
- In the template the SVG sheet uses the same units as the image (`viewBox="0 0 128 128"`)
  and is laid over it: each small square matches a pixel of the drawing.
  `shape-rendering="crispEdges"` avoids blurred edges.
- The colour is applied with `[style.fill]` and not as an attribute, because the colours are
  CSS variables (`var(--event-sleep)`…) and only work as a style.
- The sheet has `aria-hidden="true"`: for the screen reader what matters is the image name,
  while the details of the activities are in the text list of the day detail page.
- Joining the pixels by colour keeps the number of elements on the page low:
  a few paths instead of hundreds of separate squares.
