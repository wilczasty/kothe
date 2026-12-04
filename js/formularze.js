// Kothe. – vouchery, newsletter, warsztaty, popup z kodem, menu mobilne i przełącznik wersji A/B.
(() => {
  const K = window.KOTHE;
  const demo = !K.skryptUrl;
  const fmtData = new Intl.DateTimeFormat('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' });
  const pamiec = {   // localStorage bywa zablokowany – wtedy po prostu nic nie pamiętamy
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* trudno */ } },
  };

  async function wyslij(dane) {
    if (demo) return;
    await fetch(K.skryptUrl, { method: 'POST', body: JSON.stringify(dane), headers: { 'Content-Type': 'text/plain' } });
  }
  function pokazGotowe(form, html) {
    const g = form.nextElementSibling;
    form.hidden = true;
    g.innerHTML = html;
    g.hidden = false;
    g.focus({ preventScroll: true });
  }
  const notkaDemo = () => demo ? '<br><small class="formularz__demo">(wersja demonstracyjna — nic nie zostało wysłane)</small>' : '';
  const emailOk = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e || '');

  // ---------- voucher ----------
  const vf = document.querySelector('.voucher-form');
  if (vf) {
    const selZabieg = vf.querySelector('select[name="zabieg"]');
    selZabieg.innerHTML = K.zabiegi.map(z => `<option value="${z.id}">${z.nazwa} — ${z.cena} zł</option>`).join('');
    const wartoscEl = document.querySelector('[data-bon-wartosc]');
    const dlaEl = document.querySelector('[data-bon-dla]');
    const sumaEl = vf.querySelector('[data-suma]');

    const policz = () => {
      const d = Object.fromEntries(new FormData(vf));
      const z = K.zabiegi.find(x => x.id === d.zabieg);
      const cena = d.rodzaj === 'zabieg' ? z.cena : Number(d.kwota);
      const dop = d.forma === 'poczta' ? K.vouchery.wysylkaPoczta : 0;
      vf.querySelectorAll('[data-pokaz-dla]').forEach(el => { el.hidden = el.dataset.pokazDla !== d.rodzaj; });
      wartoscEl.textContent = d.rodzaj === 'zabieg' ? `Voucher · ${z.nazwa}` : `Voucher · ${cena} zł`;
      dlaEl.textContent = d.dla?.trim() ? `dla ${d.dla.trim()}` : 'dla Ciebie';
      sumaEl.textContent = `${cena + dop} zł`;
      return { d, z, cena, dop };
    };
    vf.addEventListener('input', policz);
    vf.addEventListener('change', policz);
    policz();

    vf.addEventListener('submit', async e => {
      e.preventDefault();
      const blad = vf.querySelector('.formularz__blad');
      const { d, z, cena, dop } = policz();
      if (!d.imie?.trim()) return (blad.textContent = 'Podaj imię i nazwisko.');
      if (!emailOk(d.email)) return (blad.textContent = 'Podaj poprawny e-mail — na niego przyjdzie link do płatności.');
      if ((d.telefon || '').replace(/\D/g, '').length < 9) return (blad.textContent = 'Podaj numer telefonu (9 cyfr).');
      if (!d.zgoda) return (blad.textContent = 'Zaznacz zgodę na przetwarzanie danych.');
      blad.textContent = '';
      const co = d.rodzaj === 'zabieg' ? z.nazwa : `${cena} zł`;
      try {
        await wyslij({ typ: 'voucher', co, kwota: cena + dop, forma: d.forma, dla: d.dla || '', imie: d.imie.trim(), email: d.email, telefon: d.telefon });
      } catch {
        return (blad.textContent = `Nie udało się wysłać zamówienia. Zadzwoń: ${K.telefon}.`);
      }
      pokazGotowe(vf, `<h3>Dziękuję!</h3><p>Zamówienie vouchera <strong>${co}</strong> przyjęte. Link do płatności (${cena + dop} zł) wyślę na <strong>${d.email}</strong>.${notkaDemo()}</p>`);
    });
  }

  // ---------- warsztaty: cena i terminy z config.js ----------
  const cenaW = document.querySelector('[data-warsztaty-cena]');
  if (cenaW) cenaW.textContent = K.warsztaty.cena;
  const terminyW = document.querySelector('[data-warsztaty-terminy]');
  if (terminyW) {
    const t = K.warsztaty.terminy.filter(x => new Date(x.data) >= new Date(new Date().toDateString()));
    terminyW.innerHTML = t.length
      ? `<p class="warsztaty__naglowek">Najbliższe terminy</p><ul>${t.map(x => `<li>${fmtData.format(new Date(x.data))}, ${x.godzina} <small>${x.wolne ? `wolne miejsca: ${x.wolne}` : 'brak miejsc'}</small></li>`).join('')}</ul>`
      : '<p class="warsztaty__naglowek">Najbliższy termin: <strong>wkrótce</strong></p>';
  }

  // ---------- zapisy: newsletter / warsztaty / popup ----------
  document.querySelectorAll('.zapis-form').forEach(f => f.addEventListener('submit', async e => {
    e.preventDefault();
    const blad = f.querySelector('.formularz__blad');
    const d = Object.fromEntries(new FormData(f));
    if (!emailOk(d.email)) return (blad.textContent = 'Podaj poprawny adres e-mail.');
    if (!d.zgoda) return (blad.textContent = 'Zaznacz zgodę.');
    blad.textContent = '';
    try {
      await wyslij({ typ: f.dataset.typ, email: d.email });
    } catch {
      return (blad.textContent = 'Nie udało się zapisać. Spróbuj za chwilę.');
    }
    pamiec.set('kothe-zapisana', '1');
    const teksty = {
      newsletter: 'Jesteś na liście! Pierwszy list z gabinetu przyjdzie na początku miesiąca.',
      warsztaty: 'Zapisane! Napiszę, gdy tylko ogłoszę termin warsztatów.',
      'newsletter-popup': `Twój kod na pierwszy masaż:<span class="popup__kod">${K.popup.kod}</span>Podaj go przy rezerwacji (w uwagach) albo w gabinecie.`,
    };
    pokazGotowe(f, `<p>${teksty[f.dataset.typ]}${notkaDemo()}</p>`);
  }));

  // ---------- popup z kodem ----------
  const popup = document.querySelector('.popup');
  const wymus = new URLSearchParams(location.search).has('popup');
  if (popup && (wymus || (K.popup.wlaczony && !pamiec.get('kothe-popup') && !pamiec.get('kothe-zapisana')))) {
    popup.querySelector('[data-popup-rabat]').textContent = K.popup.rabat;
    setTimeout(() => {
      if (document.body.classList.contains('lupa-otwarta')) return;
      popup.showModal();
      pamiec.set('kothe-popup', '1');
    }, wymus ? 600 : K.popup.poSekundach * 1000);
  }
  popup?.querySelectorAll('[data-popup-zamknij]').forEach(b => b.addEventListener('click', () => popup.close()));
  popup?.addEventListener('click', e => { if (e.target === popup) popup.close(); });   // klik w tło

  // ---------- menu na telefonie ----------
  const menuBtn = document.querySelector('.menu__przycisk');
  const menu = document.getElementById('menu');
  menuBtn?.addEventListener('click', () => {
    const otwarte = menuBtn.getAttribute('aria-expanded') !== 'true';
    menuBtn.setAttribute('aria-expanded', otwarte);
    menu.classList.toggle('jest-otwarte', otwarte);
  });
  menu?.addEventListener('click', e => {
    if (e.target.closest('a')) { menu.classList.remove('jest-otwarte'); menuBtn.setAttribute('aria-expanded', 'false'); }
  });

  // ---------- przełącznik wersji A/B ----------
  const przel = document.querySelector('.przelacznik');
  if (przel && K.przelacznikWersji) {
    przel.hidden = false;
    const w = document.documentElement.dataset.wersja;
    przel.querySelectorAll('[data-wersja-link]').forEach(a => {
      if (a.dataset.wersjaLink === w) a.setAttribute('aria-current', 'true');
      a.addEventListener('click', e => {   // przełącz bez przeładowania, zachowaj miejsce na stronie
        e.preventDefault();
        document.documentElement.dataset.wersja = a.dataset.wersjaLink;
        przel.querySelectorAll('[data-wersja-link]').forEach(x => x.toggleAttribute('aria-current', x === a));
        const u = new URL(location.href); u.searchParams.set('wersja', a.dataset.wersjaLink);
        history.replaceState(null, '', u);
      });
    });
    const o = document.documentElement.dataset.obraz;
    przel.querySelectorAll('[data-obraz-link]').forEach(a => {
      if (a.dataset.obrazLink === o) a.setAttribute('aria-current', 'true');
      a.addEventListener('click', e => {
        e.preventDefault();
        document.documentElement.dataset.obraz = a.dataset.obrazLink;
        przel.querySelectorAll('[data-obraz-link]').forEach(x => x.toggleAttribute('aria-current', x === a));
        const u = new URL(location.href); u.searchParams.set('obraz', a.dataset.obrazLink);
        history.replaceState(null, '', u);
      });
    });
    const z = document.documentElement.dataset.zabiegi;
    przel.querySelectorAll('[data-zabiegi-link]').forEach(a => {
      if (a.dataset.zabiegiLink === z) a.setAttribute('aria-current', 'true');
      a.addEventListener('click', e => {
        e.preventDefault();
        document.documentElement.dataset.zabiegi = a.dataset.zabiegiLink;
        przel.querySelectorAll('[data-zabiegi-link]').forEach(x => x.toggleAttribute('aria-current', x === a));
        const u = new URL(location.href); u.searchParams.set('zabiegi', a.dataset.zabiegiLink);
        history.replaceState(null, '', u);
        window.dispatchEvent(new Event('kothe:zabiegi'));
      });
    });
  }
})();
