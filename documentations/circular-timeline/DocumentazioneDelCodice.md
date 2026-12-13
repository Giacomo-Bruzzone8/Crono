# CircularTimeline — documentazione del codice

## 1. Il componente in sintesi

Disegna le attività con orario di un giorno come archi colorati su un quadrante
da 24 ore in pixel art. Riceve dall'esterno le attività (`events`) e il giorno (`date`):
non legge né modifica i dati salvati.
Il quadrante è un'immagine disegnata con Aseprite (`public/img/timeline/timeline-dial.png`):
contiene ore, lineette, cornice e logo. Il componente aggiunge solo gli archi, su un foglio
SVG trasparente sovrapposto all'immagine e grande quanto lei.
Gli archi sono fatti di pixel: il codice colora, nella corona tra cornice e lineette,
i pixel la cui ora cade in un'attività. Immagine e archi vengono poi ingranditi insieme,
di un numero intero di pixel dello schermo, così il disegno resta nitido.
La mezzanotte è in basso, mezzogiorno in alto, le 6 a sinistra e le 18 a destra.
È usato dalla pagina del giorno e dalla home.

## 2. Librerie e import

### Angular — `@angular/core`
| Import | A cosa serve qui |
|---|---|
| `Component` | Dichiara la classe come componente Angular (selettore, template, stili). |
| `input` | Riceve dalla pagina le attività (`events`) e il giorno (`date`). |
| `computed` | Ricalcola gli archi (`arcs`) quando cambiano le attività o il giorno. |

### Traduzioni — `@ngx-translate/core`
| Import | A cosa serve qui |
|---|---|
| `TranslateModule` | Rende disponibile nel template il pipe `translate`, usato per il nome dell'immagine letto dallo screen reader. |

### Date — `dayjs`
| Import | A cosa serve qui |
|---|---|
| `dayjs` | Trova l'inizio del giorno e calcola le ore delle attività a partire da lì. |

### File del progetto
| Import | Da dove | A cosa serve qui |
|---|---|---|
| `TimelineEvent` | `models/calendar-event.model` | Tipo delle attività con orario ricevute in `events`. |
| `EVENT_COLORS` | `functions/event-presentation` | Colore di ogni tipo di attività, usato per gli archi. |
| `dayEventPortions` | `functions/timeline-portions` | Taglia le attività ai confini del giorno, in porzioni: le stesse usate dall'elenco della pagina del giorno. |

## 3. Blocchi di codice

### 3.1 — DIAL

```ts
const DIAL = { size: 128, center: 64, trackInner: 52.5, trackOuter: 57.5, maxWidth: 320 };
```

**Scopo**
Raccoglie in un solo punto le misure del quadrante, espresse in pixel dell'immagine
`public/img/timeline/timeline-dial.png`: è il "contratto" tra il disegno fatto in Aseprite
e il codice che vi disegna sopra gli archi.

**Quando viene chiamato**
È una costante fuori dalla classe: la leggono `trackPixels` (3.2) e `dialWidth` (3.3).

**Come funziona**
- `size`: lato dell'immagine, in pixel.
- `center`: centro del quadrante, uguale in orizzontale e in verticale.
- `trackInner`, `trackOuter`: distanza dal centro entro cui si colorano gli archi, dentro
  la corona lasciata libera nel disegno, con un pixel di margine su ogni lato.
- `maxWidth`: larghezza massima del quadrante a schermo, in px CSS.

**Note**
- Se il quadrante viene ridisegnato con misure diverse, basta aggiornare questi valori.
- Il centro cade sul confine tra due pixel: per questo i calcoli del blocco 3.2 usano
  il centro di ogni pixel (`x + 0.5`, `y + 0.5`), così il cerchio resta simmetrico.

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

**Scopo**
Elenca i pixel della corona degli archi e, per ciascuno, l'ora del giorno che rappresenta
(da 0 a 24, con i decimali per i minuti).

**Quando viene chiamato**
Una sola volta, alla creazione del componente: il risultato viene salvato nel campo
privato `pixels` e riusato da `arcs` (3.4) a ogni ricalcolo.

**Come funziona**
1. Scorre tutti i pixel dell'immagine; `dx` e `dy` sono la distanza del centro del pixel
   dal centro del quadrante.
2. `radius` è la distanza dal centro: i pixel fuori dalla corona vengono saltati.
3. `Math.atan2(dx, -dy)` dà l'angolo del pixel, convertito in gradi da 0 a 360,
   con 0° in alto e in senso orario.
