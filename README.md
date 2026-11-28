# Kothe.

Strona gabinetu masażu twarzy Kothe. (Kobido, Zoga Face Integration, Sei Kao, taping estetyczny twarzy).

Czysty HTML/CSS/JS bez budowania – `index.html`, `css/style.css`, `js/main.js` (lupa), `js/rezerwacja.js` (kalendarz), `js/formularze.js` (vouchery, newsletter, warsztaty, popup).
Zabiegi, ceny i godziny do rezerwacji: `js/config.js`. Wersje wyglądu: `?wersja=a` / `?wersja=b`. Logo (dmuchawiec): `media/znak-dmuchawiec.svg` i symbol `#znak` w `index.html`, układy: `logo.html`.
Podgląd lokalny: `python3 -m http.server 8771` → http://localhost:8771/

- Treść zabiegów: bloki `<article data-zabieg-tresc="…">` w `index.html` (lupa kopiuje je do okienka).
- Rysunki w lupie: `<template id="zabieg-rys-…">`, wspólna twarz: `<template id="ilustracja-baza">`.
- Tablice zabiegów: przyciski `.okaz` (kolory w `css/style.css`, osobno dla wersji A i B), miniatura generowana z tych samych rysunków co lupa.
