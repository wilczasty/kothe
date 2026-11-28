# Kothe.

Strona gabinetu masażu twarzy Kothe. (Kobido, Zoga Face Integration, Sei Kao, taping estetyczny twarzy).

Czysty HTML/CSS/JS bez budowania – `index.html`, `css/style.css`, `js/main.js`.
Podgląd lokalny: `python3 -m http.server 8771` → http://localhost:8771/

- Treść zabiegów: bloki `<article data-zabieg-tresc="…">` w `index.html` (lupa kopiuje je do okienka).
- Rysunki w lupie: `<template id="zabieg-rys-…">`, wspólna twarz: `<template id="ilustracja-baza">`.
- Okazy na szkiełku: przyciski `.okaz` (kolory w atrybucie `style`, pozycje w CSS `.okaz--…`).