4. L'angolo diventa un'ora: aggiungendo 180° la mezzanotte va in basso, e ogni ora
   occupa 15° (360° / 24 ore). Così le 6 sono a sinistra, le 12 in alto, le 18 a destra.
5. Ogni pixel della corona viene salvato come `TrackPixel`, cioè `{ x, y, hour }`.

**Note**
- È una funzione fuori dalla classe perché non dipende dal componente: il risultato è
  sempre lo stesso, per qualsiasi giorno.
- La corona contiene qualche migliaio di pixel: calcolarli una volta sola evita di
  ripetere seni e coseni a ogni cambio di attività.

### 3.3 — dialWidth

```ts
readonly dialWidth = DIAL.size * Math.max(1, Math.floor(DIAL.maxWidth * devicePixelRatio / DIAL.size)) / devicePixelRatio;
```

**Scopo**
Calcola la larghezza del quadrante a schermo, in px CSS, in modo che ogni pixel del
disegno occupi un numero intero di pixel reali dello schermo. Così la pixel art resta
nitida anche quando il sistema usa una scala diversa dal 100% (per esempio 125% su Windows).

**Quando viene chiamato**
Una sola volta, alla creazione del componente. Lo legge il template, con
`[style.width.px]="dialWidth"` sul contenitore del quadrante.

**Come funziona**
1. `devicePixelRatio` dice quanti pixel reali ci sono per ogni px CSS (es. 1.25).
2. `DIAL.maxWidth * devicePixelRatio / DIAL.size` è l'ingrandimento che si otterrebbe
   alla larghezza massima; `Math.floor` lo arrotonda per difetto al numero intero più vicino.
   `Math.max(1, …)` garantisce almeno ×1.
3. Il risultato, moltiplicato per `DIAL.size`, dà la larghezza in pixel reali;
   diviso per `devicePixelRatio`, la riporta in px CSS.

**Note**
- Con un ingrandimento non intero alcuni pixel del disegno diventerebbero più larghi
  di altri, e lineette e numeri apparirebbero irregolari.
- Se si cambia lo zoom del browser con la pagina aperta, la larghezza si aggiorna
  alla prossima apertura della pagina.
- Nello stile, `image-rendering: pixelated` ingrandisce l'immagine senza sfumature,
  e `max-width: 100%` la restringe solo se lo spazio disponibile è più piccolo.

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

**Scopo**
Prepara gli archi da disegnare: un percorso SVG per ogni colore, fatto dei pixel
della corona che cadono in un'attività del giorno.

**Quando viene chiamato**
È un `computed`: Angular lo ricalcola quando cambiano le attività (`events`) o il giorno
(`date`). Lo legge il template:
```html
<svg viewBox="0 0 128 128" shape-rendering="crispEdges" aria-hidden="true">
  @for (arc of arcs(); track arc.color) {
    <path [attr.d]="arc.d" [style.fill]="arc.color" />
  }
</svg>
```

**Come funziona**
1. `dayEventPortions` taglia le attività ai confini del giorno; per ciascuna si calcolano
   le ore di inizio e fine dalla mezzanotte (`from`, `to`, es. 22,57 e 24) e il colore del tipo.
2. Per ogni pixel della corona (3.2) si cerca l'attività la cui fascia contiene l'ora del pixel.
3. I pixel dello stesso colore vengono uniti in un solo percorso: ogni pixel aggiunge
   `M x y h1 v1 h-1 z`, cioè "vai in x,y, uno a destra, uno giù, uno a sinistra, chiudi":
   un quadratino di 1×1.
4. Il risultato è un elenco `{ color, d }`, uno per colore.

**Note**
- Nel template il foglio SVG usa le stesse unità dell'immagine (`viewBox="0 0 128 128"`)
  ed è sovrapposto a lei: ogni quadratino coincide con un pixel del disegno.
  `shape-rendering="crispEdges"` evita bordi sfumati.
- Il colore è applicato con `[style.fill]` e non come attributo, perché i colori sono
  variabili CSS (`var(--event-sleep)`…) e funzionano solo come stile.
- Il foglio ha `aria-hidden="true"`: per lo screen reader conta il nome dell'immagine,
  mentre i dettagli delle attività sono nell'elenco testuale della pagina del giorno.
- Unire i pixel per colore tiene basso il numero di elementi nella pagina:
  qualche percorso invece di centinaia di quadratini separati.
