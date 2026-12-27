# Galaxy Learning

Website für Nachhilfe und Coaching in Mathe, Naturwissenschaften und Technik. Deutsch und Englisch, statisches HTML, CSS und JavaScript.

Live (Testversion): https://jammoul2001.github.io/galaxy-learning/

Lokale Vorschau: `python serve.py`, dann http://127.0.0.1:5190/ öffnen.

## Aufbau

- `index.html` und `en/index.html`: Milchstraße, Hero mit wechselnden Aufgaben, Ablauf mit Regler, sieben Fächer, Kontakt
- `impressum.html`, `datenschutz.html` und ihre englischen Fassungen in `en/`
- Am Handy: eigenes Menü, Fächer zum Wischen, Anfrage-Knopf unten, Clips im Hochformat

## Zahlen auf der Seite

- 27.000 Jahre: Entfernung zur Mitte der Milchstraße, rund 26.700 Lichtjahre, gerundet
- Bremsweg: Faustformel (Tempo : 10)², also 25 m bei 50 km/h und 100 m bei 100 km/h
- Turm: 300 m · 0,000012 pro Grad · 40 Grad = 0,144 m
- Drehen: 3,14 · 0,05 m · 800 pro Minute = 126 m/min, rund 7,5 km/h
- Schraube: 10 kg ziehen mit rund 98 N, an 0,25 m sind das rund 25 Nm
- Haar: etwa 0,07 mm dick
- pH-Wert: logarithmisch, ein Schritt bedeutet Faktor 10

## Quellen

Clips von Pexels (Pexels-Lizenz, kostenlos, auch geschäftlich), gekürzt und komprimiert, Fach-Clips in Full HD (AV1 und H.264), fürs Handy dazu im Hochformat 810 × 1080 (`-mobil`). Seite jeweils `https://www.pexels.com/video/<Nummer>/`:
`himmel` 5170522 (aus dem 4K-Original: Computer 2560 × 1440, Handy 1080 × 1920, je AV1 und H.264; fünfmal verlangsamt mit berechneten Zwischenbildern, Schleife 29,5 s), `strasse` 37909698 (Schleife 6,8 s, leicht abgedunkelt), `zahnrad` 1183118, `stahl` 5121753, `drehen` 32063164, `getriebe` 9431249, `labor` 8544773, `zeichnung` 4941465

- Schriften: Outfit, Caveat (SIL OFL 1.1, Lizenzen in `assets/fonts/`)
- GSAP und ScrollTrigger (GreenSock Standard License), Lenis (MIT)
- Logo oben links: Rakete landet im Buch (reines CSS in `style.css`, Klasse `landet`; Wiederholung in `main.js`)
