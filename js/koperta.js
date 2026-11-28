// Kothe. – „voucher w bibule” (PODGLĄD, domyślnie wyłączony).
// Karta vouchera w sekcji #vouchery jest zawinięta w bibułę jak japońskie furoshiki: przewiązana sznurkiem na kokardę,
// pod sznurek wsunięty dmuchawiec, z kokardy zwisa bilecik „dla …” (zmienia się na żywo z formularza).
// Klik / Enter / Spacja: kokarda się rozwiązuje, sznurek zsuwa, nasiona dmuchawca odlatują z wiatrem,
// a cztery płaty bibuły rozkładają się jak płatki kwiatu. Na końcu zostaje zwykła karta – DOM wraca do stanu sprzed.
// Włączanie: ?koperta=1 w adresie albo kopertaVouchera: true w js/config.js. Przy prefers-reduced-motion – od razu karta.
(() => {
  const K = window.KOTHE || {};
  const param = new URLSearchParams(location.search).get('koperta');
  const wlaczone = param === '1' || (param !== '0' && K.kopertaVouchera === true);
  if (!wlaczone || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const sekcja = document.getElementById('vouchery');
  const bon = sekcja && sekcja.querySelector('.bon');
  if (!bon) return;

  // sznurek = dwie kreski: gruby kontur (tusz) + kolor w środku – jak grube kontury w martwej naturze z hero
  const sznur = (d, klasa = '') =>
    `<g class="${klasa}"><path d="${d}" class="koperta__sznur-kontur" pathLength="1"/><path d="${d}" class="koperta__sznur-kolor" pathLength="1"/></g>`;

  // płaty bibuły (viewBox 330×200 = proporcje karty 1.65); końcówki lekko zaokrąglone, krawędzie lekko wybrzuszone
  const platy = {
    lewy:  'M-3 -3 V203 C 40 180, 130 130, 194 107 Q 204 100 194 93 C 130 70, 40 20, -3 -3 Z',
    prawy: 'M333 -3 V203 C 290 180, 200 130, 136 107 Q 126 100 136 93 C 200 70, 290 20, 333 -3 Z',
    dol:   'M-3 203 H333 C 300 170, 220 106, 174 87 Q 165 82 156 87 C 110 106, 30 170, -3 203 Z',
    gora:  'M-3 -3 H333 C 300 32, 220 94, 174 113 Q 165 118 156 113 C 110 94, 30 32, -3 -3 Z',
  };
  // zagniecenia bibuły – krótkie, delikatne kreski
  const zagniecenia = {
    lewy:  'M18 58 l20 12 M24 148 l18 -9 M74 96 l24 4 M52 120 l14 -4',
    prawy: 'M312 56 l-18 12 M306 146 l-20 -10 M258 104 l-22 -3 M276 82 l-14 -2',
    dol:   'M84 186 l12 -10 M238 188 l-10 -12 M164 136 l4 -14 M120 170 l10 -4',
    gora:  'M80 14 l14 10 M244 12 l-12 12 M166 62 l-3 16 M206 40 l-10 6',
  };
  const plat = nazwa => `<svg class="koperta__plat koperta__plat--${nazwa}" viewBox="0 0 330 200" aria-hidden="true">
      <path d="${platy[nazwa]}" class="koperta__bibula"/>
      <path d="${zagniecenia[nazwa]}" class="koperta__zagniecenie"/>
    </svg>`;

  // nasiona dmuchawca (jak lecące nasionka w logo): stała pseudolosowość, żeby zawsze wyglądało tak samo
  let ziarno = 7;
  const los = () => ((ziarno = (ziarno * 9301 + 49297) % 233280) / 233280);
  const nasiona = Array.from({ length: 15 }, (_, i) => {
    const kat = Math.round(i * 24 + los() * 10 - 5);
    const s = [
      `--kat:${kat}deg`,
      `--kat2:${Math.round(los() * 50 - 25)}deg`,
      `--dx:${Math.round(150 + los() * 260)}px`,
      `--dy:${Math.round(-40 - los() * 190)}px`,
      `--czas:${(1.7 + los() * 1.1).toFixed(2)}s`,
      `--opozn:${(0.25 + los() * 0.55).toFixed(2)}s`,
    ].join(';');
    return `<span class="koperta__nasiono" style="${s}"><svg viewBox="0 0 20 30"><path d="M10 22.5 V12 M10 12 L2.5 6 M10 12 L5 3 M10 12 L8.2 1.6 M10 12 L11.8 1.6 M10 12 L15 3 M10 12 L17.5 6"/><ellipse cx="10" cy="26" rx="1.6" ry="2.8"/></svg></span>`;
  }).join('');

  const scena = document.createElement('div');
  scena.className = 'koperta-scena';
  bon.before(scena);
  scena.append(bon);

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'koperta';
  btn.setAttribute('aria-label', 'Otwórz zawiniątko z voucherem – pod spodem zobaczysz podgląd karty');
  btn.innerHTML = `
    ${plat('lewy')}${plat('prawy')}${plat('dol')}${plat('gora')}
    <svg class="koperta__wiazanie" viewBox="0 0 330 200" aria-hidden="true">
      <g class="koperta__lodyga">
        <path d="M112 168 C 150 132, 196 96, 238 46" class="koperta__lodyga-kontur"/>
        <path d="M112 168 C 150 132, 196 96, 238 46" class="koperta__lodyga-kolor"/>
        <path d="M232 54 C 226 54, 222 50, 220 46 M234 54 C 236 60, 234 64, 230 67" class="koperta__lodyga-listek"/>
      </g>
      ${sznur('M165 100 H-3', 'koperta__sznur koperta__sznur--1')}
      ${sznur('M165 100 H333', 'koperta__sznur koperta__sznur--2')}
      ${sznur('M165 100 V-3', 'koperta__sznur koperta__sznur--3')}
      ${sznur('M165 100 V203', 'koperta__sznur koperta__sznur--4')}
      <g class="koperta__kokarda">
        ${sznur('M165 100 C 146 72, 116 74, 120 94 C 123 108, 146 108, 165 100')}
        ${sznur('M165 100 C 188 76, 218 82, 212 102 C 207 114, 184 108, 165 100')}
        ${sznur('M165 100 C 158 116, 146 128, 136 142', 'koperta__ogonek')}
        ${sznur('M165 100 C 174 116, 186 124, 198 128')}
        <ellipse cx="165" cy="100" rx="7.5" ry="6" class="koperta__wezel"/>
      </g>
    </svg>
    <span class="koperta__dmuchawiec" aria-hidden="true"><i class="koperta__puch"></i>${nasiona}<i class="koperta__glowka"></i></span>
    <span class="koperta__bilecik" aria-hidden="true"><span class="koperta__dla">dla Ciebie</span><span class="koperta__podpowiedz">pociągnij sznurek</span></span>`;
  scena.append(btn);
  sekcja.classList.add('koperta-aktywna');

  // bilecik pokazuje to samo „dla …” co karta (formularz zmienia kartę – my tylko kopiujemy tekst)
  const dlaKarta = bon.querySelector('[data-bon-dla]');
  const dlaBilecik = btn.querySelector('.koperta__dla');
  const kopiuj = () => { if (dlaKarta) dlaBilecik.textContent = dlaKarta.textContent; };
  kopiuj();
  const obserwator = dlaKarta ? new MutationObserver(kopiuj) : null;
  obserwator?.observe(dlaKarta, { childList: true, characterData: true, subtree: true });

  btn.addEventListener('click', () => {
    if (btn.classList.contains('koperta--otwiera')) return;
    btn.classList.add('koperta--otwiera');
    btn.setAttribute('aria-hidden', 'true');
    bon.classList.add('bon--odsloniety');
    const mialFokus = document.activeElement === btn;
    setTimeout(() => {
      obserwator?.disconnect();
      bon.classList.remove('bon--odsloniety');  // przed przeniesieniem – inaczej animacja odpaliłaby się drugi raz
      scena.replaceWith(bon);       // DOM jak bez koperty
      sekcja.classList.remove('koperta-aktywna');
      // fokus nie może zniknąć razem z przyciskiem – przenosimy go do formularza vouchera
      if (mialFokus) sekcja.querySelector('.voucher-form input, .voucher-form select')?.focus({ preventScroll: true });
    }, 3000);
  });
})();
