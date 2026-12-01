// Ustawienia strony Kothe. – tu zmieniasz zabiegi, ceny, godziny, warsztaty i popup.
window.KOTHE = {
  // Adres skryptu, który przyjmuje formularze (rezerwacje, vouchery, newsletter, zapisy na warsztaty),
  // np. Google Apps Script NA KONCIE ŻONY. Każde zgłoszenie ma pole „typ”.
  // Pusty = tryb demonstracyjny: formularze działają, ale nic nie jest wysyłane.
  skryptUrl: '',
  telefon: '500 600 700',

  // id = do wyboru z lupy (data-zabieg); min = czas trwania
  zabiegi: [
    { id: 'kobido',   nazwa: 'Kobido',                         min: 60, cena: 220 },
    { id: 'kobido75', nazwa: 'Kobido z maską i dekoltem',      min: 75, cena: 260 },
    { id: 'zoga',     nazwa: 'Zoga Face Integration',          min: 60, cena: 230 },
    { id: 'seikao',   nazwa: 'Sei Kao',                        min: 60, cena: 230 },
    { id: 'taping',   nazwa: 'Taping estetyczny twarzy',       min: 30, cena: 110 },
    { id: 'rytual',   nazwa: 'Rytuał Kothe. (Kobido + taping)', min: 90, cena: 270 },
  ],

  // godziny otwarcia: 0 = niedziela … 6 = sobota; null = zamknięte
  godziny: { 0: null, 1: [10, 19], 2: [10, 19], 3: [10, 19], 4: [10, 19], 5: [10, 19], 6: [9, 14] },
  krokMin: 30,        // co ile minut można zacząć wizytę
  dniDoPrzodu: 42,    // jak daleko w przód można rezerwować

  vouchery: { wysylkaPoczta: 15 },

  // warsztaty automasażu: pusta lista terminów = „wkrótce” + zapis na listę chętnych
  warsztaty: {
    cena: 220,
    terminy: [
      // { data: '2027-01-18', godzina: '17:00', miejsca: 6, wolne: 4 },
    ],
  },

  // popup z kodem na pierwszy masaż (pokazuje się raz, po kilku sekundach).
  // Podgląd przy wyłączonym: dopisz do adresu ?popup=1
  popup: { wlaczony: false, rabat: '−15%', kod: 'PIERWSZY15', poSekundach: 12 },

  // voucher „w bibule”: karta w sekcji Vouchery najpierw zawinięta w bibułę ze sznurkiem i dmuchawcem,
  // klik rozwiązuje kokardę i rozkłada bibułę. Podgląd przy wyłączonym: dopisz do adresu ?koperta=1
  kopertaVouchera: true,

  // przełącznik wersji A/B w rogu – tylko na czas wybierania wyglądu
  przelacznikWersji: true,

  // dodatki (js/dodatki.js) – lista włączonych, np. ['quiz', 'mapa']. Do wyboru: 'quiz' (dobierz zabieg), 'mapa' (mapa twarzy),
  // 'automasaz' (3 minuty automasażu), 'czymoge' (czy mogę przyjść?), 'seria' (co daje seria), 'polecenie' (poleć przyjaciółce).
  // Podgląd bez zmiany: dopisz do adresu ?dodatki=quiz,mapa  albo  ?dodatki=wszystkie
  // 'czymoge' celowo wyłączone, dopóki żona nie sprawdzi przeciwwskazań (porady zdrowotne)
  dodatki: ['quiz', 'mapa', 'automasaz', 'seria', 'polecenie'],
};
