// Kothe. – tablice zabiegów i lupa
(() => {
  const warstwa = document.querySelector('.lupa-warstwa');
  const uklad = warstwa.querySelector('.lupa-uklad');
  const lupa = warstwa.querySelector('.lupa');
  const wnetrze = warstwa.querySelector('.lupa__wnetrze');
  const opis = warstwa.querySelector('.opis');
  const opisTresc = warstwa.querySelector('.opis__tresc');
  const okazy = [...document.querySelectorAll('.okaz')];
  const bezRuchu = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EASE = 'cubic-bezier(.2,.9,.25,1.05)';

  let aktywny = null;   // przycisk okazu, który jest pod lupą
  let trwa = false;     // animacja w toku

  // wariant rysunków: <html data-zabiegi="proste|dojrzale|anatomia"> (szablony z końcówką -d; anatomia = baza -a z mięśniami)
  function ilustracja(zabieg) {
    const w = document.documentElement.dataset.zabiegi;
    const d = w === 'dojrzale' || w === 'anatomia' ? '-d' : '';
    const baza = document.getElementById('ilustracja-baza' + (w === 'anatomia' ? '-a' : d)).content.cloneNode(true);
    const rys = document.getElementById('zabieg-rys-' + zabieg + d).content.querySelector('svg');
    const cel = baza.querySelector('.ilustracja__zabieg');
    [...rys.children].forEach(el => cel.appendChild(el.cloneNode(true)));
    return baza;
  }

  function wypelnij(okaz) {
    const z = okaz.dataset.zabieg;
    // kolory okazu przechodzą na lupę i opis
    ['--kolor', '--jasny'].forEach(v => uklad.style.setProperty(v, getComputedStyle(okaz).getPropertyValue(v)));
    wnetrze.replaceChildren(ilustracja(z));
    const art = document.querySelector(`[data-zabieg-tresc="${z}"]`).cloneNode(true);
    art.removeAttribute('id');
    art.querySelector('h3').id = 'lupa-tytul';
    opisTresc.replaceChildren(...art.childNodes);
  }

  // wektor od środka lupy (w miejscu docelowym) do środka okazu + skala
  function przesuniecie(okaz) {
    const a = okaz.querySelector('.okaz__winieta').getBoundingClientRect();
    const b = lupa.getBoundingClientRect();
    return {
      dx: a.left + a.width / 2 - (b.left + b.width / 2),
      dy: a.top + a.height / 2 - (b.top + b.height / 2),
      s: a.width / b.width,
    };
  }

  function animujLupe(okaz, kierunek) {
    const { dx, dy, s } = przesuniecie(okaz);
    const maly = `translate(${dx}px, ${dy}px) scale(${s})`;
    const ramki = [{ transform: maly, opacity: .6 }, { transform: 'none', opacity: 1 }];
    const czas = 620;
    const opcje = { duration: czas, easing: EASE, direction: kierunek, fill: 'both' };
    // treść w środku „przybliża się” dodatkowo – efekt powiększenia
    const zoom = [{ transform: 'scale(.45) rotate(-8deg)' }, { transform: 'none' }];
    const opisRamki = [{ opacity: 0, transform: 'translateX(-30px) scale(.96)' }, { opacity: 1, transform: 'none' }];
    const tlo = [{ opacity: 0 }, { opacity: 1 }];
    return Promise.all([
      lupa.animate(ramki, opcje).finished,
      wnetrze.animate(zoom, opcje).finished,
      opis.animate(opisRamki, { ...opcje, duration: 380, delay: kierunek === 'normal' ? 300 : 0 }).finished,
      warstwa.animate(tlo, { ...opcje, duration: 300, delay: kierunek === 'normal' ? 0 : 320 }).finished,
    ]);
  }

  async function otworz(okaz) {
    if (trwa) return;
    trwa = true;
    aktywny = okaz;
    wypelnij(okaz);
    warstwa.hidden = false;
    document.body.classList.add('lupa-otwarta');
    okaz.classList.add('jest-pod-lupa');
    if (!bezRuchu) await animujLupe(okaz, 'normal');
    opis.querySelector('.opis__zamknij').focus({ preventScroll: true });
    trwa = false;
  }

  async function zamknij() {
    if (trwa || !aktywny) return;
    trwa = true;
    if (!bezRuchu) await animujLupe(aktywny, 'reverse');
    warstwa.hidden = true;
    document.body.classList.remove('lupa-otwarta');
    aktywny.classList.remove('jest-pod-lupa');
    lupa.getAnimations().concat(wnetrze.getAnimations(), opis.getAnimations(), warstwa.getAnimations()).forEach(a => a.cancel());
    aktywny.focus({ preventScroll: true });
    aktywny = null;
    trwa = false;
  }

  async function przelacz(krok) {
    if (trwa || !aktywny) return;
    const nast = okazy[(okazy.indexOf(aktywny) + krok + okazy.length) % okazy.length];
    trwa = true;
    const opcje = { duration: 220, easing: 'ease-in', fill: 'both' };
    if (!bezRuchu) await Promise.all([
      wnetrze.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${-krok * 40}%) scale(.7)`, opacity: 0 }], opcje).finished,
      opisTresc.animate([{ opacity: 1 }, { opacity: 0 }], opcje).finished,
    ]);
    aktywny.classList.remove('jest-pod-lupa');
    aktywny = nast;
    aktywny.classList.add('jest-pod-lupa');
    wypelnij(nast);
    if (!bezRuchu) await Promise.all([
      wnetrze.animate([{ transform: `translateX(${krok * 40}%) scale(.7)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { ...opcje, easing: EASE, duration: 380 }).finished,
      opisTresc.animate([{ opacity: 0 }, { opacity: 1 }], { ...opcje, duration: 300 }).finished,
    ]);
    trwa = false;
  }

  // miniatury na tablicach atlasu (statyczne – ruch jest dopiero pod lupą)
  const rysujOkazy = () => okazy.forEach(o => o.querySelector('.okaz__winieta').replaceChildren(ilustracja(o.dataset.zabieg)));
  rysujOkazy();
  window.addEventListener('kothe:zabiegi', rysujOkazy);

  okazy.forEach(o => o.addEventListener('click', () => otworz(o)));
  opis.querySelector('.opis__zamknij').addEventListener('click', zamknij);
  opis.querySelectorAll('[data-krok]').forEach(b => b.addEventListener('click', () => przelacz(+b.dataset.krok)));
  opis.querySelector('[data-zarezerwuj]').addEventListener('click', async e => {
    e.preventDefault();
    const zabieg = aktywny.dataset.zabieg;
    await zamknij();
    window.dispatchEvent(new CustomEvent('kothe:wybierz-zabieg', { detail: zabieg }));
    document.getElementById('rezerwacja').scrollIntoView({ behavior: bezRuchu ? 'auto' : 'smooth' });
  });
  // klik obok lupy i opisu zamyka
  warstwa.addEventListener('click', e => { if (!e.target.closest('.lupa, .opis')) zamknij(); });

  document.addEventListener('keydown', e => {
    if (warstwa.hidden) return;
    if (e.key === 'Escape') zamknij();
    else if (e.key === 'ArrowRight') przelacz(1);
    else if (e.key === 'ArrowLeft') przelacz(-1);
    else if (e.key === 'Tab') { // fokus zostaje w okienku
      const f = [...opis.querySelectorAll('button, a[href]')];
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f.at(-1).focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });

  // lekki „paralaksa” w lupie – ilustracja podąża za kursorem
  lupa.addEventListener('pointermove', e => {
    if (bezRuchu || trwa) return;
    const r = lupa.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    const svg = wnetrze.querySelector('.ilustracja');
    if (svg) svg.style.transform = `scale(1.08) translate(${-x * 6}%, ${-y * 6}%)`;
  });
  lupa.addEventListener('pointerleave', () => {
    const svg = wnetrze.querySelector('.ilustracja');
    if (svg) svg.style.transform = '';
  });
})();

// ---------- efekty: suwak przed/po ----------
document.querySelectorAll('.porownanie__suwak').forEach(s => {
  const okno = s.closest('.porownanie__okno');
  s.addEventListener('input', () => okno.style.setProperty('--poz', s.value + '%'));
});

// ---------- mapa: ładowana dopiero po kliknięciu (bez ciasteczek Google wcześniej) ----------
document.querySelectorAll('.mapa').forEach(m => {
  m.querySelector('.mapa__wlacz').addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = 'https://maps.google.com/maps?q=' + encodeURIComponent(m.dataset.mapa) + '&z=16&output=embed';
    f.title = 'Mapa dojazdu do gabinetu';
    f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    m.replaceChildren(f);
  });
});
