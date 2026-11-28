// Kothe. – dodatki do podglądu (propozycje z 2026-11-28). Każdy włączany osobno:
//   quiz       – „Dobierz zabieg”: 3 pytania → polecany zabieg + „Zarezerwuj” (koniec sekcji Zabiegi)
//   mapa       – interaktywna mapa twarzy: strefa → co się dzieje i który zabieg pomaga (koniec sekcji Pod skórą)
//   automasaz  – „3 minuty automasażu”: 6 kroków po 30 s z animacją ruchu (pod Warsztatami)
//   czymoge    – „Czy mogę?”: zaznaczasz swoją sytuację → tak / poczekaj / zapytaj (koniec sekcji Pytania)
//   seria      – oś „co daje seria” 1 → 5 wizyt (koniec Cennika)
//   polecenie  – „Poleć przyjaciółce”: kod z imieniem + gotowa wiadomość do wysłania (koniec Opinii)
// Na stałe: window.KOTHE.dodatki w js/config.js, np. ['quiz', 'mapa'].
// Podgląd: adres + ?dodatki=quiz,mapa  albo  ?dodatki=wszystkie
// UWAGA: teksty (szczególnie „Czy mogę?”, mapa, seria) to MOJE propozycje – do sprawdzenia przez właścicielkę.
(() => {
  const K = window.KOTHE || {};
  const WSZYSTKIE = ['quiz', 'mapa', 'automasaz', 'czymoge', 'seria', 'polecenie'];
  const param = new URLSearchParams(location.search).get('dodatki');
  const lista = param === null ? (K.dodatki || []) : param === 'wszystkie' ? WSZYSTKIE : param.split(',').map(s => s.trim());
  const wlaczone = new Set(lista.filter(x => WSZYSTKIE.includes(x)));
  if (!wlaczone.size) return;
  const malyRuch = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const czesc = (nazwa, fn) => { if (wlaczone.has(nazwa)) try { fn(); } catch (e) { console.error('[dodatki: ' + nazwa + ']', e); } };
  const zrob = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const zabieg = id => (K.zabiegi || []).find(z => z.id === id);
  const NAZWY = { kobido: 'Kobido', zoga: 'Zoga', seikao: 'Sei Kao', taping: 'Taping', rytual: 'Rytuał Kothe.', kobido75: 'Kobido z dekoltem' };
  // wybór zabiegu w rezerwacji (ten sam mechanizm co przycisk „Zarezerwuj” w lupie)
  const zarezerwuj = id => {
    window.dispatchEvent(new CustomEvent('kothe:wybierz-zabieg', { detail: id }));
    document.getElementById('rezerwacja')?.scrollIntoView({ behavior: malyRuch ? 'auto' : 'smooth' });
  };
  // twarz z ilustracji zabiegów (ten sam rysunek co w lupie), na jasnym kole
  const twarz = (klasa, dodatek = '') => {
    const baza = document.getElementById('ilustracja-baza');
    const t = baza ? baza.content.querySelector('.ilustracja__twarz').outerHTML : '';
    return `<svg class="${klasa}" viewBox="0 0 300 300" aria-hidden="true">
      <circle cx="150" cy="150" r="150" class="dod-tlo-rys"/>${t}${dodatek}</svg>`;
  };
  const pokazPrzyPrzewinieciu = (el, klasa = 'is-widoczne') => {
    if (malyRuch || !('IntersectionObserver' in window)) { el.classList.add(klasa); return; }
    const io = new IntersectionObserver(w => { if (w.some(x => x.isIntersecting)) { el.classList.add(klasa); io.disconnect(); } }, { threshold: .3 });
    io.observe(el);
  };

  /* =================== QUIZ: dobierz zabieg =================== */
  czesc('quiz', () => {
    const sekcja = document.getElementById('zabiegi');
    if (!sekcja) return;
    const PYTANIA = [
      { p: 'Co chcesz poczuć albo zobaczyć?', o: [
        { t: 'Świeżą, wypoczętą twarz', pkt: { kobido: 3, rytual: 1 } },
        { t: 'Uniesiony owal i policzki', pkt: { seikao: 3, kobido: 1, rytual: 1 } },
        { t: 'Luźniejszą żuchwę i szyję', pkt: { zoga: 3 } },
        { t: 'Mniej porannych opuchnięć', pkt: { kobido: 2, taping: 2, rytual: 2 } },
        { t: 'Po prostu chwilę dla siebie', pkt: { kobido: 2, kobido75: 2 } },
      ] },
      { p: 'Masaż twarzy to dla Ciebie…', o: [
        { t: 'Pierwszy raz', pkt: { kobido: 2 } },
        { t: 'Już to znam', pkt: { seikao: 1, zoga: 1, rytual: 1 } },
      ] },
      { p: 'Ile masz czasu?', o: [
        { t: 'Pół godziny', pkt: { taping: 5 } },
        { t: 'Godzinę', pkt: { kobido: 1, zoga: 1, seikao: 1 } },
        { t: 'Półtorej — niech to będzie rytuał', pkt: { rytual: 4, kobido75: 2 } },
      ] },
    ];
    const DLACZEGO = {
      kobido: 'Szybkie, rytmiczne ruchy pobudzają krążenie i limfę — twarz od razu wygląda na wyspaną. Najlepszy start, jeśli to Twój pierwszy raz.',
      kobido75: 'Kobido z maską i masażem dekoltu — dłużej, spokojniej, z czasem na odpoczynek.',
      zoga: 'Praca z powięzią twarzy, szyi i karku rozluźnia zaciśniętą żuchwę i „odkleja” napięcia, które ciągną owal w dół.',
      seikao: 'Modelowanie mięśni i ucisk punktów — dla owalu i policzków, które potrzebują uniesienia.',
      taping: 'Plastry, które pracują po wizycie — drenują i wygładzają, a zabieg zajmuje tylko pół godziny.',
      rytual: 'Kobido połączone z tapingiem — masaż daje efekt od razu, a plastry przedłużają go na kolejne godziny.',
    };
    const box = zrob(`<div class="dod dod-quiz" id="dobierz">
      <div class="dod-quiz__rys" aria-hidden="true">
        <svg viewBox="0 0 160 220">
          <defs><clipPath id="dod-butelka"><path d="M48 92 q0 -14 14 -16 h36 q14 2 14 16 v96 q0 16 -16 16 h-32 q-16 0 -16 -16 Z"/></clipPath></defs>
          <path class="dod-quiz__galazka" d="M128 210 C 132 160, 140 120, 150 80" fill="none" stroke="#4a2a20" stroke-width="3" stroke-linecap="round"/>
          <g class="dod-quiz__galazka" stroke="#4a2a20" stroke-width="2.5">
            <ellipse cx="141" cy="104" rx="10" ry="7" fill="#b9c7a5" transform="rotate(-30 141 104)"/>
            <ellipse cx="130" cy="138" rx="11" ry="7" fill="#a9bb94" transform="rotate(25 130 138)"/>
            <ellipse cx="146" cy="160" rx="10" ry="6.5" fill="#b9c7a5" transform="rotate(-20 146 160)"/>
          </g>
          <g clip-path="url(#dod-butelka)"><rect class="dod-quiz__olej" x="40" y="80" width="80" height="130" fill="#e9b872"/>
            <rect class="dod-quiz__olej" x="40" y="80" width="80" height="8" fill="#f3d39b"/></g>
          <path d="M48 92 q0 -14 14 -16 h36 q14 2 14 16 v96 q0 16 -16 16 h-32 q-16 0 -16 -16 Z" fill="none" stroke="#4a2a20" stroke-width="3.5"/>
          <path d="M60 100 v60" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/>
          <rect x="66" y="58" width="28" height="18" rx="3" fill="#c98b6b" stroke="#4a2a20" stroke-width="3"/>
          <path d="M70 58 v-16 q0 -14 10 -14 q10 0 10 14 v16" fill="#f1d9c7" stroke="#4a2a20" stroke-width="3"/>
          <circle class="dod-quiz__kropla" cx="80" cy="40" r="0"/>
        </svg>
      </div>
      <div class="dod-quiz__tresc">
        <p class="etykieta">Nie wiesz, co wybrać?</p>
        <h3 class="dod__tytul">Dobierz <em>zabieg</em></h3>
        <div class="dod-quiz__kroki" aria-hidden="true">${PYTANIA.map(() => '<span></span>').join('')}<span></span></div>
        <div class="dod-quiz__ekran" aria-live="polite"></div>
      </div>
    </div>`);
    sekcja.appendChild(box);
    const ekran = box.querySelector('.dod-quiz__ekran');
    const kroki = box.querySelectorAll('.dod-quiz__kroki span');
    let krok = 0; let punkty = {};
    const ustawKrok = n => {
      kroki.forEach((k, i) => k.classList.toggle('is-zrobione', i < n));
      box.style.setProperty('--poziom', n / PYTANIA.length);
    };
    const pytanie = () => {
      const P = PYTANIA[krok];
      ustawKrok(krok);
      ekran.innerHTML = `<fieldset class="dod-quiz__pytanie"><legend>${P.p}</legend>
        <div class="dod-czipy">${P.o.map((o, i) => `<button type="button" class="dod-czip" data-i="${i}">${o.t}</button>`).join('')}</div>
        ${krok ? '<button type="button" class="dod-link" data-wstecz>← wróć</button>' : ''}</fieldset>`;
    };
    const historia = [];
    const wynik = () => {
      ustawKrok(PYTANIA.length);
      const naj = Object.entries(punkty).sort((a, b) => b[1] - a[1]);
      const id = naj[0][0]; const z = zabieg(id) || { nazwa: NAZWY[id], min: '', cena: '' };
      const drugi = naj[1] && naj[1][1] > 0 ? zabieg(naj[1][0]) : null;
      ekran.innerHTML = `<div class="dod-quiz__wynik">
        <p class="dod-quiz__polecam">Polecam Ci</p>
        <p class="dod-quiz__nazwa">${z.nazwa}</p>
        <p class="dod-quiz__info">${z.min} min · ${z.cena} zł</p>
        <p>${DLACZEGO[id] || ''}</p>
        ${drugi ? `<p class="dod-quiz__drugi">Może też być: <strong>${drugi.nazwa}</strong>.</p>` : ''}
        <div class="dod__przyciski"><button type="button" class="btn btn--glowny" data-rezerwuj="${id}">Zarezerwuj ${NAZWY[id] || ''}</button>
        <button type="button" class="dod-link" data-od-nowa>zacznij od nowa</button></div>
        <p class="dod__drobne">To tylko podpowiedź — na początku wizyty i tak porozmawiamy i dobierzemy technikę do Ciebie.</p></div>`;
      if (!malyRuch) box.classList.remove('is-kropla'), void box.offsetWidth, box.classList.add('is-kropla');
    };
    ekran.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.i != null) {
        const o = PYTANIA[krok].o[+b.dataset.i];
        historia.push(o.pkt);
        Object.entries(o.pkt).forEach(([k, v]) => { punkty[k] = (punkty[k] || 0) + v; });
        krok++;
        krok < PYTANIA.length ? pytanie() : wynik();
        ekran.querySelector('button')?.focus({ preventScroll: true });
      } else if (b.hasAttribute('data-wstecz')) {
        const o = historia.pop(); Object.entries(o).forEach(([k, v]) => { punkty[k] -= v; });
        krok--; pytanie();
      } else if (b.hasAttribute('data-od-nowa')) {
        krok = 0; punkty = {}; historia.length = 0; pytanie();
      } else if (b.dataset.rezerwuj) zarezerwuj(b.dataset.rezerwuj);
    });
    pytanie();
  });

  /* =================== MAPA TWARZY =================== */
  czesc('mapa', () => {
    const cel = document.querySelector('#pod-skora .sekcja__srodek');
    if (!cel) return;
    // x, y = miejsce na rysunku (viewBox 300×300)
    const STREFY = [
      { id: 'czolo', n: 'Czoło', x: 178, y: 104, co: 'Zmarszczki od marszczenia brwi, uczucie „ściśniętej” głowy, napięcie przy bólach głowy.', z: ['kobido', 'taping'] },
      { id: 'oczy', n: 'Okolice oczu', x: 118, y: 146, co: 'Cienie i obrzęki — zalegająca limfa po nieprzespanej nocy, ekranie, soli.', z: ['kobido', 'taping'] },
      { id: 'policzki', n: 'Policzki', x: 196, y: 178, co: 'Mięśnie z czasem słabną, a powięź sztywnieje — policzki tracą sprężystość i „zjeżdżają”.', z: ['seikao', 'kobido'] },
      { id: 'bruzdy', n: 'Bruzdy przy ustach', x: 130, y: 194, co: 'Pogłębiają się, gdy policzki opadają, i przy napiętych mięśniach wokół ust.', z: ['seikao', 'zoga'] },
      { id: 'zuchwa', n: 'Żuchwa', x: 98, y: 210, co: 'Zaciskanie zębów (także w nocy) i stres — dół twarzy robi się kwadratowy, bolą skronie.', z: ['zoga'] },
      { id: 'szyja', n: 'Szyja i dekolt', x: 150, y: 262, co: 'Pochylanie się nad telefonem napina szyję, a ona ciągnie owal twarzy w dół.', z: ['zoga', 'kobido75'] },
    ];
    const box = zrob(`<div class="dod dod-mapa" id="mapa-twarzy">
      <div class="dod-mapa__opis">
        <p class="etykieta">Mapa twarzy</p>
        <h3 class="dod__tytul">Gdzie <em>czujesz</em> napięcie?</h3>
        <p class="dod__lead">Kliknij miejsce na twarzy — powiem, co się tam zwykle dzieje i która technika pomaga.</p>
        <div class="dod-mapa__panel" aria-live="polite"></div>
      </div>
      <div class="dod-mapa__rys">${twarz('dod-mapa__svg')}
        ${STREFY.map(s => `<button type="button" class="dod-mapa__punkt" data-strefa="${s.id}" style="left:${s.x / 3}%;top:${s.y / 3}%">
          <span class="sr">${s.n}</span><span class="dod-mapa__dymek" aria-hidden="true">${s.n}</span></button>`).join('')}
      </div>
    </div>`);
    cel.appendChild(box);
    const panel = box.querySelector('.dod-mapa__panel');
    const pokaz = id => {
      const s = STREFY.find(x => x.id === id);
      box.querySelectorAll('.dod-mapa__punkt').forEach(p => p.setAttribute('aria-pressed', p.dataset.strefa === id));
      panel.innerHTML = `<div class="dod-mapa__karta">
        <p class="dod-mapa__nazwa">${s.n}</p><p>${s.co}</p>
        <p class="dod-mapa__pomaga">Pomaga:</p>
        <div class="dod-czipy">${s.z.map(z => `<button type="button" class="dod-czip dod-czip--zabieg" data-rezerwuj="${z}">${zabieg(z)?.nazwa || NAZWY[z]} <span aria-hidden="true">→</span></button>`).join('')}</div>
      </div>`;
    };
    box.addEventListener('click', e => {
      const p = e.target.closest('.dod-mapa__punkt'); if (p) return pokaz(p.dataset.strefa);
      const r = e.target.closest('[data-rezerwuj]'); if (r) zarezerwuj(r.dataset.rezerwuj);
    });
    pokaz('zuchwa');
  });

  /* =================== CZY MOGĘ? =================== */
  czesc('czymoge', () => {
    const cel = document.querySelector('#pytania .sekcja__srodek');
    if (!cel) return;
    // w: tak | poczekaj | zapytaj | przeloz
    const SYT = [
      { t: 'Mam botoks', w: 'poczekaj', o: 'Odczekaj 2 tygodnie od podania — toksyna musi się „ustabilizować”.' },
      { t: 'Mam wypełniacz (kwas hialuronowy)', w: 'poczekaj', o: 'Odczekaj 4 tygodnie. Potem masaż jest w porządku — omijam okolice świeżo wypełnione.' },
      { t: 'Mam nici liftingujące', w: 'zapytaj', o: 'Zależy od rodzaju nici i czasu od zabiegu — napisz albo zadzwoń przed rezerwacją.' },
      { t: 'Robiłam peeling kwasowy / laser', w: 'poczekaj', o: 'Odczekaj 2 tygodnie, aż skóra się odbuduje.' },
      { t: 'Jestem w ciąży', w: 'zapytaj', o: 'Delikatny masaż bywa możliwy, ale zawsze po wcześniejszej rozmowie — zadzwoń.' },
      { t: 'Karmię piersią', w: 'tak', o: 'Tak. Daj znać — dobiorę olejek bez intensywnych zapachów.' },
      { t: 'Mam opryszczkę, infekcję lub gorączkę', w: 'przeloz', o: 'Przełóżmy wizytę — bez opłaty. Wróć, gdy wszystko się wygoi.' },
      { t: 'Mam trądzik / stan zapalny skóry', w: 'zapytaj', o: 'Aktywne, ropne zmiany omijam; przy rozległym stanie zapalnym lepiej najpierw dermatolog.' },
      { t: 'Mam naczynka / trądzik różowaty', w: 'tak', o: 'Tak — pracuję wtedy łagodniej i chłodniejszymi dłońmi. Powiedz mi o tym na początku.' },
      { t: 'Zaciskam zęby / noszę aparat', w: 'tak', o: 'Tak, a nawet szczególnie — Zoga świetnie rozluźnia żuchwę.' },
      { t: 'Choroby tarczycy, serca, nadciśnienie, leki przeciwzakrzepowe', w: 'zapytaj', o: 'Zapytaj — czasem potrzebna jest zgoda lekarza albo łagodniejsza technika.' },
      { t: 'Noszę soczewki kontaktowe', w: 'tak', o: 'Tak. Weź pojemnik — zdejmiesz je na czas masażu okolic oczu.' },
    ];
    const ETYK = { tak: 'Tak', poczekaj: 'Poczekaj', zapytaj: 'Zapytaj mnie', przeloz: 'Przełóżmy' };
    const WAGA = { tak: 0, poczekaj: 1, zapytaj: 2, przeloz: 3 };
    const tel = K.telefon || '';
    const box = zrob(`<div class="dod dod-czymoge" id="czy-moge">
      <p class="etykieta">Czy mogę?</p>
      <h3 class="dod__tytul">Sprawdź, czy możesz <em>przyjść</em></h3>
      <p class="dod__lead">Zaznacz wszystko, co Cię dotyczy. <span class="przyklad">treść do sprawdzenia</span></p>
      <div class="dod-czipy dod-czymoge__lista">${SYT.map((s, i) => `<button type="button" class="dod-czip" aria-pressed="false" data-i="${i}">${s.t}</button>`).join('')}</div>
      <div class="dod-czymoge__wynik" aria-live="polite"></div>
      <p class="dod__drobne">To ogólne wskazówki, nie porada lekarska. W razie wątpliwości zadzwoń${tel ? `: <a href="tel:${tel.replace(/\s/g, '')}">${tel}</a>` : ''}.</p>
    </div>`);
    cel.appendChild(box);
    const wynik = box.querySelector('.dod-czymoge__wynik');
    const odswiez = () => {
      const wyb = [...box.querySelectorAll('.dod-czymoge__lista [aria-pressed="true"]')].map(b => SYT[+b.dataset.i]);
      if (!wyb.length) { wynik.innerHTML = '<p class="dod-czymoge__ok">Nic z listy? <strong>Zapraszam</strong> — możesz rezerwować śmiało.</p>'; return; }
      const max = wyb.reduce((m, s) => Math.max(m, WAGA[s.w]), 0);
      const podsum = ['Możesz rezerwować — wystarczy, że powiesz mi o tym na początku wizyty.', 'Możesz przyjść, ale trochę później:', 'Napisz albo zadzwoń przed rezerwacją:', 'Tym razem przełóżmy wizytę:'][max];
      wynik.innerHTML = `<p class="dod-czymoge__podsum dod-w--${Object.keys(WAGA)[max]}">${podsum}</p>
        <ul>${wyb.sort((a, b) => WAGA[b.w] - WAGA[a.w]).map(s => `<li><span class="dod-werdykt dod-w--${s.w}">${ETYK[s.w]}</span><span><strong>${s.t}.</strong> ${s.o}</span></li>`).join('')}</ul>`;
    };
    box.querySelector('.dod-czymoge__lista').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
      odswiez();
    });
    odswiez();
  });

  /* =================== SERIA: oś czasu =================== */
  czesc('seria', () => {
    const cel = document.querySelector('#cennik .sekcja__srodek');
    if (!cel) return;
    const doniczka = '<path d="M22 70 h36 l-5 24 h-26 Z" class="dod-seria__donica" stroke="#4a2a20" stroke-width="3" stroke-linejoin="round"/><rect x="18" y="64" width="44" height="9" rx="2" class="dod-seria__donica" stroke="#4a2a20" stroke-width="3"/>';
    const lisc = (x, y, r, s = 1) => `<ellipse cx="${x}" cy="${y}" rx="${9 * s}" ry="${5 * s}" transform="rotate(${r} ${x} ${y})" fill="#b9c7a5" stroke="#4a2a20" stroke-width="2.5"/>`;
    const RYS = [
      doniczka + '<ellipse cx="40" cy="62" rx="6" ry="4" fill="#c9a882" stroke="#4a2a20" stroke-width="2.5"/>',
      doniczka + '<path d="M40 64 v-14" stroke="#4a2a20" stroke-width="3" stroke-linecap="round"/>' + lisc(33, 48, -30) + lisc(47, 48, 30),
      doniczka + '<path d="M40 64 C 40 50, 42 40, 40 26" fill="none" stroke="#4a2a20" stroke-width="3" stroke-linecap="round"/>' + lisc(31, 52, -25) + lisc(49, 46, 25) + lisc(32, 36, -35, .9) + lisc(48, 30, 35, .8),
      doniczka + '<path d="M40 64 C 40 50, 42 38, 40 22" fill="none" stroke="#4a2a20" stroke-width="3" stroke-linecap="round"/>' + lisc(31, 52, -25) + lisc(49, 46, 25) + lisc(32, 38, -35, .9) +
        '<g class="dod-seria__kwiat">' + [0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="40" cy="12" rx="5" ry="8" transform="rotate(${a} 40 20)" class="dod-seria__platek" stroke="#4a2a20" stroke-width="2.5"/>`).join('') + '<circle cx="40" cy="20" r="5" fill="#e9b872" stroke="#4a2a20" stroke-width="2.5"/></g>',
    ];
    const ETAPY = [
      { k: '1. wizyta', t: 'Poznajemy się', o: 'Twarz rozluźniona i świeża przez 1–3 dni. Ja poznaję Twoją skórę i miejsca, które trzymają napięcie.' },
      { k: '2.–3. wizyta', t: 'Mięśnie zaczynają pamiętać', o: 'Co 7–10 dni. Efekt trzyma się dłużej, rano mniej opuchnięć, żuchwa luźniejsza.' },
      { k: '4.–5. wizyta', t: 'Efekt się utrwala', o: 'Wyraźniejszy owal, równiejszy koloryt — wyglądasz na wypoczętą nawet po gorszym tygodniu.' },
      { k: 'potem', t: 'Podtrzymanie', o: 'Wizyta raz na 3–4 tygodnie i kilka minut automasażu w domu.' },
    ];
    const seria = zabieg('kobido') ? Math.round(zabieg('kobido').cena * 5 * .9) : 990;
    const box = zrob(`<div class="dod dod-seria" id="seria">
      <p class="etykieta">Seria 5 zabiegów</p>
      <h3 class="dod__tytul">Co daje <em>seria?</em></h3>
      <ol class="dod-seria__os">${ETAPY.map((e, i) => `<li style="--i:${i}">
        <svg viewBox="0 0 80 100" aria-hidden="true">${RYS[i]}</svg>
        <span class="dod-seria__kiedy">${e.k}</span><strong>${e.t}</strong><p>${e.o}</p></li>`).join('')}</ol>
      <div class="dod-seria__cta"><p>Seria 5 zabiegów — <strong>−10%</strong>, od ${seria} zł. Efekty są indywidualne.</p>
        <a class="btn btn--glowny" href="#rezerwacja">Zacznij serię</a></div>
    </div>`);
    cel.appendChild(box);
    pokazPrzyPrzewinieciu(box.querySelector('.dod-seria__os'));
  });

  /* =================== 3 MINUTY AUTOMASAŻU =================== */
  czesc('automasaz', () => {
    const cel = document.getElementById('warsztaty');
    if (!cel) return;
    const lustro = d => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => `${300 - x} ${y}`);
    const KROKI = [
      { t: 'Ciepłe dłonie', o: 'Rozetrzyj kilka kropel olejku w dłoniach. Przyłóż je do policzków i weź trzy spokojne, głębokie oddechy.', d: null },
      { t: 'Szyja w dół', o: 'Od płatków uszu wzdłuż szyi aż do obojczyków — lekko, płasko całymi palcami. To otwiera limfie drogę.', d: 'M84 172 C 100 200, 112 230, 116 270' },
      { t: 'Wzdłuż żuchwy', o: 'Zegnij palce i knykciami przesuwaj od brody do uszu, wzdłuż kości żuchwy. Na końcu delikatnie dociśnij.', d: 'M140 226 C 118 224, 96 204, 82 176' },
      { t: 'Policzki w górę', o: 'Od kącików ust ku skroniom, całą dłonią, powoli. Jakbyś chciała unieść policzki o centymetr.', d: 'M134 194 C 114 178, 98 154, 86 126' },
      { t: 'Pod oczami', o: 'Opuszkami serdecznych palców — najdelikatniej — od nasady nosa do skroni. Bez ciągnięcia skóry.', d: 'M138 160 C 126 166, 110 166, 94 154' },
      { t: 'Czoło i skronie', o: 'Od środka czoła na boki, aż do skroni. Zakończ trzema okrążeniami skroni i spokojnym wydechem.', d: 'M150 104 C 132 98, 108 100, 86 116' },
    ];
    const SEK = 30;
    const sciezki = KROKI.map((k, i) => !k.d ? `<g class="dod-am__krok" data-k="${i}"><ellipse cx="108" cy="176" rx="22" ry="30" class="dod-am__dlon"/><ellipse cx="192" cy="176" rx="22" ry="30" class="dod-am__dlon"/></g>`
      : `<g class="dod-am__krok" data-k="${i}">${[k.d, lustro(k.d)].map(d => `<path d="${d}" pathLength="100" class="dod-am__slad"/>
        <circle r="7" class="dod-am__palec">${malyRuch ? '' : `<animateMotion dur="2.4s" repeatCount="indefinite" path="${d}" keyPoints="0;1;1" keyTimes="0;.75;1" calcMode="linear"/>`}</circle>`).join('')}</g>`).join('');
    const box = zrob(`<div class="dod dod-am sekcja__srodek" id="automasaz">
      <div class="dod-am__rys">${twarz('dod-am__svg', sciezki)}
        <svg class="dod-am__zegar" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19" class="dod-am__zegar-tlo"/><circle cx="22" cy="22" r="19" pathLength="100" class="dod-am__zegar-pasek"/></svg>
        <span class="dod-am__sek" aria-hidden="true">30</span>
      </div>
      <div class="dod-am__opis">
        <p class="etykieta">Spróbuj w domu</p>
        <h3 class="dod__tytul">3 minuty <em>automasażu</em></h3>
        <p class="dod-am__licznik"></p>
        <div class="dod-am__tekst" aria-live="polite"></div>
        <div class="dod__przyciski">
          <button type="button" class="btn btn--okragly" data-am="wstecz" aria-label="Poprzedni krok">←</button>
          <button type="button" class="btn btn--glowny dod-am__start" data-am="start">Start</button>
          <button type="button" class="btn btn--okragly" data-am="dalej" aria-label="Następny krok">→</button>
        </div>
        <p class="dod__drobne">Ruchy zawsze od środka twarzy na zewnątrz i w dół szyi. Chcesz nauczyć się więcej? <a href="#warsztaty">Przyjdź na warsztaty</a>.</p>
      </div>
    </div>`);
    cel.appendChild(box);
    const tekst = box.querySelector('.dod-am__tekst');
    const licznik = box.querySelector('.dod-am__licznik');
    const sek = box.querySelector('.dod-am__sek');
    const start = box.querySelector('.dod-am__start');
    let krok = 0, zostalo = SEK, timer = null;
    const rysuj = () => {
      box.querySelectorAll('.dod-am__krok').forEach(g => g.classList.toggle('is-aktywny', +g.dataset.k === krok));
      licznik.textContent = `Krok ${krok + 1} z ${KROKI.length}`;
      tekst.innerHTML = `<p class="dod-am__nazwa">${KROKI[krok].t}</p><p>${KROKI[krok].o}</p>`;
      sek.textContent = zostalo;
      box.style.setProperty('--postep', (SEK - zostalo) / SEK);
    };
    const stop = () => { clearInterval(timer); timer = null; start.textContent = 'Start'; box.classList.remove('is-gra'); };
    const idz = n => { krok = (n + KROKI.length) % KROKI.length; zostalo = SEK; rysuj(); };
    box.addEventListener('click', e => {
      const a = e.target.closest('[data-am]')?.dataset.am; if (!a) return;
      if (a === 'wstecz') idz(krok - 1);
      if (a === 'dalej') idz(krok + 1);
      if (a === 'start') {
        if (timer) return stop();
        if (krok === KROKI.length - 1 && zostalo === 0) idz(0);
        start.textContent = 'Pauza'; box.classList.add('is-gra');
        timer = setInterval(() => {
          zostalo--;
          if (zostalo <= 0) {
            if (krok === KROKI.length - 1) { zostalo = 0; rysuj(); stop(); tekst.innerHTML = '<p class="dod-am__nazwa">Gotowe ♡</p><p>Trzy minuty dla siebie. Zrób to wieczorem przez tydzień i zobacz, jak twarz rano mniej puchnie.</p>'; return; }
            idz(krok + 1); return;
          }
          rysuj();
        }, 1000);
      }
    });
    rysuj();
  });

  /* =================== POLEĆ PRZYJACIÓŁCE =================== */
  czesc('polecenie', () => {
    const cel = document.querySelector('#opinie .sekcja__srodek');
    if (!cel) return;
    const RABAT = '−10%';
    const adres = location.origin + location.pathname;
    const box = zrob(`<div class="dod dod-polec" id="polec">
      <svg class="dod-polec__rys" viewBox="0 0 220 130" aria-hidden="true">
        <g class="dod-polec__para"><path d="M72 40 q4 -10 0 -20 q-4 -10 0 -18" /><path d="M150 40 q4 -10 0 -20 q-4 -10 0 -18" /></g>
        <g class="dod-polec__kubek dod-polec__kubek--l"><path d="M40 50 h64 l-6 52 q-2 14 -16 14 h-20 q-14 0 -16 -14 Z" class="dod-polec__k1" stroke="#4a2a20" stroke-width="3.5" stroke-linejoin="round"/>
          <path d="M42 64 q-22 2 -18 20 q4 14 20 10" fill="none" stroke="#4a2a20" stroke-width="3.5"/><path d="M50 72 h44" stroke="#fff" stroke-width="4" opacity=".5" stroke-linecap="round"/></g>
        <g class="dod-polec__kubek dod-polec__kubek--p"><path d="M118 50 h64 l-6 52 q-2 14 -16 14 h-20 q-14 0 -16 -14 Z" class="dod-polec__k2" stroke="#4a2a20" stroke-width="3.5" stroke-linejoin="round"/>
          <path d="M180 64 q22 2 18 20 q-4 14 -20 10" fill="none" stroke="#4a2a20" stroke-width="3.5"/><path d="M126 72 h44" stroke="#fff" stroke-width="4" opacity=".5" stroke-linecap="round"/></g>
        <path d="M110 22 q-8 -10 -14 -4 q-6 7 14 20 q20 -13 14 -20 q-6 -6 -14 4 Z" class="dod-polec__serce" stroke="#4a2a20" stroke-width="2.5"/>
      </svg>
      <div class="dod-polec__tresc">
        <p class="etykieta">Poleć przyjaciółce</p>
        <h3 class="dod__tytul">Razem <em>przyjemniej</em></h3>
        <p class="dod__lead">Ona dostaje <strong>${RABAT}</strong> na pierwszą wizytę, Ty — <strong>${RABAT}</strong> na następną. <span class="przyklad">zasady do ustalenia</span></p>
        <form class="dod-polec__form">
          <label class="dod-polec__pole"><span>Twoje imię</span><input name="imie" maxlength="20" autocomplete="given-name" placeholder="np. Ania" required></label>
          <button class="btn btn--glowny" type="submit">Utwórz kod</button>
        </form>
        <div class="dod-polec__wynik" aria-live="polite"></div>
      </div>
    </div>`);
    cel.appendChild(box);
    const wynik = box.querySelector('.dod-polec__wynik');
    const bezOgonkow = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l').replace(/Ł/g, 'L').replace(/[^a-z]/gi, '').toUpperCase();
    box.querySelector('form').addEventListener('submit', e => {
      e.preventDefault();
      const imie = e.target.imie.value.trim().split(/\s+/)[0];
      if (!imie) return e.target.imie.focus();
      const kod = 'OD-' + (bezOgonkow(imie).slice(0, 10) || 'PRZYJACIOLKI');
      const msg = `Hej! Byłam na masażu twarzy w Kothe. i bardzo polecam ♡ Z moim kodem ${kod} masz ${RABAT} na pierwszą wizytę: ${adres}`;
      const enc = encodeURIComponent(msg);
      wynik.innerHTML = `<div class="dod-polec__kod"><span>Twój kod</span><strong>${kod}</strong></div>
        <p class="dod-polec__msg">${msg.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>
        <div class="dod__przyciski">
          <button type="button" class="btn" data-kopiuj>Kopiuj wiadomość</button>
          <a class="btn" href="sms:?&body=${enc}">SMS</a>
          <a class="btn" href="https://wa.me/?text=${enc}" target="_blank" rel="noopener">WhatsApp</a>
          ${navigator.share ? '<button type="button" class="btn" data-udostepnij>Udostępnij…</button>' : ''}
        </div>`;
      wynik.querySelector('[data-kopiuj]').addEventListener('click', async ev => {
        try { await navigator.clipboard.writeText(msg); ev.target.textContent = 'Skopiowano ✓'; } catch { ev.target.textContent = 'Zaznacz i skopiuj ręcznie'; }
      });
      wynik.querySelector('[data-udostepnij]')?.addEventListener('click', () => navigator.share({ text: msg }).catch(() => {}));
      if (!malyRuch) box.classList.remove('is-toast'), void box.offsetWidth, box.classList.add('is-toast');
    });
  });
})();
