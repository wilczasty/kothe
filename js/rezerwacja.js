// Kothe. – rezerwacja terminu (3 kroki). Bez adresu w config.js działa w trybie demonstracyjnym:
// zajęte godziny są losowane (zawsze tak samo dla danego dnia), a nic nie jest wysyłane.
(() => {
  const K = window.KOTHE;
  const form = document.querySelector('.rez');
  if (!form || !K) return;

  const kroki = [...form.querySelectorAll('.rez__krok')];
  const pasek = [...form.querySelectorAll('.rez__kroki li')];
  const uslugi = form.querySelector('.rez__uslugi');
  const dniEl = form.querySelector('.kalendarz__dni');
  const zakresEl = form.querySelector('.kalendarz__miesiac');
  const godzInfo = form.querySelector('.godziny__info');
  const godzLista = form.querySelector('.godziny__lista');
  const blad = form.querySelector('.rez__blad');
  const gotowe = form.querySelector('.rez__gotowe');
  const demo = !K.skryptUrl;

  const stan = { krok: 1, zabieg: null, dzien: null, godzina: null, strona: 0 };
  const DZIEN_MS = 864e5;
  const dzis = new Date(); dzis.setHours(0, 0, 0, 0);
  const fmtDzien = new Intl.DateTimeFormat('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' });
  const fmtKrotki = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'short' });
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const hhmm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const zabiegById = id => K.zabiegi.find(z => z.id === id);

  // ---------- krok 1: lista zabiegów ----------
  uslugi.innerHTML = K.zabiegi.map(z => `
    <label class="usluga"><input type="radio" name="zabieg" value="${z.id}">
      <span><em>${z.cena} zł</em><strong>${z.nazwa}</strong><small>${z.min} min</small></span></label>`).join('');
  uslugi.addEventListener('change', e => {
    stan.zabieg = zabiegById(e.target.value);
    stan.godzina = null;
    blad.textContent = '';
  });

  // ---------- krok 2: kalendarz ----------
  function wolneGodziny(d) {
    const g = K.godziny[d.getDay()];
    if (!g || !stan.zabieg) return [];
    const teraz = new Date();
    const wynik = [];
    for (let m = g[0] * 60; m + stan.zabieg.min <= g[1] * 60; m += K.krokMin) {
      const start = new Date(d); start.setMinutes(m);
      if (start - teraz < 2 * 3600e3) continue;          // min. 2 h wyprzedzenia
      if (demo && zajete(iso(d), m)) continue;
      wynik.push(m);
    }
    return wynik;
  }
  // tryb demo: stała „losowość” zajętych terminów dla danego dnia
  function zajete(dzien, m) {
    let h = 2166136261;
    for (const c of dzien + m) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return (h >>> 0) % 10 < 4;
  }

  function rysujKalendarz() {
    const poniedzialek = new Date(dzis); poniedzialek.setDate(dzis.getDate() - ((dzis.getDay() + 6) % 7) + stan.strona * 14);
    const koniec = new Date(dzis.getTime() + K.dniDoPrzodu * DZIEN_MS);
    const ostatni = new Date(poniedzialek.getTime() + 13 * DZIEN_MS);
    zakresEl.textContent = `${fmtKrotki.format(poniedzialek)} – ${fmtKrotki.format(ostatni)}`;
    form.querySelector('[data-tydz="-1"]').disabled = stan.strona === 0;
    form.querySelector('[data-tydz="1"]').disabled = ostatni >= koniec;

    let html = ['pn', 'wt', 'śr', 'cz', 'pt', 'sb', 'nd'].map(d => `<span class="kalendarz__naglowek">${d}</span>`).join('');
    for (let i = 0; i < 14; i++) {
      const d = new Date(poniedzialek.getTime() + i * DZIEN_MS);
      d.setHours(0, 0, 0, 0);
      const ile = d < dzis || d > koniec ? 0 : wolneGodziny(d).length;
      const wybrany = stan.dzien && iso(stan.dzien) === iso(d);
      const opis = ile ? `${ile} wolnych` : (K.godziny[d.getDay()] ? 'brak' : 'nieczynne');
      const krotko = ile ? `${ile}<span class="dzien__dlugie"> wolnych</span>` : (K.godziny[d.getDay()] ? '–' : '<span class="dzien__dlugie">nieczynne</span>');
      html += `<button type="button" class="dzien" data-dzien="${iso(d)}" ${ile ? '' : 'disabled'} aria-pressed="${wybrany}"
        aria-label="${fmtDzien.format(d)}, ${opis}">${d.getDate()}<small>${d < dzis || d > koniec ? '' : krotko}</small></button>`;
    }
    dniEl.innerHTML = html;
  }

  function rysujGodziny() {
    if (!stan.dzien) { godzInfo.textContent = 'Najpierw wybierz dzień.'; godzLista.innerHTML = ''; return; }
    const lista = wolneGodziny(stan.dzien);
    godzInfo.textContent = `${fmtDzien.format(stan.dzien)} — wolne godziny:`;
    godzLista.innerHTML = lista.map(m => `<button type="button" class="godzina" data-godz="${hhmm(m)}" aria-pressed="${stan.godzina === hhmm(m)}">${hhmm(m)}</button>`).join('');
  }

  dniEl.addEventListener('click', e => {
    const b = e.target.closest('[data-dzien]');
    if (!b) return;
    const [r, m, d] = b.dataset.dzien.split('-').map(Number);
    stan.dzien = new Date(r, m - 1, d);
    stan.godzina = null;
    blad.textContent = '';
    rysujKalendarz(); rysujGodziny();
  });
  godzLista.addEventListener('click', e => {
    const b = e.target.closest('[data-godz]');
    if (!b) return;
    stan.godzina = b.dataset.godz;
    blad.textContent = '';
    rysujGodziny();
  });
  form.querySelectorAll('[data-tydz]').forEach(b => b.addEventListener('click', () => {
    stan.strona = Math.max(0, stan.strona + Number(b.dataset.tydz));
    rysujKalendarz();
  }));

  // ---------- przełączanie kroków ----------
  function pokaz(n) {
    stan.krok = n;
    kroki.forEach(k => { k.hidden = Number(k.dataset.krok) !== n; });
    pasek.forEach(li => {
      const nr = Number(li.dataset.krokNr);
      li.classList.toggle('jest-aktywny', nr === n);
      li.classList.toggle('jest-zrobiony', nr < n);
    });
    blad.textContent = '';
    if (n === 2) { rysujKalendarz(); rysujGodziny(); }
    if (n === 3) {
      form.querySelector('.rez__podsumowanie').innerHTML =
        `<strong>${stan.zabieg.nazwa}</strong> · ${stan.zabieg.min} min · ${stan.zabieg.cena} zł<br>${fmtDzien.format(stan.dzien)}, godz. ${stan.godzina}`;
    }
  }
  function sprawdz(n) {
    if (n === 1 && !stan.zabieg) return 'Wybierz zabieg.';
    if (n === 2 && (!stan.dzien || !stan.godzina)) return 'Wybierz dzień i godzinę.';
    return '';
  }
  // komunikat błędu jest w kroku 3 – w krokach 1–2 pokazujemy go pod przyciskami
  function pokazBlad(tekst) {
    blad.textContent = tekst;
    kroki[stan.krok - 1].querySelector('.rez__nawigacja').before(blad);
  }
  form.addEventListener('click', e => {
    if (e.target.closest('[data-dalej]')) {
      const b = sprawdz(stan.krok);
      if (b) return pokazBlad(b);
      pokaz(stan.krok + 1);
    } else if (e.target.closest('[data-wstecz]')) {
      pokaz(stan.krok - 1);
    } else if (e.target.closest('[data-od-nowa]')) {
      form.reset();
      Object.assign(stan, { zabieg: null, dzien: null, godzina: null, strona: 0 });
      gotowe.hidden = true;
      form.querySelector('.rez__kroki').hidden = false;
      pokaz(1);
    }
  });

  // ---------- wysyłka ----------
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const dane = Object.fromEntries(new FormData(form));
    const cyfry = (dane.telefon || '').replace(/\D/g, '');
    if (!dane.imie?.trim()) return pokazBlad('Podaj imię i nazwisko.');
    if (cyfry.length < 9) return pokazBlad('Podaj numer telefonu (9 cyfr).');
    if (!dane.zgoda) return pokazBlad('Zaznacz zgodę na przetwarzanie danych.');

    const rezerwacja = { typ: 'rezerwacja',
      zabieg: stan.zabieg.nazwa, min: stan.zabieg.min, cena: stan.zabieg.cena,
      data: iso(stan.dzien), godzina: stan.godzina,
      imie: dane.imie.trim(), telefon: dane.telefon.trim(), email: dane.email || '', uwagi: dane.uwagi || '',
    };
    const kiedy = `${fmtDzien.format(stan.dzien)}, godz. ${stan.godzina}`;
    let tekst;
    if (demo) {
      tekst = `To wersja demonstracyjna — rezerwacja <strong>${rezerwacja.zabieg}</strong> (${kiedy}) nie została nigdzie wysłana. Aby umówić wizytę, zadzwoń: <a href="tel:${K.telefon.replace(/\s/g, '')}">${K.telefon}</a>.`;
    } else {
      try {
        await fetch(K.skryptUrl, { method: 'POST', body: JSON.stringify(rezerwacja), headers: { 'Content-Type': 'text/plain' } });
        tekst = `Zarezerwowano <strong>${rezerwacja.zabieg}</strong> — ${kiedy}. Potwierdzenie przyjdzie SMS-em.`;
      } catch {
        return pokazBlad(`Nie udało się wysłać rezerwacji. Zadzwoń: ${K.telefon}.`);
      }
    }
    kroki.forEach(k => { k.hidden = true; });
    form.querySelector('.rez__kroki').hidden = true;
    gotowe.querySelector('.rez__gotowe-tekst').innerHTML = tekst;
    gotowe.hidden = false;
    gotowe.focus();
  });

  // ---------- wybór z lupy („Zarezerwuj”) ----------
  window.addEventListener('kothe:wybierz-zabieg', e => {
    const z = zabiegById(e.detail);
    if (!z) return;
    gotowe.hidden = true;
    form.querySelector('.rez__kroki').hidden = false;
    form.querySelector(`input[name="zabieg"][value="${z.id}"]`).checked = true;
    stan.zabieg = z; stan.godzina = null;
    pokaz(2);
  });
})();
