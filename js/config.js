// Ustawienia strony Kothe. – tu zmieniasz zabiegi, ceny i godziny w kalendarzu rezerwacji.
window.KOTHE = {
  // Adres skryptu, który przyjmuje rezerwacje (np. Google Apps Script). Pusty = tryb demonstracyjny:
  // formularz działa, ale nic nie jest wysyłane, a klientka widzi prośbę o telefon.
  rezerwacjeUrl: '',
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
};
