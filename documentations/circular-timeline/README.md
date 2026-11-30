# Circular Timeline

## English

### What it does
`CircularTimeline` draws the timed activities of a day as coloured arcs on a
24-hour dial in pixel art. Midnight is at the bottom, noon at the top, 6:00 on
the left and 18:00 on the right: time runs clockwise, like the sun rising and
setting, so the shape of the day can be read at a glance.
An activity that continues past midnight is drawn only for the hours of the
day shown. The arcs are drawn pixel by pixel on the same grid as the dial, and
the whole drawing is enlarged by a whole number of screen pixels, so it stays
sharp on every display.
It appears on the day detail page and on the home page.
For screen reader users the dial has a descriptive name; the details of each
activity are in the text list of the day detail page.

### What it shows
- **Dial**: a pixel-art image drawn in Aseprite, with the hours every three
  hours, a tick for every hour and the sun and moon logo in the centre.
- **Arcs**: one arc for each activity of the day, in the colour of its type,
  placed in the ring between the frame and the ticks.

### Data
The timeline receives the activities and the date from the page that uses it:
it does not read or change saved data. The dial is the image
`public/img/timeline/timeline-dial.png`; if it is redrawn, the ring of the arcs
must stay in the same place.

Code details: [DocumentationCode.md](DocumentationCode.md)

---

## Italiano

### Cosa fa
`CircularTimeline` disegna le attività con orario di un giorno come archi
colorati su un quadrante da 24 ore in pixel art. La mezzanotte è in basso,
mezzogiorno in alto, le 6 a sinistra e le 18 a destra: il tempo scorre in senso
orario, come il sole che sale e scende, così la forma della giornata si legge
con un colpo d'occhio.
Un'attività che prosegue oltre la mezzanotte viene disegnata solo per le ore
del giorno mostrato. Gli archi sono disegnati pixel per pixel sulla stessa
griglia del quadrante, e tutto il disegno viene ingrandito di un numero intero
di pixel dello schermo, così resta nitido su ogni display.
Compare nella pagina del giorno e nella home.
Per chi usa lo screen reader il quadrante ha un nome descrittivo; i dettagli
di ogni attività sono nell'elenco testuale della pagina del giorno.

### Cosa mostra
- **Quadrante**: un'immagine in pixel art disegnata con Aseprite, con le ore
  ogni tre ore, una lineetta per ogni ora e il logo sole e luna al centro.
- **Archi**: un arco per ogni attività del giorno, nel colore del suo tipo,
  nella corona tra la cornice e le lineette.

### Dati
La timeline riceve le attività e la data dalla pagina che la usa: non legge
né modifica i dati salvati. Il quadrante è l'immagine
`public/img/timeline/timeline-dial.png`; se viene ridisegnato, la corona
degli archi deve restare nella stessa posizione.

Dettagli del codice: [DocumentazioneDelCodice.md](DocumentazioneDelCodice.md)
