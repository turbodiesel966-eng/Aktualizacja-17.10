/* NAPRAWNIK — centralny katalog techniczny
 * Wersja: 1.0
 * Źródło danych: arkusz „Parametry centralne”.
 * Uwaga: wpisy zachowują status weryfikacji z arkusza; nie traktuj danych
 * oznaczonych do sprawdzenia jako uniwersalnych specyfikacji OEM.
 *
 * Integracja: dołącz ten plik przez <script src="./katalog-techniczny.js"></script>.
 * API: window.NAPRAWNIK_KATALOG.records, .search(query, filters), .getFacets()
 * Plik sam nie zmienia interfejsu aplikacji.
 */
(function (global) {
  "use strict";

  const records = [
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "Aerox YQ50 (wersja instrukcji 1997)",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Impulsator",
    "Wartość": "400–600",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "20°C",
    "Status weryfikacji": "Dokumentacja modelowa — sprawdzić rocznik/wariant",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/yamaha_aerox_servicemanual.pdf",
    "Uwagi / ograniczenia": "Przykład dla wskazanej wersji YQ50; sprawdzić kod modelu."
  },
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "Aerox YQ50 (wersja instrukcji 1997)",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Cewka zasilająca CDI",
    "Wartość": "640–960",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "20°C",
    "Status weryfikacji": "Dokumentacja modelowa — sprawdzić rocznik/wariant",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/yamaha_aerox_servicemanual.pdf",
    "Uwagi / ograniczenia": "Pomiar według wskazanych przewodów w instrukcji."
  },
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "Aerox YQ50 (wersja instrukcji 1997)",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Cewka WN — uzwojenie pierwotne",
    "Wartość": "0,56–0,84",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "20°C",
    "Status weryfikacji": "Dokumentacja modelowa — sprawdzić rocznik/wariant",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/yamaha_aerox_servicemanual.pdf",
    "Uwagi / ograniczenia": "Bardzo niski zakres; skompensować rezystancję przewodów miernika."
  },
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "Aerox YQ50 (wersja instrukcji 1997)",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Cewka WN — uzwojenie wtórne",
    "Wartość": "5,68–8,52",
    "Jednostka": "kΩ",
    "Warunki pomiaru / zastosowania": "20°C",
    "Status weryfikacji": "Dokumentacja modelowa — sprawdzić rocznik/wariant",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/yamaha_aerox_servicemanual.pdf",
    "Uwagi / ograniczenia": "Sprawdzić, czy pomiar wykonywany jest z fajką czy bez."
  },
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "Aerox YQ50 (wersja instrukcji 1997)",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Cewka oświetlenia — uzwojenie 1",
    "Wartość": "0,32–0,48",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "20°C",
    "Status weryfikacji": "Dokumentacja modelowa — sprawdzić rocznik/wariant",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/yamaha_aerox_servicemanual.pdf",
    "Uwagi / ograniczenia": "Pomiar według pinów w instrukcji."
  },
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "Aerox YQ50 (wersja instrukcji 1997)",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Cewka oświetlenia — uzwojenie 2",
    "Wartość": "0,48–0,72",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "20°C",
    "Status weryfikacji": "Dokumentacja modelowa — sprawdzić rocznik/wariant",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/yamaha_aerox_servicemanual.pdf",
    "Uwagi / ograniczenia": "Pomiar według pinów w instrukcji."
  },
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "Aerox YQ50 (wersja instrukcji 1997)",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Napięcie regulowane bez obciążenia",
    "Wartość": "13–14",
    "Jednostka": "V",
    "Warunki pomiaru / zastosowania": "Warunki testu wg instrukcji",
    "Status weryfikacji": "Dokumentacja modelowa — sprawdzić rocznik/wariant",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/yamaha_aerox_servicemanual.pdf",
    "Uwagi / ograniczenia": "Nie traktować jako uniwersalnego zakresu ładowania."
  },
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "Aerox YQ50 (wersja instrukcji 1997)",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Minimalna długość iskry w testerze",
    "Wartość": "6",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Test iskry specjalnym testerem",
    "Status weryfikacji": "Dokumentacja modelowa — sprawdzić rocznik/wariant",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/yamaha_aerox_servicemanual.pdf",
    "Uwagi / ograniczenia": "Nie jest to szczelina świecy."
  },
  {
    "Rodzina": "GY6",
    "Model / kod silnika": "50 cm³ 139QMA/139QMB",
    "Układ": "Elektryka",
    "Parametr": "Cewka WN — uzwojenie pierwotne",
    "Wartość": "0,1–1,0",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "Wg podręcznika",
    "Status weryfikacji": "Dane podręcznika — OEM niepotwierdzone",
    "Źródło (URL)": "https://www.49ccscoot.com/manuals/50cc_GY6_Service_Manual.pdf",
    "Uwagi / ograniczenia": "Zakres z podręcznika GY6; potwierdzić kod silnika."
  },
  {
    "Rodzina": "GY6",
    "Model / kod silnika": "50 cm³ 139QMA/139QMB",
    "Układ": "Elektryka",
    "Parametr": "Cewka WN — wtórne z fajką",
    "Wartość": "7–9",
    "Jednostka": "kΩ",
    "Warunki pomiaru / zastosowania": "Wg podręcznika",
    "Status weryfikacji": "Dane podręcznika — OEM niepotwierdzone",
    "Źródło (URL)": "https://www.49ccscoot.com/manuals/50cc_GY6_Service_Manual.pdf",
    "Uwagi / ograniczenia": "Pomiar z fajką."
  },
  {
    "Rodzina": "GY6",
    "Model / kod silnika": "50 cm³ 139QMA/139QMB",
    "Układ": "Elektryka",
    "Parametr": "Cewka WN — wtórne bez fajki",
    "Wartość": "3–4",
    "Jednostka": "kΩ",
    "Warunki pomiaru / zastosowania": "Wg podręcznika",
    "Status weryfikacji": "Dane podręcznika — OEM niepotwierdzone",
    "Źródło (URL)": "https://www.49ccscoot.com/manuals/50cc_GY6_Service_Manual.pdf",
    "Uwagi / ograniczenia": "Pomiar bez fajki."
  },
  {
    "Rodzina": "GY6",
    "Model / kod silnika": "50 cm³ 139QMA/139QMB",
    "Układ": "Elektryka",
    "Parametr": "Impulsator",
    "Wartość": "1–10",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "Wg tabeli podręcznika",
    "Status weryfikacji": "Wymaga ponownej weryfikacji",
    "Źródło (URL)": "https://www.49ccscoot.com/manuals/50cc_GY6_Service_Manual.pdf",
    "Uwagi / ograniczenia": "Wartość nietypowa i potencjalnie niejednoznaczna; NIE używać jako normy produkcyjnej bez ponownej weryfikacji skanu/wersji."
  },
  {
    "Rodzina": "GY6",
    "Model / kod silnika": "50 cm³ 139QMA/139QMB",
    "Układ": "Elektryka",
    "Parametr": "Napięcie szczytowe cewki zapłonowej",
    "Wartość": ">120",
    "Jednostka": "V",
    "Warunki pomiaru / zastosowania": "Pomiar peak-voltage adapterem",
    "Status weryfikacji": "Dane podręcznika — OEM niepotwierdzone",
    "Źródło (URL)": "https://www.49ccscoot.com/manuals/50cc_GY6_Service_Manual.pdf",
    "Uwagi / ograniczenia": "Nie mierzyć zwykłym multimetrem bez odpowiedniej procedury."
  },
  {
    "Rodzina": "GY6",
    "Model / kod silnika": "50 cm³ 139QMA/139QMB",
    "Układ": "Elektryka",
    "Parametr": "Napięcie szczytowe impulsatora",
    "Wartość": ">2,1",
    "Jednostka": "V",
    "Warunki pomiaru / zastosowania": "Pomiar peak-voltage adapterem",
    "Status weryfikacji": "Dane podręcznika — OEM niepotwierdzone",
    "Źródło (URL)": "https://www.49ccscoot.com/manuals/50cc_GY6_Service_Manual.pdf",
    "Uwagi / ograniczenia": "Warunki testu wg instrukcji."
  },
  {
    "Rodzina": "GY6",
    "Model / kod silnika": "50 cm³ 139QMA/139QMB",
    "Układ": "Elektryka",
    "Parametr": "Szczelina świecy",
    "Wartość": "0,6–0,7",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Pomiar szczelinomierzem",
    "Status weryfikacji": "Dane podręcznika — OEM niepotwierdzone",
    "Źródło (URL)": "https://www.49ccscoot.com/manuals/50cc_GY6_Service_Manual.pdf",
    "Uwagi / ograniczenia": "Dotyczy podręcznika 50cc GY6."
  },
  {
    "Rodzina": "GY6",
    "Model / kod silnika": "50 cm³ 139QMA/139QMB",
    "Układ": "Mechanika",
    "Parametr": "Luz zaworu ssącego",
    "Wartość": "0,06",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Wg podręcznika 139QMA/139QMB",
    "Status weryfikacji": "Dane podręcznika — OEM niepotwierdzone",
    "Źródło (URL)": "https://www.49ccscoot.com/manuals/50cc_GY6_Service_Manual.pdf",
    "Uwagi / ograniczenia": "Zimny silnik / procedura wg instrukcji."
  },
  {
    "Rodzina": "GY6",
    "Model / kod silnika": "50 cm³ 139QMA/139QMB",
    "Układ": "Mechanika",
    "Parametr": "Luz zaworu wydechowego",
    "Wartość": "0,08",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Wg podręcznika 139QMA/139QMB",
    "Status weryfikacji": "Dane podręcznika — OEM niepotwierdzone",
    "Źródło (URL)": "https://www.49ccscoot.com/manuals/50cc_GY6_Service_Manual.pdf",
    "Uwagi / ograniczenia": "Zimny silnik / procedura wg instrukcji."
  },
  {
    "Rodzina": "GY6",
    "Model / kod silnika": "50 cm³ 139QMA/139QMB",
    "Układ": "Mechanika",
    "Parametr": "Średnica cylindra — standard",
    "Wartość": "39,00–39,01",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Wg podręcznika 139QMA/139QMB",
    "Status weryfikacji": "Dane podręcznika — OEM niepotwierdzone",
    "Źródło (URL)": "https://www.49ccscoot.com/manuals/50cc_GY6_Service_Manual.pdf",
    "Uwagi / ograniczenia": "Wymaga pomiaru w miejscach opisanych w instrukcji."
  },
  {
    "Rodzina": "GY6",
    "Model / kod silnika": "50 cm³ 139QMA/139QMB",
    "Układ": "Mechanika",
    "Parametr": "Średnica cylindra — granica",
    "Wartość": "39,10",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Limit zużycia",
    "Status weryfikacji": "Dane podręcznika — OEM niepotwierdzone",
    "Źródło (URL)": "https://www.49ccscoot.com/manuals/50cc_GY6_Service_Manual.pdf",
    "Uwagi / ograniczenia": "Wg podręcznika 139QMA/139QMB."
  },
  {
    "Rodzina": "GY6",
    "Model / kod silnika": "50 cm³ 139QMA/139QMB",
    "Układ": "Mechanika",
    "Parametr": "Nakrętki głowicy M7",
    "Wartość": "16–18",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Moment dokręcania",
    "Status weryfikacji": "Dane podręcznika — OEM niepotwierdzone",
    "Źródło (URL)": "https://www.49ccscoot.com/manuals/50cc_GY6_Service_Manual.pdf",
    "Uwagi / ograniczenia": "Tylko po potwierdzeniu wersji i procedury."
  },
  {
    "Rodzina": "GY6",
    "Model / kod silnika": "50 cm³ 139QMA/139QMB",
    "Układ": "Mechanika",
    "Parametr": "Nakrętka kontrująca regulację zaworów",
    "Wartość": "9",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Moment dokręcania",
    "Status weryfikacji": "Dane podręcznika — OEM niepotwierdzone",
    "Źródło (URL)": "https://www.49ccscoot.com/manuals/50cc_GY6_Service_Manual.pdf",
    "Uwagi / ograniczenia": "Tylko dla wskazanego podręcznika."
  },
  {
    "Rodzina": "GY6",
    "Model / kod silnika": "125/150 cm³ 152QMI/157QMJ",
    "Układ": "Mechanika",
    "Parametr": "Śruba wałka rozrządu",
    "Wartość": "16 ft·lbf ≈ 21,7",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Moment z podręcznika",
    "Status weryfikacji": "Dane podręcznika — OEM niepotwierdzone",
    "Źródło (URL)": "https://bradsscooters.com/wp-content/uploads/2019/10/150cc-Gy6-QMJ157-Scooter-Repair-and-Service-Manual.pdf",
    "Uwagi / ograniczenia": "Nie przenosić na wszystkie warianty GY6."
  },
  {
    "Rodzina": "GY6",
    "Model / kod silnika": "125/150 cm³ 152QMI/157QMJ",
    "Układ": "Mechanika",
    "Parametr": "Korek regulacji zaworów",
    "Wartość": "7 ft·lbf ≈ 9,5",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Moment z podręcznika",
    "Status weryfikacji": "Dane podręcznika — OEM niepotwierdzone",
    "Źródło (URL)": "https://bradsscooters.com/wp-content/uploads/2019/10/150cc-Gy6-QMJ157-Scooter-Repair-and-Service-Manual.pdf",
    "Uwagi / ograniczenia": "Nie przenosić na wszystkie warianty GY6."
  },
  {
    "Rodzina": "Minarelli",
    "Model / kod silnika": "MA50/MY50 — stator FACIND",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Impulsator / pickup",
    "Wartość": "110",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "Przewody wskazane w instrukcji; odchylenie ok. ±10% wg instrukcji",
    "Status weryfikacji": "Dane instrukcji serwisowej",
    "Źródło (URL)": "https://scf99fe700a0cb239.jimcontent.com/download/version/1582706086/module/12580877626/name/Minarelli%20MA50%20Engine%20Service%20Manual.pdf",
    "Uwagi / ograniczenia": "Nie uśredniać między typami zapłonu."
  },
  {
    "Rodzina": "Minarelli",
    "Model / kod silnika": "MA50/MY50 — stator FACIND",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Cewka zasilająca / charge coil",
    "Wartość": "600",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "Przewody wskazane w instrukcji; odchylenie ok. ±10% wg instrukcji",
    "Status weryfikacji": "Dane instrukcji serwisowej",
    "Źródło (URL)": "https://scf99fe700a0cb239.jimcontent.com/download/version/1582706086/module/12580877626/name/Minarelli%20MA50%20Engine%20Service%20Manual.pdf",
    "Uwagi / ograniczenia": "Nie uśredniać między typami zapłonu."
  },
  {
    "Rodzina": "Minarelli",
    "Model / kod silnika": "MA50/MY50 — stator MORYAMA",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Impulsator / pickup",
    "Wartość": ">500",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "Przewody wskazane w instrukcji; odchylenie ok. ±10% wg instrukcji",
    "Status weryfikacji": "Dane instrukcji serwisowej",
    "Źródło (URL)": "https://scf99fe700a0cb239.jimcontent.com/download/version/1582706086/module/12580877626/name/Minarelli%20MA50%20Engine%20Service%20Manual.pdf",
    "Uwagi / ograniczenia": "Nie uśredniać między typami zapłonu."
  },
  {
    "Rodzina": "Minarelli",
    "Model / kod silnika": "MA50/MY50 — stator MORYAMA",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Cewka zasilająca / charge coil",
    "Wartość": ">830",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "Przewody wskazane w instrukcji; odchylenie ok. ±10% wg instrukcji",
    "Status weryfikacji": "Dane instrukcji serwisowej",
    "Źródło (URL)": "https://scf99fe700a0cb239.jimcontent.com/download/version/1582706086/module/12580877626/name/Minarelli%20MA50%20Engine%20Service%20Manual.pdf",
    "Uwagi / ograniczenia": "Nie uśredniać między typami zapłonu."
  },
  {
    "Rodzina": "Minarelli",
    "Model / kod silnika": "MA50/MY50 — stator DUCATI",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Impulsator / pickup",
    "Wartość": "120",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "Przewody wskazane w instrukcji; odchylenie ok. ±10% wg instrukcji",
    "Status weryfikacji": "Dane instrukcji serwisowej",
    "Źródło (URL)": "https://scf99fe700a0cb239.jimcontent.com/download/version/1582706086/module/12580877626/name/Minarelli%20MA50%20Engine%20Service%20Manual.pdf",
    "Uwagi / ograniczenia": "Nie uśredniać między typami zapłonu."
  },
  {
    "Rodzina": "Minarelli",
    "Model / kod silnika": "MA50/MY50 — stator DUCATI",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Cewka zasilająca / charge coil",
    "Wartość": "720",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "Przewody wskazane w instrukcji; odchylenie ok. ±10% wg instrukcji",
    "Status weryfikacji": "Dane instrukcji serwisowej",
    "Źródło (URL)": "https://scf99fe700a0cb239.jimcontent.com/download/version/1582706086/module/12580877626/name/Minarelli%20MA50%20Engine%20Service%20Manual.pdf",
    "Uwagi / ograniczenia": "Nie uśredniać między typami zapłonu."
  },
  {
    "Rodzina": "Minarelli",
    "Model / kod silnika": "MA50/MY50",
    "Układ": "Mechanika",
    "Parametr": "Luz osiowy główki korbowodu",
    "Wartość": "0,20–0,50",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Procedura pomiarowa wg instrukcji",
    "Status weryfikacji": "Dane instrukcji serwisowej",
    "Źródło (URL)": "https://it.scribd.com/document/39905703/Minarelli-MA50-MY50-Manual",
    "Uwagi / ograniczenia": "Dotyczy opisanej procedury."
  },
  {
    "Rodzina": "Minarelli",
    "Model / kod silnika": "MA50/MY50",
    "Układ": "Mechanika",
    "Parametr": "Granica bicia półosi wału",
    "Wartość": "0,03",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Pomiar czujnikiem zegarowym wg instrukcji",
    "Status weryfikacji": "Dane instrukcji serwisowej",
    "Źródło (URL)": "https://it.scribd.com/document/39905703/Minarelli-MA50-MY50-Manual",
    "Uwagi / ograniczenia": "Dotyczy opisanego pomiaru."
  },
  {
    "Rodzina": "Minarelli",
    "Model / kod silnika": "AM6 — wersja podręcznika 2006",
    "Układ": "Momenty dokręcania",
    "Parametr": "Świeca M14 × 1,25",
    "Wartość": "20–25",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Moment wg instrukcji AM6",
    "Status weryfikacji": "Dane z podręcznika — sprawdzić wariant",
    "Źródło (URL)": "https://www.scribd.com/document/924897354/AM6-2006",
    "Uwagi / ograniczenia": "Nie stosować bez sprawdzenia rocznika i procedury gwintu."
  },
  {
    "Rodzina": "Minarelli",
    "Model / kod silnika": "AM6 — wersja podręcznika 2006",
    "Układ": "Momenty dokręcania",
    "Parametr": "Nakrętki głowicy M7",
    "Wartość": "14–16",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Moment wg instrukcji AM6",
    "Status weryfikacji": "Dane z podręcznika — sprawdzić wariant",
    "Źródło (URL)": "https://www.scribd.com/document/924897354/AM6-2006",
    "Uwagi / ograniczenia": "Nie stosować bez sprawdzenia rocznika i procedury gwintu."
  },
  {
    "Rodzina": "Minarelli",
    "Model / kod silnika": "AM6 — wersja podręcznika 2006",
    "Układ": "Momenty dokręcania",
    "Parametr": "Króciec głowicy M8",
    "Wartość": "24–26",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Moment wg instrukcji AM6",
    "Status weryfikacji": "Dane z podręcznika — sprawdzić wariant",
    "Źródło (URL)": "https://www.scribd.com/document/924897354/AM6-2006",
    "Uwagi / ograniczenia": "Nie stosować bez sprawdzenia rocznika i procedury gwintu."
  },
  {
    "Rodzina": "Minarelli",
    "Model / kod silnika": "AM6 — wersja podręcznika 2006",
    "Układ": "Momenty dokręcania",
    "Parametr": "Czujnik temperatury M14",
    "Wartość": "16–20",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Moment wg instrukcji AM6",
    "Status weryfikacji": "Dane z podręcznika — sprawdzić wariant",
    "Źródło (URL)": "https://www.scribd.com/document/924897354/AM6-2006",
    "Uwagi / ograniczenia": "Nie stosować bez sprawdzenia rocznika i procedury gwintu."
  },
  {
    "Rodzina": "Minarelli",
    "Model / kod silnika": "AM6 — wersja podręcznika 2006",
    "Układ": "Momenty dokręcania",
    "Parametr": "Nakrętka wałka pośredniego M12",
    "Wartość": "45–50",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Moment wg instrukcji AM6",
    "Status weryfikacji": "Dane z podręcznika — sprawdzić wariant",
    "Źródło (URL)": "https://www.scribd.com/document/924897354/AM6-2006",
    "Uwagi / ograniczenia": "Nie stosować bez sprawdzenia rocznika i procedury gwintu."
  },
  {
    "Rodzina": "Minarelli",
    "Model / kod silnika": "AM6 — wersja podręcznika 2006",
    "Układ": "Momenty dokręcania",
    "Parametr": "Śruby pompy wody M6",
    "Wartość": "4–6",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Moment wg instrukcji AM6",
    "Status weryfikacji": "Dane z podręcznika — sprawdzić wariant",
    "Źródło (URL)": "https://www.scribd.com/document/924897354/AM6-2006",
    "Uwagi / ograniczenia": "Nie stosować bez sprawdzenia rocznika i procedury gwintu."
  },
  {
    "Rodzina": "Minarelli",
    "Model / kod silnika": "AM6 — wersja podręcznika 2006",
    "Układ": "Momenty dokręcania",
    "Parametr": "Śruby pompy oleju M5",
    "Wartość": "6–8",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Moment wg instrukcji AM6",
    "Status weryfikacji": "Dane z podręcznika — sprawdzić wariant",
    "Źródło (URL)": "https://www.scribd.com/document/924897354/AM6-2006",
    "Uwagi / ograniczenia": "Nie stosować bez sprawdzenia rocznika i procedury gwintu."
  },
  {
    "Rodzina": "Minarelli",
    "Model / kod silnika": "AM6 — wersja podręcznika 2006",
    "Układ": "Momenty dokręcania",
    "Parametr": "Mocowanie króćca dolotowego M6",
    "Wartość": "9–11",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Moment wg instrukcji AM6",
    "Status weryfikacji": "Dane z podręcznika — sprawdzić wariant",
    "Źródło (URL)": "https://www.scribd.com/document/924897354/AM6-2006",
    "Uwagi / ograniczenia": "Nie stosować bez sprawdzenia rocznika i procedury gwintu."
  },
  {
    "Rodzina": "Minarelli",
    "Model / kod silnika": "AM6 — wersja podręcznika 2006",
    "Układ": "Momenty dokręcania",
    "Parametr": "Śruby karteru M6 po stronie koła magnesowego",
    "Wartość": "10–12",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Moment wg instrukcji AM6",
    "Status weryfikacji": "Dane z podręcznika — sprawdzić wariant",
    "Źródło (URL)": "https://www.scribd.com/document/924897354/AM6-2006",
    "Uwagi / ograniczenia": "Nie stosować bez sprawdzenia rocznika i procedury gwintu."
  },
  {
    "Rodzina": "Minarelli",
    "Model / kod silnika": "AM6 — wersja podręcznika 2006",
    "Układ": "Momenty dokręcania",
    "Parametr": "Nakrętka koła magnesowego M10",
    "Wartość": "43–45",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Moment wg instrukcji AM6",
    "Status weryfikacji": "Dane z podręcznika — sprawdzić wariant",
    "Źródło (URL)": "https://www.scribd.com/document/924897354/AM6-2006",
    "Uwagi / ograniczenia": "Nie stosować bez sprawdzenia rocznika i procedury gwintu."
  },
  {
    "Rodzina": "KYMCO",
    "Model / kod silnika": "Like 50 2T",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Cewka WN — uzwojenie pierwotne",
    "Wartość": "0,153–0,187",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "20°C",
    "Status weryfikacji": "Instrukcja modelowa — zweryfikować rocznik",
    "Źródło (URL)": "https://www.bike-parts-kymco.uk/catalog/Workshop-Manual/like-50-2T-1-Workshop-manual/page168",
    "Uwagi / ograniczenia": "Pomiar między zaciskami pierwotnymi."
  },
  {
    "Rodzina": "KYMCO",
    "Model / kod silnika": "Like 50 2T",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Cewka WN — wtórne z fajką",
    "Wartość": "10–14",
    "Jednostka": "kΩ",
    "Warunki pomiaru / zastosowania": "20°C",
    "Status weryfikacji": "Instrukcja modelowa — zweryfikować rocznik",
    "Źródło (URL)": "https://www.bike-parts-kymco.uk/catalog/Workshop-Manual/like-50-2T-1-Workshop-manual/page168",
    "Uwagi / ograniczenia": "Pomiar z fajką."
  },
  {
    "Rodzina": "KYMCO",
    "Model / kod silnika": "Like 50 2T",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Cewka WN — wtórne bez fajki",
    "Wartość": "7–9",
    "Jednostka": "kΩ",
    "Warunki pomiaru / zastosowania": "20°C",
    "Status weryfikacji": "Instrukcja modelowa — zweryfikować rocznik",
    "Źródło (URL)": "https://www.bike-parts-kymco.uk/catalog/Workshop-Manual/like-50-2T-1-Workshop-manual/page168",
    "Uwagi / ograniczenia": "Pomiar bez fajki."
  },
  {
    "Rodzina": "KYMCO",
    "Model / kod silnika": "Like 50 2T",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Impulsator",
    "Wartość": "100–150",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "20°C",
    "Status weryfikacji": "Instrukcja modelowa — zweryfikować rocznik",
    "Źródło (URL)": "https://www.bike-parts-kymco.uk/catalog/Workshop-Manual/like-50-2T-1-Workshop-manual/page168",
    "Uwagi / ograniczenia": "Pomiar między przewodem blue/yellow a masą wg strony serwisowej."
  },
  {
    "Rodzina": "KYMCO",
    "Model / kod silnika": "Like 50 2T",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Cewka ładowania",
    "Wartość": "0,4",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "Biały–zielony, wg instrukcji",
    "Status weryfikacji": "Instrukcja modelowa — zweryfikować rocznik",
    "Źródło (URL)": "https://www.bike-parts-kymco.uk/catalog/Workshop-Manual/like-50-2T-1-Workshop-manual/page168",
    "Uwagi / ograniczenia": "Wynik bardzo niski; uwzględnić przewody miernika."
  },
  {
    "Rodzina": "KYMCO",
    "Model / kod silnika": "Like 50 2T",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Cewka oświetlenia",
    "Wartość": "0,3",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "Żółty–zielony, wg instrukcji",
    "Status weryfikacji": "Instrukcja modelowa — zweryfikować rocznik",
    "Źródło (URL)": "https://www.bike-parts-kymco.uk/catalog/Workshop-Manual/like-50-2T-1-Workshop-manual/page168",
    "Uwagi / ograniczenia": "Wynik bardzo niski; uwzględnić przewody miernika."
  },
  {
    "Rodzina": "KYMCO",
    "Model / kod silnika": "Like 50 2T",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Napięcie graniczne regulatora",
    "Wartość": "14,5 ± 0,5",
    "Jednostka": "V",
    "Warunki pomiaru / zastosowania": "8000 obr./min",
    "Status weryfikacji": "Instrukcja modelowa — zweryfikować rocznik",
    "Źródło (URL)": "https://www.bike-parts-kymco.uk/catalog/Workshop-Manual/like-50-2T-1-Workshop-manual/page168",
    "Uwagi / ograniczenia": "Procedura testu ładowania wg instrukcji."
  },
  {
    "Rodzina": "KYMCO",
    "Model / kod silnika": "Like 50 2T",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Prąd ładowania — dzień",
    "Wartość": "min. 1,3",
    "Jednostka": "A",
    "Warunki pomiaru / zastosowania": "2500 obr./min",
    "Status weryfikacji": "Instrukcja modelowa — zweryfikować rocznik",
    "Źródło (URL)": "https://www.bike-parts-kymco.uk/catalog/Workshop-Manual/like-50-2T-1-Workshop-manual/page168",
    "Uwagi / ograniczenia": "Warunki pomiaru wg instrukcji."
  },
  {
    "Rodzina": "KYMCO",
    "Model / kod silnika": "Like 50 2T",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Prąd ładowania — noc",
    "Wartość": "min. 1,0 A",
    "Jednostka": "A",
    "Warunki pomiaru / zastosowania": "2500 obr./min",
    "Status weryfikacji": "Instrukcja modelowa — zweryfikować rocznik",
    "Źródło (URL)": "https://www.bike-parts-kymco.uk/catalog/Workshop-Manual/like-50-2T-1-Workshop-manual/page168",
    "Uwagi / ograniczenia": "Warunki pomiaru wg instrukcji."
  },
  {
    "Rodzina": "KYMCO",
    "Model / kod silnika": "Like 50 2T",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Prąd ładowania",
    "Wartość": "min. 2,0 A",
    "Jednostka": "A",
    "Warunki pomiaru / zastosowania": "6000 obr./min",
    "Status weryfikacji": "Instrukcja modelowa — zweryfikować rocznik",
    "Źródło (URL)": "https://www.bike-parts-kymco.uk/catalog/Workshop-Manual/like-50-2T-1-Workshop-manual/page168",
    "Uwagi / ograniczenia": "Wartość dotyczy zarówno dnia, jak i nocy (wg instrukcji)."
  },
  {
    "Rodzina": "KYMCO",
    "Model / kod silnika": "Like 50 2T",
    "Układ": "Serwis",
    "Parametr": "Szczelina świecy",
    "Wartość": "0,6–0,7",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Świeca BR8HSA",
    "Status weryfikacji": "Instrukcja modelowa — zweryfikować rocznik",
    "Źródło (URL)": "https://www.bike-parts-kymco.uk/catalog/Workshop-Manual/like-50-2T-1-Workshop-manual/page168",
    "Uwagi / ograniczenia": "Zgodność modelowa."
  },
  {
    "Rodzina": "KYMCO",
    "Model / kod silnika": "Like 50 2T (zakres roczników strony 2010–2014)",
    "Układ": "Momenty dokręcania",
    "Parametr": "Świeca zapłonowa",
    "Wartość": "11–17",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Warunki gwintu: czyste/suche, chyba że podano inaczej",
    "Status weryfikacji": "Wtórne zestawienie danych serwisowych — potwierdzić w instrukcji OEM",
    "Źródło (URL)": "https://kymcopartsstore.com/blogs/guides/like-50-2t-service-specs",
    "Uwagi / ograniczenia": "Nie przenosić na inne modele/roczniki bez weryfikacji."
  },
  {
    "Rodzina": "KYMCO",
    "Model / kod silnika": "Like 50 2T (zakres roczników strony 2010–2014)",
    "Układ": "Momenty dokręcania",
    "Parametr": "Korek spustowy przekładni",
    "Wartość": "18–22",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Warunki gwintu: czyste/suche, chyba że podano inaczej",
    "Status weryfikacji": "Wtórne zestawienie danych serwisowych — potwierdzić w instrukcji OEM",
    "Źródło (URL)": "https://kymcopartsstore.com/blogs/guides/like-50-2t-service-specs",
    "Uwagi / ograniczenia": "Nie przenosić na inne modele/roczniki bez weryfikacji."
  },
  {
    "Rodzina": "KYMCO",
    "Model / kod silnika": "Like 50 2T (zakres roczników strony 2010–2014)",
    "Układ": "Momenty dokręcania",
    "Parametr": "Nakrętka wariatora / drive face",
    "Wartość": "49–59",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Warunki gwintu: czyste/suche, chyba że podano inaczej",
    "Status weryfikacji": "Wtórne zestawienie danych serwisowych — potwierdzić w instrukcji OEM",
    "Źródło (URL)": "https://kymcopartsstore.com/blogs/guides/like-50-2t-service-specs",
    "Uwagi / ograniczenia": "Nie przenosić na inne modele/roczniki bez weryfikacji."
  },
  {
    "Rodzina": "KYMCO",
    "Model / kod silnika": "Like 50 2T (zakres roczników strony 2010–2014)",
    "Układ": "Momenty dokręcania",
    "Parametr": "Nakrętka dzwonu sprzęgła",
    "Wartość": "34–44",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Warunki gwintu: czyste/suche, chyba że podano inaczej",
    "Status weryfikacji": "Wtórne zestawienie danych serwisowych — potwierdzić w instrukcji OEM",
    "Źródło (URL)": "https://kymcopartsstore.com/blogs/guides/like-50-2t-service-specs",
    "Uwagi / ograniczenia": "Nie przenosić na inne modele/roczniki bez weryfikacji."
  },
  {
    "Rodzina": "KYMCO",
    "Model / kod silnika": "Like 50 2T (zakres roczników strony 2010–2014)",
    "Układ": "Momenty dokręcania",
    "Parametr": "Oś przednia",
    "Wartość": "49–69",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Warunki gwintu: czyste/suche, chyba że podano inaczej",
    "Status weryfikacji": "Wtórne zestawienie danych serwisowych — potwierdzić w instrukcji OEM",
    "Źródło (URL)": "https://kymcopartsstore.com/blogs/guides/like-50-2t-service-specs",
    "Uwagi / ograniczenia": "Nie przenosić na inne modele/roczniki bez weryfikacji."
  },
  {
    "Rodzina": "KYMCO",
    "Model / kod silnika": "Like 50 2T (zakres roczników strony 2010–2014)",
    "Układ": "Momenty dokręcania",
    "Parametr": "Oś tylna",
    "Wartość": "108–127",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Warunki gwintu: czyste/suche, chyba że podano inaczej",
    "Status weryfikacji": "Wtórne zestawienie danych serwisowych — potwierdzić w instrukcji OEM",
    "Źródło (URL)": "https://kymcopartsstore.com/blogs/guides/like-50-2t-service-specs",
    "Uwagi / ograniczenia": "Nie przenosić na inne modele/roczniki bez weryfikacji."
  },
  {
    "Rodzina": "KYMCO",
    "Model / kod silnika": "Super 8 50 2T",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Cewka WN — uzwojenie pierwotne",
    "Wartość": "0,153–0,187",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "20°C",
    "Status weryfikacji": "Wymaga sprawdzenia zgodności tabeli/rocznika",
    "Źródło (URL)": "https://www.bike-parts-kymco.uk/catalog/Workshop-manual/super-8-50-2t-1-Workshop-manual/page14",
    "Uwagi / ograniczenia": "Wartość ze strony podręcznika; weryfikować stronę/wersję."
  },
  {
    "Rodzina": "KYMCO",
    "Model / kod silnika": "Super 8 50 2T",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Cewka WN — wtórne z fajką",
    "Wartość": "6,99–10,21",
    "Jednostka": "kΩ",
    "Warunki pomiaru / zastosowania": "Wg tabeli strony 14",
    "Status weryfikacji": "Wymaga sprawdzenia zgodności tabeli/rocznika",
    "Źródło (URL)": "https://www.bike-parts-kymco.uk/catalog/Workshop-manual/super-8-50-2t-1-Workshop-manual/page14",
    "Uwagi / ograniczenia": "Wartość różni się od innej strony podręcznika, gdzie podano 10–14 kΩ; wymaga weryfikacji modelu/wersji."
  },
  {
    "Rodzina": "KYMCO",
    "Model / kod silnika": "Super 8 50 2T",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Cewka WN — wtórne bez fajki",
    "Wartość": "3,24–3,96",
    "Jednostka": "kΩ",
    "Warunki pomiaru / zastosowania": "Wg tabeli strony 14",
    "Status weryfikacji": "Wymaga sprawdzenia zgodności tabeli/rocznika",
    "Źródło (URL)": "https://www.bike-parts-kymco.uk/catalog/Workshop-manual/super-8-50-2t-1-Workshop-manual/page14",
    "Uwagi / ograniczenia": "Wartość różni się od innej strony podręcznika, gdzie podano 7–9 kΩ; wymaga weryfikacji modelu/wersji."
  },
  {
    "Rodzina": "KYMCO",
    "Model / kod silnika": "Super 8 50 2T",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Impulsator",
    "Wartość": "80–160",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "20°C",
    "Status weryfikacji": "Wymaga sprawdzenia zgodności tabeli/rocznika",
    "Źródło (URL)": "https://www.bike-parts-kymco.uk/catalog/Workshop-manual/super-8-50-2t-1-Workshop-manual/page14",
    "Uwagi / ograniczenia": "Wartość ze strony podręcznika."
  },
  {
    "Rodzina": "KYMCO",
    "Model / kod silnika": "Super 8 50 2T",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Szczelina świecy",
    "Wartość": "0,6–0,7",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Wg instrukcji",
    "Status weryfikacji": "Wymaga sprawdzenia zgodności tabeli/rocznika",
    "Źródło (URL)": "https://www.bike-parts-kymco.uk/catalog/Workshop-manual/super-8-50-2t-1-Workshop-manual/page14",
    "Uwagi / ograniczenia": "Sprawdzić właściwą świecę dla wersji."
  },
  {
    "Rodzina": "KYMCO",
    "Model / kod silnika": "Super 8 50 2T",
    "Układ": "Zapłon",
    "Parametr": "Wyprzedzenie zapłonu",
    "Wartość": "13,5° ± 1°",
    "Jednostka": "przed GMP",
    "Warunki pomiaru / zastosowania": "2000 obr./min",
    "Status weryfikacji": "Dane tabeli serwisowej — potwierdzić wariant",
    "Źródło (URL)": "https://www.bike-parts-kymco.uk/catalog/Workshop-manual/super-8-50-2t-1-Workshop-manual/page14",
    "Uwagi / ograniczenia": "Wartość odczytana z tabeli parametrów."
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Piaggio 50 2T (w tym PureJet)",
    "Układ": "CVT / serwis / mechanika",
    "Parametr": "Pasek napędowy — granica",
    "Wartość": "17,5",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Tabela techniczna Piaggio; model/rocznik do przypisania",
    "Status weryfikacji": "Zestawienie techniczne — nie jest samodzielną specyfikacją modelową",
    "Źródło (URL)": "https://www.scribd.com/doc/20596740/Piaggio-Tech-Manuals",
    "Uwagi / ograniczenia": "Interwał w tabeli: 15 000 km"
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Piaggio 50 2T (w tym PureJet)",
    "Układ": "CVT / serwis / mechanika",
    "Parametr": "Rolki wariatora — granica",
    "Wartość": "18,5",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Tabela techniczna Piaggio; model/rocznik do przypisania",
    "Status weryfikacji": "Zestawienie techniczne — nie jest samodzielną specyfikacją modelową",
    "Źródło (URL)": "https://www.scribd.com/doc/20596740/Piaggio-Tech-Manuals",
    "Uwagi / ograniczenia": ""
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Piaggio 50 2T",
    "Układ": "CVT / serwis / mechanika",
    "Parametr": "Pasek pompy oleju — interwał",
    "Wartość": "20 000",
    "Jednostka": "km",
    "Warunki pomiaru / zastosowania": "Tabela techniczna Piaggio; model/rocznik do przypisania",
    "Status weryfikacji": "Zestawienie techniczne — nie jest samodzielną specyfikacją modelową",
    "Źródło (URL)": "https://www.scribd.com/doc/20596740/Piaggio-Tech-Manuals",
    "Uwagi / ograniczenia": "Tabela podaje interwał; brak wymiaru granicznego"
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Piaggio 50 4T",
    "Układ": "CVT / serwis / mechanika",
    "Parametr": "Pojemność oleju",
    "Wartość": "850",
    "Jednostka": "cm³",
    "Warunki pomiaru / zastosowania": "Tabela techniczna Piaggio; model/rocznik do przypisania",
    "Status weryfikacji": "Zestawienie techniczne — nie jest samodzielną specyfikacją modelową",
    "Źródło (URL)": "https://www.scribd.com/doc/20596740/Piaggio-Tech-Manuals",
    "Uwagi / ograniczenia": "W tabeli; sprawdzić model"
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Piaggio 50 4T",
    "Układ": "CVT / serwis / mechanika",
    "Parametr": "Pasek napędowy — granica",
    "Wartość": "17,5",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Tabela techniczna Piaggio; model/rocznik do przypisania",
    "Status weryfikacji": "Zestawienie techniczne — nie jest samodzielną specyfikacją modelową",
    "Źródło (URL)": "https://www.scribd.com/doc/20596740/Piaggio-Tech-Manuals",
    "Uwagi / ograniczenia": "Interwał: 12 000 km"
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Piaggio 50 4T",
    "Układ": "CVT / serwis / mechanika",
    "Parametr": "Rolki wariatora — nowy wymiar / granica",
    "Wartość": "18,9 / 18,5",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Tabela techniczna Piaggio; model/rocznik do przypisania",
    "Status weryfikacji": "Zestawienie techniczne — nie jest samodzielną specyfikacją modelową",
    "Źródło (URL)": "https://www.scribd.com/doc/20596740/Piaggio-Tech-Manuals",
    "Uwagi / ograniczenia": "Nowy wymiar / limit"
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Piaggio 125 2T",
    "Układ": "CVT / serwis / mechanika",
    "Parametr": "Pasek napędowy — granica",
    "Wartość": "21,0",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Tabela techniczna Piaggio; model/rocznik do przypisania",
    "Status weryfikacji": "Zestawienie techniczne — nie jest samodzielną specyfikacją modelową",
    "Źródło (URL)": "https://www.scribd.com/doc/20596740/Piaggio-Tech-Manuals",
    "Uwagi / ograniczenia": "Interwał: 12 000 km"
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Piaggio 125 2T",
    "Układ": "CVT / serwis / mechanika",
    "Parametr": "Rolki wariatora — granica",
    "Wartość": "18,5",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Tabela techniczna Piaggio; model/rocznik do przypisania",
    "Status weryfikacji": "Zestawienie techniczne — nie jest samodzielną specyfikacją modelową",
    "Źródło (URL)": "https://www.scribd.com/doc/20596740/Piaggio-Tech-Manuals",
    "Uwagi / ograniczenia": ""
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Piaggio 125 2T",
    "Układ": "CVT / serwis / mechanika",
    "Parametr": "Pasek pompy oleju — interwał",
    "Wartość": "30 000",
    "Jednostka": "km",
    "Warunki pomiaru / zastosowania": "Tabela techniczna Piaggio; model/rocznik do przypisania",
    "Status weryfikacji": "Zestawienie techniczne — nie jest samodzielną specyfikacją modelową",
    "Źródło (URL)": "https://www.scribd.com/doc/20596740/Piaggio-Tech-Manuals",
    "Uwagi / ograniczenia": ""
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Piaggio 125 4T original",
    "Układ": "CVT / serwis / mechanika",
    "Parametr": "Pojemność oleju",
    "Wartość": "850",
    "Jednostka": "cm³",
    "Warunki pomiaru / zastosowania": "Tabela techniczna Piaggio; model/rocznik do przypisania",
    "Status weryfikacji": "Zestawienie techniczne — nie jest samodzielną specyfikacją modelową",
    "Źródło (URL)": "https://www.scribd.com/doc/20596740/Piaggio-Tech-Manuals",
    "Uwagi / ograniczenia": "Interwał oleju w tabeli: 5000 km"
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Piaggio 125 4T original",
    "Układ": "CVT / serwis / mechanika",
    "Parametr": "Pasek napędowy — granica",
    "Wartość": "17,2",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Tabela techniczna Piaggio; model/rocznik do przypisania",
    "Status weryfikacji": "Zestawienie techniczne — nie jest samodzielną specyfikacją modelową",
    "Źródło (URL)": "https://www.scribd.com/doc/20596740/Piaggio-Tech-Manuals",
    "Uwagi / ograniczenia": "Interwał: 10 000 km"
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Piaggio 125 4T Leader",
    "Układ": "CVT / serwis / mechanika",
    "Parametr": "Pojemność oleju",
    "Wartość": "1",
    "Jednostka": "l",
    "Warunki pomiaru / zastosowania": "Tabela techniczna Piaggio; model/rocznik do przypisania",
    "Status weryfikacji": "Zestawienie techniczne — nie jest samodzielną specyfikacją modelową",
    "Źródło (URL)": "https://www.scribd.com/doc/20596740/Piaggio-Tech-Manuals",
    "Uwagi / ograniczenia": "Interwał oleju w tabeli: 6000 km"
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Piaggio 125 4T Leader",
    "Układ": "CVT / serwis / mechanika",
    "Parametr": "Pasek napędowy — nowy wymiar / granica",
    "Wartość": "22,5 / 21,5",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Tabela techniczna Piaggio; model/rocznik do przypisania",
    "Status weryfikacji": "Zestawienie techniczne — nie jest samodzielną specyfikacją modelową",
    "Źródło (URL)": "https://www.scribd.com/doc/20596740/Piaggio-Tech-Manuals",
    "Uwagi / ograniczenia": "Interwał: 12 000 km"
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Piaggio 125 4T Leader",
    "Układ": "CVT / serwis / mechanika",
    "Parametr": "Rolki wariatora — nowy wymiar / granica",
    "Wartość": "19,0 / 18,5",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Tabela techniczna Piaggio; model/rocznik do przypisania",
    "Status weryfikacji": "Zestawienie techniczne — nie jest samodzielną specyfikacją modelową",
    "Źródło (URL)": "https://www.scribd.com/doc/20596740/Piaggio-Tech-Manuals",
    "Uwagi / ograniczenia": ""
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Piaggio 125 (wersja tabeli)",
    "Układ": "CVT / serwis / mechanika",
    "Parametr": "Tarcza hamulcowa przednia — nowa/granica",
    "Wartość": "4,00 / 3,50",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Tabela techniczna Piaggio; model/rocznik do przypisania",
    "Status weryfikacji": "Zestawienie techniczne — nie jest samodzielną specyfikacją modelową",
    "Źródło (URL)": "https://www.scribd.com/doc/20596740/Piaggio-Tech-Manuals",
    "Uwagi / ograniczenia": "Dokładny model wymaga przypisania"
  },
  {
    "Rodzina": "Derbi",
    "Model / kod silnika": "Senda 125 4T",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Impulsator",
    "Wartość": "250 ±20%",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "Wg instrukcji",
    "Status weryfikacji": "Dane instrukcji modelowej — sprawdzić wariant",
    "Źródło (URL)": "https://www.dealerinfo.net/newsitems/DERBE/DERBE_19627_Wmanualsenda1254t2005y.pdf",
    "Uwagi / ograniczenia": "Derbi Senda 125 4T, wersja instrukcji."
  },
  {
    "Rodzina": "Derbi",
    "Model / kod silnika": "Senda 125 4T",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Cewka zasilająca CDI",
    "Wartość": "860 ±20%",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "Wg instrukcji",
    "Status weryfikacji": "Dane instrukcji modelowej — sprawdzić wariant",
    "Źródło (URL)": "https://www.dealerinfo.net/newsitems/DERBE/DERBE_19627_Wmanualsenda1254t2005y.pdf",
    "Uwagi / ograniczenia": "Derbi Senda 125 4T, wersja instrukcji."
  },
  {
    "Rodzina": "Derbi",
    "Model / kod silnika": "Senda 125 4T",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Cewka WN — pierwotne",
    "Wartość": "0,3 ±10%",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "Wg instrukcji",
    "Status weryfikacji": "Dane instrukcji modelowej — sprawdzić wariant",
    "Źródło (URL)": "https://www.dealerinfo.net/newsitems/DERBE/DERBE_19627_Wmanualsenda1254t2005y.pdf",
    "Uwagi / ograniczenia": "Derbi Senda 125 4T, wersja instrukcji."
  },
  {
    "Rodzina": "Derbi",
    "Model / kod silnika": "Senda 125 4T",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Cewka WN — wtórne",
    "Wartość": "3,16 ±10%",
    "Jednostka": "kΩ",
    "Warunki pomiaru / zastosowania": "Wg instrukcji",
    "Status weryfikacji": "Dane instrukcji modelowej — sprawdzić wariant",
    "Źródło (URL)": "https://www.dealerinfo.net/newsitems/DERBE/DERBE_19627_Wmanualsenda1254t2005y.pdf",
    "Uwagi / ograniczenia": "Derbi Senda 125 4T, wersja instrukcji."
  },
  {
    "Rodzina": "Derbi",
    "Model / kod silnika": "Senda 125 4T",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Fajka świecy",
    "Wartość": "5 ±20%",
    "Jednostka": "kΩ",
    "Warunki pomiaru / zastosowania": "Wg instrukcji",
    "Status weryfikacji": "Dane instrukcji modelowej — sprawdzić wariant",
    "Źródło (URL)": "https://www.dealerinfo.net/newsitems/DERBE/DERBE_19627_Wmanualsenda1254t2005y.pdf",
    "Uwagi / ograniczenia": "Zapis źródłowy interpretuje wartość jako 5 kΩ ±20%."
  },
  {
    "Rodzina": "Derbi",
    "Model / kod silnika": "Senda 125 4T",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Cewka ładowania",
    "Wartość": "0,4 ±20%",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "Wg instrukcji",
    "Status weryfikacji": "Dane instrukcji modelowej — sprawdzić wariant",
    "Źródło (URL)": "https://www.dealerinfo.net/newsitems/DERBE/DERBE_19627_Wmanualsenda1254t2005y.pdf",
    "Uwagi / ograniczenia": "Pomiar wg wskazanych przewodów."
  },
  {
    "Rodzina": "Derbi",
    "Model / kod silnika": "Senda 125 4T",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Napięcie ładowania",
    "Wartość": "14–15",
    "Jednostka": "V",
    "Warunki pomiaru / zastosowania": "Wg instrukcji",
    "Status weryfikacji": "Dane instrukcji modelowej — sprawdzić wariant",
    "Źródło (URL)": "https://www.dealerinfo.net/newsitems/DERBE/DERBE_19627_Wmanualsenda1254t2005y.pdf",
    "Uwagi / ograniczenia": "Warunki pomiaru zależne od procedury serwisowej."
  },
  {
    "Rodzina": "Derbi",
    "Model / kod silnika": "Senda 125 4T",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Napięcie szczytowe impulsatora",
    "Wartość": "min. 0,7",
    "Jednostka": "V",
    "Warunki pomiaru / zastosowania": "Pomiar napięcia szczytowego",
    "Status weryfikacji": "Dane instrukcji modelowej — sprawdzić wariant",
    "Źródło (URL)": "https://www.dealerinfo.net/newsitems/DERBE/DERBE_19627_Wmanualsenda1254t2005y.pdf",
    "Uwagi / ograniczenia": "Wymaga odpowiedniego adaptera."
  },
  {
    "Rodzina": "Derbi",
    "Model / kod silnika": "Senda 125 4T",
    "Układ": "Mechanika",
    "Parametr": "Luz zaworu ssącego",
    "Wartość": "Niepotwierdzone — nie stosować",
    "Jednostka": "—",
    "Warunki pomiaru / zastosowania": "Brak potwierdzenia w dokumentacji Derbi; nie używać do regulacji",
    "Status weryfikacji": "Niepotwierdzone — dane z innego modelu",
    "Źródło (URL)": "",
    "Uwagi / ograniczenia": "Wcześniejsza wartość pochodzi z instrukcji Beverly 125 4T, nie Derbi Senda 125 4T. Wymaga potwierdzenia w DTR właściwego wariantu."
  },
  {
    "Rodzina": "Derbi",
    "Model / kod silnika": "Senda 125 4T",
    "Układ": "Mechanika",
    "Parametr": "Luz zaworu wydechowego",
    "Wartość": "Niepotwierdzone — nie stosować",
    "Jednostka": "—",
    "Warunki pomiaru / zastosowania": "Brak potwierdzenia w dokumentacji Derbi; nie używać do regulacji",
    "Status weryfikacji": "Niepotwierdzone — dane z innego modelu",
    "Źródło (URL)": "",
    "Uwagi / ograniczenia": "Wcześniejsza wartość pochodzi z instrukcji Beverly 125 4T, nie Derbi Senda 125 4T. Wymaga potwierdzenia w DTR właściwego wariantu."
  },
  {
    "Rodzina": "Derbi",
    "Model / kod silnika": "Senda 125 4T — tabela ogólna mocowań",
    "Układ": "Momenty dokręcania",
    "Parametr": "Śruba/nakrętka M5",
    "Wartość": "5",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Ogólna tabela w instrukcji",
    "Status weryfikacji": "Nie stosować automatycznie do każdego połączenia",
    "Źródło (URL)": "https://www.dealerinfo.net/newsitems/DERBE/DERBE_19627_Wmanualsenda1254t2005y.pdf",
    "Uwagi / ograniczenia": "Moment zależy od elementu, klasy śruby i procedury."
  },
  {
    "Rodzina": "Derbi",
    "Model / kod silnika": "Senda 125 4T — tabela ogólna mocowań",
    "Układ": "Momenty dokręcania",
    "Parametr": "Śruba/nakrętka M6",
    "Wartość": "10",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Ogólna tabela w instrukcji",
    "Status weryfikacji": "Nie stosować automatycznie do każdego połączenia",
    "Źródło (URL)": "https://www.dealerinfo.net/newsitems/DERBE/DERBE_19627_Wmanualsenda1254t2005y.pdf",
    "Uwagi / ograniczenia": "Moment zależy od elementu, klasy śruby i procedury."
  },
  {
    "Rodzina": "Derbi",
    "Model / kod silnika": "Senda 125 4T — tabela ogólna mocowań",
    "Układ": "Momenty dokręcania",
    "Parametr": "Śruba/nakrętka M8",
    "Wartość": "22",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Ogólna tabela w instrukcji",
    "Status weryfikacji": "Nie stosować automatycznie do każdego połączenia",
    "Źródło (URL)": "https://www.dealerinfo.net/newsitems/DERBE/DERBE_19627_Wmanualsenda1254t2005y.pdf",
    "Uwagi / ograniczenia": "Moment zależy od elementu, klasy śruby i procedury."
  },
  {
    "Rodzina": "Derbi",
    "Model / kod silnika": "Senda 125 4T — tabela ogólna mocowań",
    "Układ": "Momenty dokręcania",
    "Parametr": "Śruba/nakrętka M10",
    "Wartość": "34",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Ogólna tabela w instrukcji",
    "Status weryfikacji": "Nie stosować automatycznie do każdego połączenia",
    "Źródło (URL)": "https://www.dealerinfo.net/newsitems/DERBE/DERBE_19627_Wmanualsenda1254t2005y.pdf",
    "Uwagi / ograniczenia": "Moment zależy od elementu, klasy śruby i procedury."
  },
  {
    "Rodzina": "Derbi",
    "Model / kod silnika": "Senda 125 4T — tabela ogólna mocowań",
    "Układ": "Momenty dokręcania",
    "Parametr": "Śruba/nakrętka M12",
    "Wartość": "54",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Ogólna tabela w instrukcji",
    "Status weryfikacji": "Nie stosować automatycznie do każdego połączenia",
    "Źródło (URL)": "https://www.dealerinfo.net/newsitems/DERBE/DERBE_19627_Wmanualsenda1254t2005y.pdf",
    "Uwagi / ograniczenia": "Moment zależy od elementu, klasy śruby i procedury."
  },
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "Aerox 50 / Minarelli 2T LC (Silnik 5BR / 5BS)",
    "Układ": "Silnik / głowica",
    "Parametr": "Moment dokręcania głowicy cylindra",
    "Wartość": "10–12",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, dokręcanie na krzyż w 2 etapach",
    "Status weryfikacji": "Potwierdzone w instrukcji serwisowej",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/yamaha_aerox_servicemanual.pdf",
    "Uwagi / ograniczenia": "Gwint M6, nakrętki mosiężne lub ze stali nierdzewnej, zawsze nowa uszczelka."
  },
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "Aerox 50 / Minarelli 2T LC",
    "Układ": "Silnik / komora spalania",
    "Parametr": "Zalecany prześwit squish (Squish Clearance)",
    "Wartość": "0,80–0,90",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Cyna lutownicza 1,0 mm wprowadzona w osi sworznia tłoka",
    "Status weryfikacji": "Specyfikacja techniczna OEM / Minarelli",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/yamaha_aerox_servicemanual.pdf",
    "Uwagi / ograniczenia": "Dla cylindra seryjnego 50cc. Zbyt mały squish grozi uderzeniem tłoka o głowicę."
  },
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "Aerox 50 / Minarelli 2T",
    "Układ": "Układ napędowy CVT",
    "Parametr": "Moment nakrętki wariatora (Wał M10x1.25)",
    "Wartość": "33–40",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Użycie blokady zębatej wieńca wariatora",
    "Status weryfikacji": "Potwierdzone w instrukcji serwisowej",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/yamaha_aerox_servicemanual.pdf",
    "Uwagi / ograniczenia": "Gwint odtłuszczony, zalecany kropla niebieskiego kleju do gwintów (Loctite 243)."
  },
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "Aerox 50 / Minarelli 2T",
    "Układ": "Układ napędowy CVT",
    "Parametr": "Moment nakrętki dzwonu sprzęgła (Wałek przekładni M10)",
    "Wartość": "40–45",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Klucz blokujący dzwon sprzęgła",
    "Status weryfikacji": "Potwierdzone w instrukcji serwisowej",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/yamaha_aerox_servicemanual.pdf",
    "Uwagi / ograniczenia": "Sprawdzić brak bicia dzwonu i odbarwień fioletowych od przegrzania."
  },
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "Aerox 50 / Minarelli 2T",
    "Układ": "Układ napędowy CVT",
    "Parametr": "Minimalna dopuszczalna szerokość paska napędowego",
    "Wartość": "15,2",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Pomiar suwmiarką w najszerszym miejscu (fabrycznie 16,5 mm)",
    "Status weryfikacji": "Potwierdzone w instrukcji serwisowej",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/yamaha_aerox_servicemanual.pdf",
    "Uwagi / ograniczenia": "Poniżej 15.2 mm pasek wpada za głęboko w korektor, tracąc prędkość maksymalną."
  },
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "Aerox 50 / Minarelli 2T",
    "Układ": "Przekładnia końcowa / zębatki",
    "Parametr": "Pojemność i lepkość oleju przekładni",
    "Wartość": "110",
    "Jednostka": "ml",
    "Warunki pomiaru / zastosowania": "Olej przekładniowy SAE 10W-30 lub 80W-90 GL-4",
    "Status weryfikacji": "Potwierdzone w instrukcji serwisowej",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/yamaha_aerox_servicemanual.pdf",
    "Uwagi / ograniczenia": "Wymiana co 6000 km lub co 2 lata. Nie przelewać powyżej otworu kontrolnego."
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Hi-Per2 50 2T AC/LC (Zip SP, NRG Power, Gilera Runner 50)",
    "Układ": "Silnik / głowica",
    "Parametr": "Moment dokręcania głowicy cylindra M6",
    "Wartość": "10–11",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, etapowo na krzyż",
    "Status weryfikacji": "Dokumentacja warsztatowa Piaggio OEM",
    "Źródło (URL)": "https://www.49ccscoot.com/manuals/Piaggio-NRG-Power-Purejet_Shop_Manual.pdf",
    "Uwagi / ograniczenia": "Szpilki w karterze wkręcone momentem 5-7 Nm."
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Hi-Per2 50 2T",
    "Układ": "Układ napędowy CVT",
    "Parametr": "Moment nakrętki wariatora (Wał M12x1.25)",
    "Wartość": "40–44",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Specjalna blokada wieńca rozrusznika Piaggio",
    "Status weryfikacji": "Dokumentacja warsztatowa Piaggio OEM",
    "Źródło (URL)": "https://www.49ccscoot.com/manuals/Piaggio-NRG-Power-Purejet_Shop_Manual.pdf",
    "Uwagi / ograniczenia": "Większy czop wału niż w Minarelli (M12). Płaska podkładka i podkładka gwiazdowa."
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Hi-Per2 50 2T",
    "Układ": "Układ napędowy CVT",
    "Parametr": "Moment nakrętki dzwonu sprzęgła M10",
    "Wartość": "40–44",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Blokada dzwonu z kołkami",
    "Status weryfikacji": "Dokumentacja warsztatowa Piaggio OEM",
    "Źródło (URL)": "https://www.49ccscoot.com/manuals/Piaggio-NRG-Power-Purejet_Shop_Manual.pdf",
    "Uwagi / ograniczenia": "Średnica dzwonu seryjnego: 107 mm."
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Hi-Per2 50 2T",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Rezystancja impulsatora (Rosso do Bianco)",
    "Wartość": "110–130",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "20°C, odłączony cewkomoduł",
    "Status weryfikacji": "Dokumentacja warsztatowa Piaggio OEM",
    "Źródło (URL)": "https://www.49ccscoot.com/manuals/Piaggio-NRG-Power-Purejet_Shop_Manual.pdf",
    "Uwagi / ograniczenia": "W instalacjach z cewkomodułem 4-pinowym (CDI zintegrowany z cewką WN)."
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Hi-Per2 50 2T",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Rezystancja cewki zasilającej statora (Verde do Bianco)",
    "Wartość": "650–780",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "20°C, odłączony cewkomoduł",
    "Status weryfikacji": "Dokumentacja warsztatowa Piaggio OEM",
    "Źródło (URL)": "https://www.49ccscoot.com/manuals/Piaggio-NRG-Power-Purejet_Shop_Manual.pdf",
    "Uwagi / ograniczenia": "Przewód Verde to linia wysokiego napięcia ze statora zasilająca kondensator CDI."
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Hi-Per2 50 2T",
    "Układ": "Silnik / komora spalania",
    "Parametr": "Squish clearance Piaggio 50cc",
    "Wartość": "0,85–0,95",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Pomiary w osi sworznia tłoka, uszczelka pod cylinder seryjna",
    "Status weryfikacji": "Potwierdzone w dokumentacji technicznej",
    "Źródło (URL)": "https://www.49ccscoot.com/manuals/Piaggio-NRG-Power-Purejet_Shop_Manual.pdf",
    "Uwagi / ograniczenia": "Dla głowicy seryjnej. Uszczelka miedziana lub O-ring w zależności od wersji AC/LC."
  },
  {
    "Rodzina": "Derbi",
    "Model / kod silnika": "D50B0 / D50B1 Euro 3 / Euro 4 (Senda, GPR, Aprilia RS4 50)",
    "Układ": "Silnik / głowica",
    "Parametr": "Moment dokręcania głowicy M7",
    "Wartość": "14–16",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, nakrętki M7 z podkładkami miedzianymi",
    "Status weryfikacji": "Instrukcja warsztatowa Derbi OEM",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/derbi_senda_servicemanual.pdf",
    "Uwagi / ograniczenia": "W silnikach EBE/EBS starszej generacji nakrętki M6 dokręcane momentem 10-12 Nm."
  },
  {
    "Rodzina": "Derbi",
    "Model / kod silnika": "D50B0",
    "Układ": "Sprzęgło / skrzynia manualna",
    "Parametr": "Moment nakrętki kosza sprzęgłowego M12",
    "Wartość": "35–40",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Użycie blokady kosza sprzęgła, nowa podkładka zabezpieczająca",
    "Status weryfikacji": "Instrukcja warsztatowa Derbi OEM",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/derbi_senda_servicemanual.pdf",
    "Uwagi / ograniczenia": "Zagiąć wąs podkładki koronowej po dokręceniu."
  },
  {
    "Rodzina": "Derbi",
    "Model / kod silnika": "D50B0",
    "Układ": "Skrzynia biegów / sprzęgło",
    "Parametr": "Pojemność i specyfikacja oleju skrzyni biegów",
    "Wartość": "650",
    "Jednostka": "ml",
    "Warunki pomiaru / zastosowania": "Olej do mokrych sprzęgieł 10W-40 JASO MA2",
    "Status weryfikacji": "Instrukcja warsztatowa Derbi OEM",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/derbi_senda_servicemanual.pdf",
    "Uwagi / ograniczenia": "Nigdy nie stosować olejów samochodowych z modyfikatorami tarcia (ślizganie tarcz)."
  },
  {
    "Rodzina": "Minarelli",
    "Model / kod silnika": "AM6 50cc 2T (Yamaha DT 50, TZR 50, Rieju MRT, Beta RR 50)",
    "Układ": "Silnik / głowica",
    "Parametr": "Moment dokręcania głowicy cylindra M6",
    "Wartość": "10–12",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, równomiernie po przekątnej",
    "Status weryfikacji": "Instrukcja warsztatowa Minarelli AM6 OEM",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/minarelli_am6_servicemanual.pdf",
    "Uwagi / ograniczenia": "Szpilki cylindra w karter: 7-9 Nm. O-ringi głowicy montować na sucho lub z kroplą płynu."
  },
  {
    "Rodzina": "Minarelli",
    "Model / kod silnika": "AM6 50cc 2T",
    "Układ": "Skrzynia biegów / sprzęgło",
    "Parametr": "Pojemność oleju skrzyni biegów",
    "Wartość": "750",
    "Jednostka": "ml",
    "Warunki pomiaru / zastosowania": "Olej 10W-30 / 10W-40 JASO MA-2",
    "Status weryfikacji": "Instrukcja warsztatowa Minarelli AM6 OEM",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/minarelli_am6_servicemanual.pdf",
    "Uwagi / ograniczenia": "Kontrola poziomu śrubą kontrolną w prawej pokrywie silnika."
  },
  {
    "Rodzina": "Minarelli",
    "Model / kod silnika": "AM6 50cc 2T",
    "Układ": "Silnik / tłok",
    "Parametr": "Luz na zamkach pierścieni tłokowych",
    "Wartość": "0,15–0,30",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Pierścień włożony w cylinder 15 mm od górnej krawędzi",
    "Status weryfikacji": "Instrukcja warsztatowa Minarelli AM6 OEM",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/minarelli_am6_servicemanual.pdf",
    "Uwagi / ograniczenia": "Limit zużycia (Service Limit): 0,45 mm. Powyżej wymienić pierścienie."
  },
  {
    "Rodzina": "GY6 / QMB139",
    "Model / kod silnika": "139QMB / 1P39QMB 50cc 4T",
    "Układ": "Rozrząd / zawory",
    "Parametr": "Luz zaworowy — zawór ssący (zimny silnik)",
    "Wartość": "0,05",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Silnik zimny (< 30°C), tłok w GMP suwu sprężania (znaki T i otwory na zębatce)",
    "Status weryfikacji": "Instrukcja warsztatowa 139QMB OEM",
    "Źródło (URL)": "https://www.scribd.com/document/421468806/CGen-GY6-50cc-Service-Manual-pdf",
    "Uwagi / ograniczenia": "Dopuszczalny zakres: 0.04-0.06 mm. Przy braku luzu silnik gaśnie po rozgrzaniu."
  },
  {
    "Rodzina": "GY6 / QMB139",
    "Model / kod silnika": "139QMB / 1P39QMB 50cc 4T",
    "Układ": "Rozrząd / zawory",
    "Parametr": "Luz zaworowy — zawór wydechowy (zimny silnik)",
    "Wartość": "0,07–0,08",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Silnik zimny (< 30°C), tłok w GMP suwu sprężania",
    "Status weryfikacji": "Instrukcja warsztatowa 139QMB OEM",
    "Źródło (URL)": "https://www.scribd.com/document/421468806/CGen-GY6-50cc-Service-Manual-pdf",
    "Uwagi / ograniczenia": "Zawór wydechowy nagrzewa się mocniej; luz nie może być mniejszy niż 0.06 mm."
  },
  {
    "Rodzina": "GY6 / QMB139",
    "Model / kod silnika": "139QMB 50cc 4T",
    "Układ": "Silnik / głowica",
    "Parametr": "Moment dokręcania nakrętek głowicy (Szpilki M7)",
    "Wartość": "14–16",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Dokręcać na krzyż w 2 krokach: 8 Nm -> 15 Nm",
    "Status weryfikacji": "Instrukcja warsztatowa 139QMB OEM",
    "Źródło (URL)": "https://www.scribd.com/document/421468806/CGen-GY6-50cc-Service-Manual-pdf",
    "Uwagi / ograniczenia": "Dwie boczne śruby M6 łańcuszka rozrządu dokręcić momentem 9-10 Nm po dociągnięciu głowicy."
  },
  {
    "Rodzina": "GY6 / QMB139",
    "Model / kod silnika": "139QMB 50cc 4T",
    "Układ": "Układ smarowania",
    "Parametr": "Pojemność oleju silnikowego",
    "Wartość": "750–800",
    "Jednostka": "ml",
    "Warunki pomiaru / zastosowania": "Olej 10W-40 API SJ/SL, bagnet sprawdzany bez wkręcania!",
    "Status weryfikacji": "Instrukcja warsztatowa 139QMB OEM",
    "Źródło (URL)": "https://www.scribd.com/document/421468806/CGen-GY6-50cc-Service-Manual-pdf",
    "Uwagi / ograniczenia": "Kluczowa zasada GY6: bagnet opieramy na krawędzi gwintu, NIE wkręcamy!"
  },
  {
    "Rodzina": "GY6 / QMB139",
    "Model / kod silnika": "139QMB 50cc 4T",
    "Układ": "Układ napędowy CVT",
    "Parametr": "Moment nakrętki wariatora i dzwonu sprzęgła (M10)",
    "Wartość": "38–42",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Użycie blokady zębatej wieńca rozrusznika",
    "Status weryfikacji": "Instrukcja warsztatowa 139QMB OEM",
    "Źródło (URL)": "https://www.scribd.com/document/421468806/CGen-GY6-50cc-Service-Manual-pdf",
    "Uwagi / ograniczenia": "Waga seryjnych rolek 16x13 mm: 6.5g - 8.5g zależnie od wariantu przełożenia."
  },
  {
    "Rodzina": "GY6 / QMB139",
    "Model / kod silnika": "139QMB 50cc 4T",
    "Układ": "Elektryka / ładowanie",
    "Parametr": "Rezystancja impulsatora (Pickup Coil)",
    "Wartość": "120–160",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "Między przewodem Niebiesko-Białym a masą silnika",
    "Status weryfikacji": "Instrukcja warsztatowa 139QMB OEM",
    "Źródło (URL)": "https://www.scribd.com/document/421468806/CGen-GY6-50cc-Service-Manual-pdf",
    "Uwagi / ograniczenia": "Przerwa między impulsatorem a wypustem magneta: 0.5–0.7 mm."
  },
  {
    "Rodzina": "GY6 125/150",
    "Model / kod silnika": "152QMI (125cc) / 157QMJ (150cc) 4T",
    "Układ": "Rozrząd / zawory",
    "Parametr": "Luz zaworowy — zawór ssący / wydechowy",
    "Wartość": "Ssący: 0,08 / Wydech: 0,10",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, znak T w GMP",
    "Status weryfikacji": "Dokumentacja serwisowa GY6 125/150",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/gy6_125_150_servicemanual.pdf",
    "Uwagi / ograniczenia": "Przy eksploatacji szosowej zalecane 0.08 mm ssący, 0.12 mm wydech."
  },
  {
    "Rodzina": "GY6 125/150",
    "Model / kod silnika": "152QMI / 157QMJ",
    "Układ": "Silnik / głowica",
    "Parametr": "Moment dokręcania głowicy (Nakrętki M8)",
    "Wartość": "20–24",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Na krzyż etapami: 10 Nm -> 22 Nm",
    "Status weryfikacji": "Dokumentacja serwisowa GY6 125/150",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/gy6_125_150_servicemanual.pdf",
    "Uwagi / ograniczenia": "Śruby boczne M6: 10 Nm."
  },
  {
    "Rodzina": "GY6 125/150",
    "Model / kod silnika": "152QMI / 157QMJ",
    "Układ": "Układ napędowy CVT",
    "Parametr": "Moment nakrętki wariatora M12",
    "Wartość": "55–60",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Blokada wieńca zębatego",
    "Status weryfikacji": "Dokumentacja serwisowa GY6 125/150",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/gy6_125_150_servicemanual.pdf",
    "Uwagi / ograniczenia": "Wymiary seryjnych rolek: 18x14 mm, waga fabryczna 13-14g."
  },
  {
    "Rodzina": "Honda",
    "Model / kod silnika": "PCX 125 / SH 125i (Silnik eSP JF28 / JF47 / JF56 / JK05)",
    "Układ": "Rozrząd / zawory",
    "Parametr": "Luz zaworowy zaworów ssących (Silnik 2V eSP)",
    "Wartość": "0,10 ± 0,02",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik (< 35°C), znak 'T' na kole alternatora",
    "Status weryfikacji": "Instrukcja warsztatowa Honda Motor Co. OEM",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/honda_pcx_servicemanual.pdf",
    "Uwagi / ograniczenia": "Dla wersji 2-zaworowej (do 2020 r.). Silniki eSP+ 4-zaworowe (od 2021) wymagają: IN 0.10, EX 0.24 mm."
  },
  {
    "Rodzina": "Honda",
    "Model / kod silnika": "PCX 125 / SH 125i (Silnik eSP)",
    "Układ": "Rozrząd / zawory",
    "Parametr": "Luz zaworowy zaworu wydechowego (Silnik 2V eSP)",
    "Wartość": "0,24 ± 0,02",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik (< 35°C), znak 'T' na alternatorze",
    "Status weryfikacji": "Instrukcja warsztatowa Honda Motor Co. OEM",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/honda_pcx_servicemanual.pdf",
    "Uwagi / ograniczenia": "Znacznie większy luz wydechu chroni zawór przed wypaleniem."
  },
  {
    "Rodzina": "Honda",
    "Model / kod silnika": "PCX 125 / SH 125i",
    "Układ": "Silnik / świeca zapłonowa",
    "Parametr": "Typ świecy i odstęp elektrod",
    "Wartość": "NGK CPR7EA-9 (0,8–0,9 mm)",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Szczelinomierz płytkowy",
    "Status weryfikacji": "Instrukcja warsztatowa Honda OEM",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/honda_pcx_servicemanual.pdf",
    "Uwagi / ograniczenia": "Moment dokręcania świecy: 16 Nm."
  },
  {
    "Rodzina": "Honda",
    "Model / kod silnika": "PCX 125 / SH 125i",
    "Układ": "Układ napędowy CVT",
    "Parametr": "Moment nakrętki wariatora (Wał M12)",
    "Wartość": "54",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Użycie uchwytu wieńca Honda Special Tool",
    "Status weryfikacji": "Instrukcja warsztatowa Honda OEM",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/honda_pcx_servicemanual.pdf",
    "Uwagi / ograniczenia": "Moment nakrętki dzwonu sprzęgła: 49 Nm."
  },
  {
    "Rodzina": "Honda",
    "Model / kod silnika": "PCX 125 / SH 125i",
    "Układ": "Układ smarowania",
    "Parametr": "Pojemność oleju silnikowego przy wymianie",
    "Wartość": "800",
    "Jednostka": "ml",
    "Warunki pomiaru / zastosowania": "Olej Honda 4-stroke 10W-30 MB (Low Friction)",
    "Status weryfikacji": "Instrukcja warsztatowa Honda OEM",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/honda_pcx_servicemanual.pdf",
    "Uwagi / ograniczenia": "Specyfikacja JASO MB (do suchych sprzęgieł CVT, obniżone opory tarcia)."
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Leader 125 4T (Vespa LX/LXV, Piaggio Liberty, Beverly 125)",
    "Układ": "Rozrząd / zawory",
    "Parametr": "Luz zaworowy — zawór ssący (zimny)",
    "Wartość": "0,10",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik (< 25°C)",
    "Status weryfikacji": "Dokumentacja Piaggio Group OEM",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/piaggio_beverly_125_servicemanual.pdf",
    "Uwagi / ograniczenia": "Dla głowic 2V i 4V Leader. Sprawdzać co 6000 km."
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Leader 125 4T",
    "Układ": "Rozrząd / zawory",
    "Parametr": "Luz zaworowy — zawór wydechowy (zimny)",
    "Wartość": "0,15",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik (< 25°C)",
    "Status weryfikacji": "Dokumentacja Piaggio Group OEM",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/piaggio_beverly_125_servicemanual.pdf",
    "Uwagi / ograniczenia": "Zbyt mały luz powoduje kichanie w wydech i trudny rozruch na gorąco."
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Quasar 250 / 300 i.e. (Vespa GTS 250/300, Beverly 250/300)",
    "Układ": "Rozrząd / zawory",
    "Parametr": "Luz zaworowy — zawór ssący (4V)",
    "Wartość": "0,10",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik (< 25°C), nacięcie na kole zębatym rozrządu zgrane z punktem 4V",
    "Status weryfikacji": "Dokumentacja warsztatowa Piaggio / Vespa OEM",
    "Źródło (URL)": "https://manuals.vespa.com/service_manuals/",
    "Uwagi / ograniczenia": "Zawory ssące: 0.10 mm, zawory wydechowe: 0.15 mm."
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Quasar 250 / 300 i.e.",
    "Układ": "Układ napędowy CVT",
    "Parametr": "Moment nakrętki wariatora M14",
    "Wartość": "75–83",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Specjalna blokada dzwonu zębatego wariatora Piaggio",
    "Status weryfikacji": "Dokumentacja warsztatowa Piaggio / Vespa OEM",
    "Źródło (URL)": "https://manuals.vespa.com/service_manuals/",
    "Uwagi / ograniczenia": "Moment nakrętki dzwonu sprzęgła: 54–60 Nm."
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Quasar 250 / 300 i.e.",
    "Układ": "Silnik / świeca zapłonowa",
    "Parametr": "Typ świecy zapłonowej",
    "Wartość": "NGK CR8EKB (dwuelektrodowa)",
    "Jednostka": "—",
    "Warunki pomiaru / zastosowania": "Odstęp elektrod: 0,7–0,8 mm, moment 12–14 Nm",
    "Status weryfikacji": "Dokumentacja warsztatowa Piaggio / Vespa OEM",
    "Źródło (URL)": "https://manuals.vespa.com/service_manuals/",
    "Uwagi / ograniczenia": "Świeca z dwiema elektrodami bocznymi gwarantuje stabilną iskrę w silnikach Quasar."
  },
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "NMAX 125 (Silnik 4V VVA Blue Core)",
    "Układ": "Rozrząd / zawory",
    "Parametr": "Luz zaworowy — zawór ssący (zimny silnik)",
    "Wartość": "0,10–0,14",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik (< 30°C), krzywka VVA w pozycji niskich obrotów (Low Cam)",
    "Status weryfikacji": "Dokumentacja warsztatowa Yamaha Motor Co. OEM",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/yamaha_nmax_servicemanual.pdf",
    "Uwagi / ograniczenia": "Układ zmiennych faz rozrządu VVA! Dźwigienki zaworowe ze śrubami regulacyjnymi."
  },
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "NMAX 125 (Silnik 4V VVA)",
    "Układ": "Rozrząd / zawory",
    "Parametr": "Luz zaworowy — zawór wydechowy (zimny silnik)",
    "Wartość": "0,21–0,25",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik (< 30°C)",
    "Status weryfikacji": "Dokumentacja warsztatowa Yamaha Motor Co. OEM",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/yamaha_nmax_servicemanual.pdf",
    "Uwagi / ograniczenia": "Świeca NGK CPR8EA-9 (odstęp elektrod 0.8–0.9 mm)."
  },
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "XMAX 300 (Silnik 300cc Blue Core)",
    "Układ": "Rozrząd / zawory",
    "Parametr": "Luz zaworowy — zawory ssące / wydechowe",
    "Wartość": "Ssący: 0,10–0,14 / Wydechowy: 0,22–0,26",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik (< 25°C)",
    "Status weryfikacji": "Dokumentacja warsztatowa Yamaha OEM",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/yamaha_xmax300_servicemanual.pdf",
    "Uwagi / ograniczenia": "Pojemność oleju silnikowego: 1500 ml z wymianą filtra. Moment śruby spustowej: 20 Nm."
  },
  {
    "Rodzina": "Kymco",
    "Model / kod silnika": "Agility 50 4T / Like 50 4T (Silnik KG10)",
    "Układ": "Rozrząd / zawory",
    "Parametr": "Luz zaworowy — ssący i wydechowy",
    "Wartość": "Ssący: 0,08 / Wydechowy: 0,08",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, znak T na kole magnesowym",
    "Status weryfikacji": "Instrukcja serwisowa Kymco Motors OEM",
    "Źródło (URL)": "https://kymco.pl/instrukcje-obslugi/",
    "Uwagi / ograniczenia": "Kymco fabrycznie zaleca 0.08 mm dla obu zaworów w silnikach 50 4T."
  },
  {
    "Rodzina": "Kymco",
    "Model / kod silnika": "Downtown 300i / K-XCT 300 (Silnik SK60)",
    "Układ": "Rozrząd / zawory",
    "Parametr": "Luz zaworowy zaworów ssących i wydechowych",
    "Wartość": "Ssący: 0,10 / Wydechowy: 0,10",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, tłok w GMP",
    "Status weryfikacji": "Instrukcja warsztatowa Kymco OEM",
    "Źródło (URL)": "https://kymco.pl/instrukcje-obslugi/",
    "Uwagi / ograniczenia": "Silnik 4-zaworowy SOHC o mocy 30 KM. Świeca NGK CR7E (przerwa 0.7 mm)."
  },
  {
    "Rodzina": "Peugeot",
    "Model / kod silnika": "Kisbee 50 4T (Silnik 139QMB-E / XS1P37QMA)",
    "Układ": "Rozrząd / zawory",
    "Parametr": "Luz zaworowy ssący / wydechowy",
    "Wartość": "Ssący: 0,08 / Wydechowy: 0,10",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik (< 30°C)",
    "Status weryfikacji": "Dokumentacja Peugeot Motocycles OEM",
    "Źródło (URL)": "https://www.skuteryostrow.pl/strona/images/download/instrukcje_obslugi-chinskie/serwisowka2T.pdf",
    "Uwagi / ograniczenia": "W wersjach Euro 4 / Euro 5 z wtryskiem dellorto ECS: luz nie może spaść poniżej 0.06 mm."
  },
  {
    "Rodzina": "Peugeot",
    "Model / kod silnika": "Speedfight 2 / 3 50cc 2T (Silnik FB)",
    "Układ": "Układ zasilania / gaźnik",
    "Parametr": "Wykręcenie śruby składu mieszanki wolnych obrotów",
    "Wartość": "1,5–1,75",
    "Jednostka": "obr.",
    "Warunki pomiaru / zastosowania": "Gaźnik Gurtner / Dellorto PHVA 12, filtr seryjny czysty",
    "Status weryfikacji": "Dokumentacja techniczna Peugeot",
    "Źródło (URL)": "https://www.skuteryostrow.pl/strona/images/download/instrukcje_obslugi-chinskie/serwisowka2T.pdf",
    "Uwagi / ograniczenia": "Śrubę dokręcić delikatnie do oporu, a następnie cofnąć o 1.5–1.75 obrotu."
  }
,
  {
    "Rodzina": "Honda",
    "Model / kod silnika": "PCX 125 eSP (JF47 / JF57 / JK05)",
    "Układ": "Mechanika / zawory",
    "Parametr": "Luz zaworu ssącego",
    "Wartość": "0,10 ± 0,02",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik (poniżej 35°C), tłok w GMP suwu sprężania",
    "Status weryfikacji": "Potwierdzone OEM (Honda Service Manual PCX125)",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/honda_pcx_servicemanual.pdf",
    "Uwagi / ograniczenia": "Regulacja śrubowa z nakrętką kontrującą (klucz 9 mm). Dokręcać nakrętkę z wyczuciem (10 Nm)."
  },
  {
    "Rodzina": "Honda",
    "Model / kod silnika": "PCX 125 eSP (JF47 / JF57 / JK05)",
    "Układ": "Mechanika / zawory",
    "Parametr": "Luz zaworu wydechowego",
    "Wartość": "0,24 ± 0,02",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik (poniżej 35°C), tłok w GMP suwu sprężania",
    "Status weryfikacji": "Potwierdzone OEM (Honda Service Manual PCX125)",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/honda_pcx_servicemanual.pdf",
    "Uwagi / ograniczenia": "Znacznie większy luz niż na ssaniu ze względu na rozszerzalność cieplną trzonka zaworu wydechowego."
  },
  {
    "Rodzina": "Honda",
    "Model / kod silnika": "PCX 125 eSP (JF47 / JF57 / JK05)",
    "Układ": "Układ zapłonowy",
    "Parametr": "Świeca zapłonowa — typ i odstęp elektrod",
    "Wartość": "NGK CPR7EA-9 (odstęp 0,8–0,9 mm)",
    "Jednostka": "oznaczenie / mm",
    "Warunki pomiaru / zastosowania": "Świeca standardowa wg specyfikacji fabrycznej",
    "Status weryfikacji": "Potwierdzone OEM (Honda Service Manual)",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/honda_pcx_servicemanual.pdf",
    "Uwagi / ograniczenia": "Moment dokręcania świecy: 16 Nm w aluminiowej głowicy."
  },
  {
    "Rodzina": "Honda",
    "Model / kod silnika": "PCX 125 eSP (JF47 / JF57 / JK05)",
    "Układ": "Momenty dokręcania",
    "Parametr": "Nakrętka wariatora (przednia)",
    "Wartość": "59",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Gwint M12, czysty, suchy",
    "Status weryfikacji": "Potwierdzone OEM (Honda Service Manual PCX125)",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/honda_pcx_servicemanual.pdf",
    "Uwagi / ograniczenia": "Konieczna blokada koła talerzowego wariatora; nie dokręcać kluczem udarowym na oko!"
  },
  {
    "Rodzina": "Honda",
    "Model / kod silnika": "PCX 125 eSP (JF47 / JF57 / JK05)",
    "Układ": "Momenty dokręcania",
    "Parametr": "Nakrętka dzwonu sprzęgła (tylna)",
    "Wartość": "49",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Gwint M10, czysty",
    "Status weryfikacji": "Potwierdzone OEM (Honda Service Manual PCX125)",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/honda_pcx_servicemanual.pdf",
    "Uwagi / ograniczenia": "Zastosować blokadę widełkową dzwonu sprzęgła."
  },
  {
    "Rodzina": "Honda",
    "Model / kod silnika": "PCX 125 eSP (JF47 / JF57 / JK05)",
    "Układ": "CVT / serwis",
    "Parametr": "Szerokość paska napędowego CVT (limit zużycia)",
    "Wartość": "20,8 (nowy: 21,8–22,2)",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Pomiar suwmiarką w najszerszym punkcie zewnętrznym",
    "Status weryfikacji": "Potwierdzone OEM (Honda Service Manual PCX125)",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/honda_pcx_servicemanual.pdf",
    "Uwagi / ograniczenia": "Wymiana przy osiągnięciu limitu lub co 24 000 km."
  },
  {
    "Rodzina": "Honda",
    "Model / kod silnika": "PCX 125 eSP (JF47 / JF57 / JK05)",
    "Układ": "Serwis / płyny",
    "Parametr": "Ilość oleju silnikowego przy wymianie",
    "Wartość": "0,8 (0,9 po remoncie)",
    "Jednostka": "L",
    "Warunki pomiaru / zastosowania": "Olej 10W30 / 10W40 API SJ/SL, norma JASO MB (do suchych sprzęgieł skuterowych)",
    "Status weryfikacji": "Potwierdzone OEM (Honda Service Manual)",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/honda_pcx_servicemanual.pdf",
    "Uwagi / ograniczenia": "W skuterach CVT stosować oleje JASO MB o obniżonym tarciu (brak mokrego sprzęgła w silniku!)."
  },
  {
    "Rodzina": "Honda",
    "Model / kod silnika": "PCX 125 eSP (JF47 / JF57 / JK05)",
    "Układ": "Serwis / płyny",
    "Parametr": "Ilość oleju w przekładni końcowej",
    "Wartość": "0,12 (0,14 po demontażu)",
    "Jednostka": "L",
    "Warunki pomiaru / zastosowania": "Olej silnikowy 10W30 lub przekładniowy 80W90",
    "Status weryfikacji": "Potwierdzone OEM (Honda Service Manual)",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/honda_pcx_servicemanual.pdf",
    "Uwagi / ograniczenia": "Wymiana co 2 lata lub co 12 000 km."
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "i-Get 125 4T 3V (Euro 4 / Euro 5)",
    "Układ": "Mechanika / zawory",
    "Parametr": "Luz zaworów ssących (2 zawory)",
    "Wartość": "0,10",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik (20°C), GMP suwu sprężania",
    "Status weryfikacji": "Potwierdzone w instrukcji warsztatowej Piaggio i-Get",
    "Źródło (URL)": "https://manuals.piaggio.com/",
    "Uwagi / ograniczenia": "Konstrukcja 3-zaworowa: dwa zawory ssące regulowane śrubami M5 z kontrą."
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "i-Get 125 4T 3V (Euro 4 / Euro 5)",
    "Układ": "Mechanika / zawory",
    "Parametr": "Luz zaworu wydechowego (1 zawór)",
    "Wartość": "0,15",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik (20°C), GMP suwu sprężania",
    "Status weryfikacji": "Potwierdzone w instrukcji warsztatowej Piaggio i-Get",
    "Źródło (URL)": "https://manuals.piaggio.com/",
    "Uwagi / ograniczenia": "Pojedynczy duży zawór wydechowy. Nie ustawiać ciaśniej niż 0.15 mm, by uniknąć podparcia na gorąco."
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "i-Get 125 4T 3V (Euro 4 / Euro 5)",
    "Układ": "Momenty dokręcania",
    "Parametr": "Nakrętka wariatora wału korbowego M12",
    "Wartość": "55–60",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Gwint odtłuszczony, suchy",
    "Status weryfikacji": "Potwierdzone w instrukcji warsztatowej Piaggio",
    "Źródło (URL)": "https://manuals.piaggio.com/",
    "Uwagi / ograniczenia": "Zastosować nową nakrętkę lub kroplę niebieskiego kleju do gwintów średniej mocy."
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "i-Get 125 4T 3V (Euro 4 / Euro 5)",
    "Układ": "Układ zasilania / wtrysk EFI",
    "Parametr": "Ciśnienie robocze pompy paliwa",
    "Wartość": "3,0 ± 0,2",
    "Jednostka": "bar",
    "Warunki pomiaru / zastosowania": "Manometr wpięty trójnikiem w przewód zasilający listwę wtryskiwacza na zapłonie",
    "Status weryfikacji": "Dokumentacja diagnostyczna Piaggio EFI",
    "Źródło (URL)": "https://manuals.piaggio.com/",
    "Uwagi / ograniczenia": "Spadek poniżej 2.5 bar powoduje dławienie przy gwałtownym otwarciu przepustnicy."
  },
  {
    "Rodzina": "Chyba / 139FMB",
    "Model / kod silnika": "Silnik 139FMB / 147FMD (50cc – 110cc poziomy 4T)",
    "Układ": "Mechanika / zawory",
    "Parametr": "Luz zaworu ssącego",
    "Wartość": "0,05",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, znak 'T' na magnecie zbieżny ze знаkiem karteru w suwie sprężania",
    "Status weryfikacji": "Zweryfikowane warsztatowo / DTR Romet & Zongshen",
    "Źródło (URL)": "https://motomanuals.pl/romet-ogar-202-manual.pdf",
    "Uwagi / ograniczenia": "Szczelinomierz 0.05 mm ma wchodzić z lekkim oporem, 0.06 mm nie może wejść."
  },
  {
    "Rodzina": "Chyba / 139FMB",
    "Model / kod silnika": "Silnik 139FMB / 147FMD (50cc – 110cc poziomy 4T)",
    "Układ": "Mechanika / zawory",
    "Parametr": "Luz zaworu wydechowego",
    "Wartość": "0,07",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, znak 'T' na magnecie w suwie sprężania",
    "Status weryfikacji": "Zweryfikowane warsztatowo / DTR Romet & Zongshen",
    "Źródło (URL)": "https://motomanuals.pl/romet-ogar-202-manual.pdf",
    "Uwagi / ograniczenia": "Zbyt mały luz (<0.04 mm) doprowadza do wypalenia przylgni zaworowej w ciągu 500 km."
  },
  {
    "Rodzina": "Chyba / 139FMB",
    "Model / kod silnika": "Silnik 139FMB / 147FMD (50cc – 110cc poziomy 4T)",
    "Układ": "Momenty dokręcania",
    "Parametr": "Nakrętki kołpakowe szpilek głowicy cylindra M7",
    "Wartość": "12–14",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, dokręcanie na krzyż w 2 etapach (etap 1: 8 Nm, etap 2: 13 Nm)",
    "Status weryfikacji": "DTR silników poziomych Honda Cub / Zongshen",
    "Źródło (URL)": "https://motomanuals.pl/romet-ogar-202-manual.pdf",
    "Uwagi / ograniczenia": "Zwrócić uwagę na miedzianą podkładkę uszczelniającą na dolnej prawej szpilce magistrali olejowej!"
  },
  {
    "Rodzina": "Chyba / 139FMB",
    "Model / kod silnika": "Silnik 139FMB / 147FMD (50cc – 110cc poziomy 4T)",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Rezystancja impulsatora zapłonu (Pick-up coil)",
    "Wartość": "130–160",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "20°C, pomiar między kablem niebiesko-białym a masą zieloną",
    "Status weryfikacji": "Pomiary warsztatowe wzorcowe",
    "Źródło (URL)": "https://motomanuals.pl/romet-ogar-202-manual.pdf",
    "Uwagi / ograniczenia": "Brak oporności (rozwarcie) lub zwarcie do masy oznacza uszkodzenie impulsatora i brak iskry."
  },
  {
    "Rodzina": "Chyba / 139FMB",
    "Model / kod silnika": "Silnik 139FMB / 147FMD (50cc – 110cc poziomy 4T)",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Cewka zasilająca AC-CDI w statorze",
    "Wartość": "400–550",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "20°C, pomiar między kablem czarno-czerwonym a masą zieloną",
    "Status weryfikacji": "Pomiary warsztatowe wzorcowe",
    "Źródło (URL)": "https://motomanuals.pl/romet-ogar-202-manual.pdf",
    "Uwagi / ograniczenia": "Dotyczy układów z modułem AC-CDI (zasilanym bezpośrednio ze statora wysokonapięciowego)."
  },
  {
    "Rodzina": "Derbi",
    "Model / kod silnika": "D50B0 / D50B1 (Senda / SX / SMT 50cc 2T)",
    "Układ": "Mechanika / cylinder",
    "Parametr": "Moment dokręcania nakrętek głowicy M7",
    "Wartość": "15–18",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, nakrętki dociągane na krzyż",
    "Status weryfikacji": "Potwierdzone OEM Derbi Piaggio Group",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/derbi_d50b0_servicemanual.pdf",
    "Uwagi / ograniczenia": "Zawsze wymieniać 4 miedziane oringi szpilek w głowicy dwuczęściowej."
  },
  {
    "Rodzina": "Derbi",
    "Model / kod silnika": "D50B0 / D50B1 (Senda / SX / SMT 50cc 2T)",
    "Układ": "Mechanika / tłok",
    "Parametr": "Luz na zamku pierścienia tłokowego",
    "Wartość": "0,15–0,30",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Pierścień włożony poziomo 15 mm od górnej krawędzi gładzi cylindra",
    "Status weryfikacji": "Potwierdzone OEM Derbi",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/derbi_d50b0_servicemanual.pdf",
    "Uwagi / ograniczenia": "Limit zużycia: 0.40 mm. Przy wartości >0.40 mm pierścienie lub cylinder do wymiany."
  },
  {
    "Rodzina": "Derbi",
    "Model / kod silnika": "D50B0 / D50B1 (Senda / SX / SMT 50cc 2T)",
    "Układ": "Serwis / skrzynia biegów",
    "Parametr": "Pojemność oleju w skrzyni biegów",
    "Wartość": "650",
    "Jednostka": "ml",
    "Warunki pomiaru / zastosowania": "Olej 10W40 do mokrych sprzęgieł motocyklowych (JASO MA2) lub SAE 75W90",
    "Status weryfikacji": "Potwierdzone OEM Derbi",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/derbi_d50b0_servicemanual.pdf",
    "Uwagi / ograniczenia": "Nie stosować olejów samochodowych z modyfikatorami tarcia (spowodują ślizganie sprzęgła!)."
  },
  {
    "Rodzina": "Derbi",
    "Model / kod silnika": "D50B0 / D50B1 (Senda / SX / SMT 50cc 2T)",
    "Układ": "Zapłon / elektryka",
    "Parametr": "Wyprzedzenie zapłonu",
    "Wartość": "1,2",
    "Jednostka": "mm przed GMP",
    "Warunki pomiaru / zastosowania": "Stator Ducati Energia 6-cewkowy lub Leonelli",
    "Status weryfikacji": "Potwierdzone OEM Derbi",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/derbi_d50b0_servicemanual.pdf",
    "Uwagi / ograniczenia": "Pomiar czujnikiem zegarowym wkręconym w gniazdo świecy M14."
  },
  {
    "Rodzina": "KYMCO",
    "Model / kod silnika": "Agility 50 4T (silnik KG10 / CK50QT)",
    "Układ": "Mechanika / zawory",
    "Parametr": "Luz zaworu ssącego i wydechowego",
    "Wartość": "0,08 (oba)",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, znak 'T' na magnecie, duże otwory zębatki wałka równolegle do krawędzi głowicy",
    "Status weryfikacji": "Potwierdzone OEM Kymco Service Manual",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/kymco_agility_servicemanual.pdf",
    "Uwagi / ograniczenia": "Kymco fabrycznie zaleca 0.08 mm dla obu zaworów w silnikach 50 4T."
  },
  {
    "Rodzina": "KYMCO",
    "Model / kod silnika": "Agility 125 4T (silnik KN25)",
    "Układ": "Mechanika / zawory",
    "Parametr": "Luz zaworu ssącego i wydechowego 125cc",
    "Wartość": "0,12 (oba)",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik (poniżej 30°C)",
    "Status weryfikacji": "Potwierdzone OEM Kymco Service Manual",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/kymco_agility_servicemanual.pdf",
    "Uwagi / ograniczenia": "Dla wersji 125cc Kymco stosuje symetryczny luz 0.12 mm."
  },
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "YBR 125 / XT 125 (silnik E399E / 154FMI)",
    "Układ": "Mechanika / zawory",
    "Parametr": "Luz zaworu ssącego",
    "Wartość": "0,08–0,12",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik (20°C), tłok w GMP",
    "Status weryfikacji": "Potwierdzone OEM Yamaha YBR125 Service Manual",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/yamaha_ybr125_servicemanual.pdf",
    "Uwagi / ograniczenia": "Najlepsza cicha praca przy ustawieniu na 0.10 mm."
  },
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "YBR 125 / XT 125 (silnik E399E / 154FMI)",
    "Układ": "Mechanika / zawory",
    "Parametr": "Luz zaworu wydechowego",
    "Wartość": "0,10–0,14",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik (20°C)",
    "Status weryfikacji": "Potwierdzone OEM Yamaha YBR125 Service Manual",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/yamaha_ybr125_servicemanual.pdf",
    "Uwagi / ograniczenia": "Zalecane warsztatowo: 0.12 mm."
  },
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "YBR 125 / XT 125 (silnik E399E / 154FMI)",
    "Układ": "Momenty dokręcania",
    "Parametr": "Szpilki głowicy cylindra M8",
    "Wartość": "22",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, dokręcanie na krzyż",
    "Status weryfikacji": "Potwierdzone OEM Yamaha Service Manual",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/yamaha_ybr125_servicemanual.pdf",
    "Uwagi / ograniczenia": "Szpilki M8 w stalowych nakrętkach kołpakowych."
  },
// --- ROZBUDOWA BAZY: POPULARNE 125 4T ORAZ KULTOWE KLASYKI GARAŻOWE (v5.29) ---
  {
    "Rodzina": "Junak",
    "Model / kod silnika": "121 / 123 / 126 (Silnik 156FMI-2 OHV na popychaczach)",
    "Układ": "Zawory / głowica",
    "Parametr": "Luz zaworowy — zawór ssący (na zimno)",
    "Wartość": "0,05",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, znak T na kole magnesowym, GMP suwu sprężania",
    "Status weryfikacji": "Potwierdzone dokumentacją Almot / Junak",
    "Źródło (URL)": "https://junak.com.pl/serwis/instrukcje-obslugi/",
    "Uwagi / ograniczenia": "Silnik OHV z popychaczami laseczkowymi. Nie ustawiać ciaśniej niż 0.05 mm, grozi podparciem zaworu."
  },
  {
    "Rodzina": "Junak",
    "Model / kod silnika": "121 / 123 / 126 (Silnik 156FMI-2 OHV)",
    "Układ": "Zawory / głowica",
    "Parametr": "Luz zaworowy — zawór wydechowy (na zimno)",
    "Wartość": "0,06–0,07",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, GMP suwu sprężania",
    "Status weryfikacji": "Potwierdzone dokumentacją Almot / Junak",
    "Źródło (URL)": "https://junak.com.pl/serwis/instrukcje-obslugi/",
    "Uwagi / ograniczenia": "Wydech nagrzewa się mocniej. Przy intensywnej jeździe zalecane 0.07 mm."
  },
  {
    "Rodzina": "Junak",
    "Model / kod silnika": "121 / M12 / 126 (Silnik 156FMI)",
    "Układ": "Układ smarowania",
    "Parametr": "Pojemność i lepkość oleju silnikowego",
    "Wartość": "1000",
    "Jednostka": "ml",
    "Warunki pomiaru / zastosowania": "Olej 4T 10W-40 JASO MA2 (1100 ml przy rozbieranym silniku)",
    "Status weryfikacji": "Potwierdzone instrukcją obsługi",
    "Źródło (URL)": "https://junak.com.pl/serwis/instrukcje-obslugi/",
    "Uwagi / ograniczenia": "Bagnet sprawdzany oparty na gwincie (niewkręcony), motocykl na kołach pionowo."
  },
  {
    "Rodzina": "Junak",
    "Model / kod silnika": "M12 125 / M12 Vintage (Silnik 156FMI-B OHC na łańcuszku)",
    "Układ": "Zawory / głowica",
    "Parametr": "Luz zaworowy ssący / wydechowy OHC",
    "Wartość": "0,06 / 0,08",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, łańcuszek rozrządu w GMP",
    "Status weryfikacji": "Potwierdzone dokumentacją Almot / Junak",
    "Źródło (URL)": "https://junak.com.pl/serwis/instrukcje-obslugi/",
    "Uwagi / ograniczenia": "Silnik OHC z wałkiem w głowicy. Świeca zapłonowa: Torch D8TC lub NGK D8EA."
  },
  {
    "Rodzina": "Junak",
    "Model / kod silnika": "121 / M12 / 126",
    "Układ": "Silnik / głowica",
    "Parametr": "Moment dokręcania nakrętek głowicy M8",
    "Wartość": "26–28",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, dokręcanie krzyżowe w 2 etapach (15 Nm -> 28 Nm)",
    "Status weryfikacji": "Dokumentacja serwisowa 156FMI",
    "Źródło (URL)": "https://junak.com.pl/serwis/instrukcje-obslugi/",
    "Uwagi / ograniczenia": "Zawsze podkładki miedziane lub stalowe utwardzane pod nakrętki kołpakowe."
  },
  {
    "Rodzina": "Romet",
    "Model / kod silnika": "Soft Chopper 125 / ADV 125 / K125 (Silnik 156FMI / 157FMI)",
    "Układ": "Zawory / głowica",
    "Parametr": "Luz zaworowy ssący / wydechowy",
    "Wartość": "0,05 / 0,06",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, GMP sprężania",
    "Status weryfikacji": "Instrukcja serwisowa Romet Motors",
    "Źródło (URL)": "https://romet.pl/instrukcje-obslugi",
    "Uwagi / ograniczenia": "Świeca NGK DR8EA / D8EA, przerwa między elektrodami 0.6–0.7 mm."
  },
  {
    "Rodzina": "Romet",
    "Model / kod silnika": "Soft Chopper 125 / ADV 125",
    "Układ": "Układ napędowy",
    "Parametr": "Luz łańcucha napędowego (zwis)",
    "Wartość": "15–25",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Motocykl na stopce bocznej bez obciążenia, pomiar w połowie dolnego biegu",
    "Status weryfikacji": "Instrukcja serwisowa Romet Motors",
    "Źródło (URL)": "https://romet.pl/instrukcje-obslugi",
    "Uwagi / ograniczenia": "Łańcuch 428H, 118 ogniw. Za ciasny łańcuch niszczy łożysko wałka zdawczego w karterze!"
  },
  {
    "Rodzina": "Keeway",
    "Model / kod silnika": "Superlight 125 (Silnik 157FMI 4T chłodzony powietrzem)",
    "Układ": "Zawory / głowica",
    "Parametr": "Luz zaworowy ssący / wydechowy",
    "Wartość": "0,06 / 0,08",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, znak I na rotorze w GMP",
    "Status weryfikacji": "Keeway Superlight 125 Workshop Manual",
    "Źródło (URL)": "https://www.keeway.com/manuals",
    "Uwagi / ograniczenia": "Świeca NGK D8EA / Denso X24ES-U. Moment świecy: 18 Nm."
  },
  {
    "Rodzina": "Keeway",
    "Model / kod silnika": "RKF 125 (Silnik 125cc 4V chłodzony cieczą, wtrysk EFI)",
    "Układ": "Zawory / głowica",
    "Parametr": "Luz zaworowy ssący / wydechowy (4 zawory)",
    "Wartość": "0,08 / 0,10",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik poniżej 35°C, GMP sprężania",
    "Status weryfikacji": "Keeway RKF 125 Service Manual OEM",
    "Źródło (URL)": "https://www.keeway.com/manuals",
    "Uwagi / ograniczenia": "Głowica 4-zaworowa SOHC. Świeca zapłonowa: NGK CR8E."
  },
  {
    "Rodzina": "Keeway",
    "Model / kod silnika": "RKF 125 4V LC",
    "Układ": "Układ chłodzenia",
    "Parametr": "Pojemność i specyfikacja płynu chłodzącego",
    "Wartość": "950",
    "Jednostka": "ml",
    "Warunki pomiaru / zastosowania": "Płyn chłodniczy aluminiowy na bazie glikolu etylenowego (G12/G12+)",
    "Status weryfikacji": "Keeway RKF 125 Service Manual OEM",
    "Źródło (URL)": "https://www.keeway.com/manuals",
    "Uwagi / ograniczenia": "Odpowietrznik na termostacie na górze cylindra."
  },
  {
    "Rodzina": "Zontes",
    "Model / kod silnika": "125 U / G1 / Z2 (Silnik 125cc DOHC 4V chłodzony cieczą, 14.7 KM)",
    "Układ": "Zawory / głowica",
    "Parametr": "Luz zaworowy — zawory ssące (na płytkach zaworowych)",
    "Wartość": "0,10–0,15",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, wałki DOHC w pozycji GMP znaków rozrządu",
    "Status weryfikacji": "Dokumentacja fabryczna Zontes OEM Service",
    "Źródło (URL)": "https://www.zontes.com/service/manuals",
    "Uwagi / ograniczenia": "Układ DOHC z płytkami kalibrowanymi. Nie stosować śrub regulacyjnych!"
  },
  {
    "Rodzina": "Zontes",
    "Model / kod silnika": "125 U / G1 / Z2",
    "Układ": "Zawory / głowica",
    "Parametr": "Luz zaworowy — zawory wydechowe (na płytkach zaworowych)",
    "Wartość": "0,15–0,20",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, pomiar szczelinomierzem listkowym pod krzywką wałka",
    "Status weryfikacji": "Dokumentacja fabryczna Zontes OEM Service",
    "Źródło (URL)": "https://www.zontes.com/service/manuals",
    "Uwagi / ograniczenia": "Stopień sprężania silnika to 12.5:1 — precyzyjny luz kluczowy dla mocy 14.7 KM."
  },
  {
    "Rodzina": "Zontes",
    "Model / kod silnika": "125 U / G1 / Z2",
    "Układ": "Układ smarowania",
    "Parametr": "Pojemność i specyfikacja oleju silnikowego",
    "Wartość": "1050",
    "Jednostka": "ml",
    "Warunki pomiaru / zastosowania": "Syntetyk 10W-50 lub 10W-40 API SN / JASO MA2 (1150 ml z filtrem oleju)",
    "Status weryfikacji": "Dokumentacja fabryczna Zontes OEM Service",
    "Źródło (URL)": "https://www.zontes.com/service/manuals",
    "Uwagi / ograniczenia": "Filtr oleju papierowy wymieniany przy każdej wymianie oleju (co 4000 km)."
  },
  {
    "Rodzina": "Zontes",
    "Model / kod silnika": "125 U / G1 / Z2",
    "Układ": "Układ zapłonowy / świeca",
    "Parametr": "Typ i przerwa elektrod świecy zapłonowej",
    "Wartość": "0,8–0,9",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Świeca NGK CPR8EA-9 lub irydowa CPR8EAIX-9",
    "Status weryfikacji": "Dokumentacja fabryczna Zontes OEM Service",
    "Źródło (URL)": "https://www.zontes.com/service/manuals",
    "Uwagi / ograniczenia": "Moment dokręcania świecy: 12–15 Nm."
  },
  {
    "Rodzina": "Honda",
    "Model / kod silnika": "CBF 125 (JC40) / CB125F (JC84) — silnik OHC 2V PGM-FI",
    "Układ": "Zawory / głowica",
    "Parametr": "Luz zaworowy ssący / wydechowy (na zimno)",
    "Wartość": "0,08 / 0,12",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik poniżej 35°C, znak T na alternatorze",
    "Status weryfikacji": "Honda CBF125 Service Manual OEM",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/honda_cbf125_servicemanual.pdf",
    "Uwagi / ograniczenia": "Dźwigienki zaworowe na rolkach. Świeca: NGK CPR7EA-9 (odstęp 0.8–0.9 mm)."
  },
  {
    "Rodzina": "Honda",
    "Model / kod silnika": "CBF 125 / CB125F",
    "Układ": "Silnik / głowica",
    "Parametr": "Moment dokręcania nakrętek głowicy M8",
    "Wartość": "27",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, dokręcanie krzyżowe z podkładkami miedzianymi",
    "Status weryfikacji": "Honda CBF125 Service Manual OEM",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/honda_cbf125_servicemanual.pdf",
    "Uwagi / ograniczenia": "Śruby boczne łańcuszka rozrządu M6: 12 Nm."
  },
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "MT-125 / YZF-R125 (Silnik Minarelli 125 LC 4V ze zmiennymi fazami VVA)",
    "Układ": "Zawory / głowica",
    "Parametr": "Luz zaworowy — zawory ssące (na zimno)",
    "Wartość": "0,10–0,14",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, pomiar szczelinomierzem",
    "Status weryfikacji": "Yamaha YZF-R125 / MT-125 Service Manual OEM",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/yamaha_yzfr125_servicemanual.pdf",
    "Uwagi / ograniczenia": "Układ ze zmiennymi fazami VVA (aktywacja zaworów wysokich obrotów powyżej 7400 rpm)."
  },
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "MT-125 / YZF-R125",
    "Układ": "Zawory / głowica",
    "Parametr": "Luz zaworowy — zawory wydechowe (na zimno)",
    "Wartość": "0,20–0,24",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, znak I w okienku alternatora w GMP",
    "Status weryfikacji": "Yamaha YZF-R125 / MT-125 Service Manual OEM",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/yamaha_yzfr125_servicemanual.pdf",
    "Uwagi / ograniczenia": "Znacznie większy luz wydechu chroni zawory przed wypaleniem przy 10 000 rpm."
  },
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "MT-125 / YZF-R125",
    "Układ": "Silnik / głowica",
    "Parametr": "Moment dokręcania śrub głowicy cylindra M8",
    "Wartość": "22",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Gwinty naoliwione olejem silnikowym, etapowo na krzyż (13 Nm -> 22 Nm)",
    "Status weryfikacji": "Yamaha Service Manual OEM",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/yamaha_yzfr125_servicemanual.pdf",
    "Uwagi / ograniczenia": "Śruby boczne M6 głowicy dokręcane momentem 10 Nm."
  },
  {
    "Rodzina": "Suzuki",
    "Model / kod silnika": "Burgman 125 (UH125) — silnik 4V chłodzony cieczą, wtrysk",
    "Układ": "Zawory / głowica",
    "Parametr": "Luz zaworowy ssący / wydechowy (na zimno)",
    "Wartość": "0,08 / 0,15",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, znak kreski na rotorze w GMP",
    "Status weryfikacji": "Suzuki Burgman UH125 Service Manual OEM",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/suzuki_burgman125_servicemanual.pdf",
    "Uwagi / ograniczenia": "Świeca NGK CR8E, moment świecy 11 Nm."
  },
  {
    "Rodzina": "Suzuki",
    "Model / kod silnika": "Burgman 125 (UH125)",
    "Układ": "Układ napędowy CVT",
    "Parametr": "Wymiary i masa rolek wariatora oraz pasek",
    "Wartość": "20x15 — 13,0g (pasek: 22,0x835 mm)",
    "Jednostka": "g / mm",
    "Warunki pomiaru / zastosowania": "Seryjny wariator OEM Suzuki",
    "Status weryfikacji": "Suzuki Burgman UH125 Service Manual OEM",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/suzuki_burgman125_servicemanual.pdf",
    "Uwagi / ograniczenia": "Moment nakrętki wariatora M12: 85 Nm, moment dzwonu sprzęgła: 75 Nm."
  },
  {
    "Rodzina": "SYM",
    "Model / kod silnika": "Symphony 125 / Jet 14 125 (Silnik XS1P52QMI-3 / 4)",
    "Układ": "Zawory / głowica",
    "Parametr": "Luz zaworowy ssący / wydechowy",
    "Wartość": "0,10 / 0,10",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, znak T na wentylatorze",
    "Status weryfikacji": "SYM Motors Workshop Manual",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/sym_symphony125_servicemanual.pdf",
    "Uwagi / ograniczenia": "Rolki wariatora: 18x14 10.5g. Pasek napędowy: 743x20x30."
  },
  {
    "Rodzina": "Benelli",
    "Model / kod silnika": "BN 125 / TNT 125 (Silnik 4V chłodzony powietrzem z chłodnicą oleju, Twin Spark)",
    "Układ": "Zawory / głowica",
    "Parametr": "Luz zaworowy ssący / wydechowy",
    "Wartość": "0,06 / 0,08",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik poniżej 30°C",
    "Status weryfikacji": "Benelli BN125 Service Manual",
    "Źródło (URL)": "https://ital-moto.ru/manuals/benelli/bn125.pdf",
    "Uwagi / ograniczenia": "Dwie świece zapłonowe (Twin Spark): NGK CR8E. Olej 10W-50 1200 ml."
  },
  {
    "Rodzina": "Simson",
    "Model / kod silnika": "S51 / SR50 / Schwalbe KR51/2 (Silnik M541 4-bieg / M531 3-bieg 50cc 2T)",
    "Układ": "Układ zapłonowy",
    "Parametr": "Punkt wyprzedzenia zapłonu (zapłon platynkowy / elektroniczny)",
    "Wartość": "1,8",
    "Jednostka": "mm przed GMP",
    "Warunki pomiaru / zastosowania": "Czujnik zegarowy wkręcony w otwór świecy M14 (dla 70cc M741: 1.4 mm przed GMP)",
    "Status weryfikacji": "Fabryczna instrukcja napraw IFA Simson Suhl",
    "Źródło (URL)": "https://www.ostmotorrad.de/simson/s50/s51_rep/index.html",
    "Uwagi / ograniczenia": "Rozwarcie styków przerywacza (platynki): 0.40 mm w najwyższym punkcie krzywki koła magnesowego."
  },
  {
    "Rodzina": "Simson",
    "Model / kod silnika": "S51 / SR50 (Silnik M541)",
    "Układ": "Skrzynia biegów / sprzęgło",
    "Parametr": "Pojemność i specyfikacja oleju przekładniowego",
    "Wartość": "400",
    "Jednostka": "ml",
    "Warunki pomiaru / zastosowania": "Olej przekładniowy SAE 80W GL-3 lub GL-4 (np. Addinol GL 80W)",
    "Status weryfikacji": "Fabryczna instrukcja napraw IFA Simson Suhl",
    "Źródło (URL)": "https://www.ostmotorrad.de/simson/s50/s51_rep/index.html",
    "Uwagi / ograniczenia": "NIE STOSOWAĆ OLEJÓW GL-5! Związki siarki niszczą mosiężne tulejki i powodują ślizganie tarcz sprzęgła."
  },
  {
    "Rodzina": "Simson",
    "Model / kod silnika": "S51 / SR50",
    "Układ": "Układ zasilania / gaźnik",
    "Parametr": "Gaźnik BVF 16N1-11 — rozmiar dyszy głównej i poziom paliwa",
    "Wartość": "72 (poziom: 28,0 mm ze szczelnym pływakiem)",
    "Jednostka": "rozmiar / mm",
    "Warunki pomiaru / zastosowania": "Suwmiarka oparta na rancie korpusu gaźnika przy zamkniętym zaworku iglicowym",
    "Status weryfikacji": "Specyfikacja gaźników BVF Berliner Vergaser Fabrik",
    "Źródło (URL)": "https://www.mopedfreunde-oldenburg.de/html/vergaser_16n1_16n3.html",
    "Uwagi / ograniczenia": "Świeca zapłonowa: Isolator Spezial ZM14-260 (odstęp elektrod 0.4 mm)."
  },
  {
    "Rodzina": "Romet",
    "Model / kod silnika": "Ogar 205 / Motorynka Pony 50 (Silnik Dezamet 023 2-biegowy 2T)",
    "Układ": "Układ zapłonowy",
    "Parametr": "Wyprzedzenie zapłonu i rozwarcie przerywacza",
    "Wartość": "3,0 mm przed GMP (platynki: 0,35–0,40 mm)",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Iskrownik koła magnesowego Dezamet, pomiar głębokościomierzem",
    "Status weryfikacji": "Zakłady Metalowe Dezamet Nowa Dęba — Instrukcja napraw",
    "Źródło (URL)": "https://motocykle.svasti.org/index.html?strona=https://motocykle.svasti.org/instrukcje/romet.htm",
    "Uwagi / ograniczenia": "Świeca: Iskra F75 / F80 lub NGK B6HS (odstęp 0.5 mm). Mieszanka docieranie 1:25, normalna 1:30 (olej Mixol S / 2T)."
  },
  {
    "Rodzina": "Romet",
    "Model / kod silnika": "Ogar 205 / Motorynka (Dezamet 023)",
    "Układ": "Skrzynia biegów / sprzęgło",
    "Parametr": "Pojemność i olej skrzyni biegów",
    "Wartość": "500",
    "Jednostka": "ml",
    "Warunki pomiaru / zastosowania": "Olej silnikowy Lux 10 lub Hipol 15F / 80W-90",
    "Status weryfikacji": "Zakłady Metalowe Dezamet Nowa Dęba",
    "Źródło (URL)": "https://motocykle.svasti.org/index.html?strona=https://motocykle.svasti.org/instrukcje/romet.htm",
    "Uwagi / ograniczenia": "Korek kontrolny poziomu oleju z prawej strony karteru na śrubę M6."
  },
  {
    "Rodzina": "Jawa",
    "Model / kod silnika": "50 Mustang / Typ 20 'Kaczka' (Silnik Jawa 223 3-biegowy 2T)",
    "Układ": "Układ zapłonowy",
    "Parametr": "Wyprzedzenie zapłonu",
    "Wartość": "1,6–1,9",
    "Jednostka": "mm przed GMP",
    "Warunki pomiaru / zastosowania": "Rozwarcie styków przerywacza: 0.40 mm",
    "Status weryfikacji": "Považské Strojárne — Fabryczna instrukcja napraw Jawa 50",
    "Źródło (URL)": "https://www.jawa-50.cz/clanek/technicka-data-jawa-50-typ-23-mustang.html",
    "Uwagi / ograniczenia": "Świeca zapłonowa: PAL 14-8R / Brisk N15C lub NGK B7HS (odstęp 0.45 mm)."
  },
  {
    "Rodzina": "Jawa",
    "Model / kod silnika": "50 Mustang / Typ 20 (Silnik Jawa 223)",
    "Układ": "Układ zasilania / gaźnik",
    "Parametr": "Gaźnik Jikov 2917 PSB — dysza główna i iglica",
    "Wartość": "68 (iglica na 2. rowku od góry)",
    "Jednostka": "rozmiar",
    "Warunki pomiaru / zastosowania": "Seryjny filtr powietrza w ramie z wkładem siatkowym",
    "Status weryfikacji": "Specyfikacja techniczna Jikov",
    "Źródło (URL)": "https://www.jawa-50.cz/clanek/technicka-data-jawa-50-typ-23-mustang.html",
    "Uwagi / ograniczenia": "Dysza biegu jałowego: 38. Olej w skrzyni biegów: 500 ml SAE 80W."
  },
  {
    "Rodzina": "WSK",
    "Model / kod silnika": "125 M06B3 / Gil / Kos (Silnik S01-Z3 / 051 125cc 2T)",
    "Układ": "Układ zapłonowy",
    "Parametr": "Wyprzedzenie zapłonu i przerywacz",
    "Wartość": "3,0 mm przed GMP (platynki: 0,35–0,40 mm)",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Iskrownik na prądnicy WSK, czujnik zegarowy",
    "Status weryfikacji": "WSK Świdnik — Fabryczna instrukcja obsługi i napraw",
    "Źródło (URL)": "https://motocykle.svasti.org/index.html?strona=https://motocykle.svasti.org/instrukcje/wsk.htm",
    "Uwagi / ograniczenia": "Świeca Iskra F80 / F95 lub NGK B7HS. Mieszanka paliwowo-olejowa: 1:30."
  },
  {
    "Rodzina": "WSK",
    "Model / kod silnika": "125 M06B3",
    "Układ": "Skrzynia biegów / sprzęgło",
    "Parametr": "Pojemność i olej skrzyni biegów",
    "Wartość": "500",
    "Jednostka": "ml",
    "Warunki pomiaru / zastosowania": "Olej Lux 10 lub silnikowy 4T 10W-40 / SAE 80W",
    "Status weryfikacji": "WSK Świdnik — Fabryczna instrukcja",
    "Źródło (URL)": "https://motocykle.svasti.org/index.html?strona=https://motocykle.svasti.org/instrukcje/wsk.htm",
    "Uwagi / ograniczenia": "Sprzęgło 3-tarczowe korkowe w kąpieli olejowej. Nie lać olejów samochodowych z modyfikatorami tarcia (Energy Conserving)!"
  }
,
  {
    "Rodzina": "Honda",
    "Model / kod silnika": "CBR 600RR / PC37-PC40 (2003–2016)",
    "Układ": "Układ hamulcowy / ABS",
    "Parametr": "Grubość przedniej tarczy hamulcowej",
    "Wartość": "min. 4.0 (nominalna 4.5)",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Pomiar mikrometrem w najcieńszym miejscu powierzchni roboczej; dopuszczalne bicie osiowe max 0.15 mm",
    "Status weryfikacji": "Dokumentacja modelowa OEM — Honda Service Manual",
    "Źródło (URL)": "https://www.honda.co.jp/ownersmanual/HondaMotor/",
    "Uwagi / ograniczenia": "Wymiana parami przy osiągnięciu limitu zużycia. Nie szlifować tarcz motocyklowych pływających!"
  },
  {
    "Rodzina": "Honda",
    "Model / kod silnika": "CBR 600RR ABS / CBF 600 (PC43)",
    "Układ": "Układ hamulcowy / ABS",
    "Parametr": "Szczelina powietrzna czujnika prędkości ABS (Air Gap)",
    "Wartość": "0.4–1.2",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Pomiar szczelinomierzem niemagnetycznym między czołem czujnika a wieńcem impulsowym",
    "Status weryfikacji": "Dokumentacja modelowa OEM — Honda Combined ABS Manual",
    "Źródło (URL)": "https://www.honda.co.jp/ownersmanual/HondaMotor/",
    "Uwagi / ograniczenia": "Sprawdzać w 4 punktach na obwodzie wieńca; bicie wieńca max 0.10 mm."
  },
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "YZF-R6 / 5SL-2C0-13S (2003–2016)",
    "Układ": "Zawieszenie / widelce",
    "Parametr": "Poziom oleju w ladze (wysokość komory powietrznej - air gap)",
    "Wartość": "102",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Rura ściśnięta na maksa, bez sprężyny, mierzona od górnej krawędzi rury nośnej",
    "Status weryfikacji": "Dokumentacja modelowa OEM — Yamaha Factory Service Manual",
    "Źródło (URL)": "https://www.yamaha-motor.eu/pl/pl/service-maintenance/owner-manuals/",
    "Uwagi / ograniczenia": "Zalecany olej: Yamaha Suspension Oil 01 lub zamiennik SAE 0W-5 / 2.5W. Pojemność ok. 475 ml na lagę."
  },
  {
    "Rodzina": "Suzuki",
    "Model / kod silnika": "GSX-R 600 / 750 (K6-L5)",
    "Układ": "Zawieszenie / widelce",
    "Parametr": "Momenty dokręcania półek zawieszenia przedniego",
    "Wartość": "Dolna półka: 23, Górna półka: 23",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Klucz dynamometryczny skalibrowany, gwinty czyste i odtłuszczone",
    "Status weryfikacji": "Dokumentacja modelowa OEM — Suzuki Service Manual",
    "Źródło (URL)": "https://www.suzuki-moto.pl/",
    "Uwagi / ograniczenia": "Przekroczenie momentu na dolnej półce deformuje rurę nośną i zaciera panewki widelca Showa BPF!"
  },
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "FZ6 / FZ6 Fazer (2004–2009)",
    "Układ": "Układ wydechowy / emisja spalin",
    "Parametr": "Rezystancja podgrzewacza sondy lambda (O2 Sensor)",
    "Wartość": "12–14",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "Temperatura 20°C, pomiar między pinami grzałki (zazwyczaj dwa białe przewody)",
    "Status weryfikacji": "Dokumentacja modelowa OEM — Yamaha FZ6 Service Manual",
    "Źródło (URL)": "https://www.yamaha-motor.eu/pl/pl/service-maintenance/owner-manuals/",
    "Uwagi / ograniczenia": "Wynik powyżej 20 Ω lub nieskończoność (OL) oznacza przepaloną grzałkę (błąd P0135 / kod błędu 33)."
  },
  {
    "Rodzina": "Uniwersalne motocyklowe",
    "Model / kod silnika": "Magistrala CAN-BUS (ISO 11898)",
    "Układ": "Diagnostyka CAN-BUS / elektryka",
    "Parametr": "Rezystancja terminująca linii CAN_H do CAN_L",
    "Wartość": "60 ± 2",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "Wyłączony zapłon, odłączona klema ujemna akumulatora, pomiar na pinach gniazda OBD/DLC",
    "Status weryfikacji": "Standard przemysłowy ISO 11898 / Bosch CAN Specification",
    "Źródło (URL)": "https://www.bosch-mobility.com/",
    "Uwagi / ograniczenia": "Wynik 120 Ω oznacza przerwę w linii do jednego z modułów końcowych; wynik 0 Ω oznacza zwarcie przewodów."
  },
  {
    "Rodzina": "Kawasaki",
    "Model / kod silnika": "ZX-6R / Ninja 636 (2003–2020)",
    "Układ": "Układ napędowy / łańcuch",
    "Parametr": "Luz pionowy łańcucha napędowego (naciąg)",
    "Wartość": "25–35",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Motocykl na stopce bocznej bez obciążenia, pomiar w połowie długości dolnego biegu łańcucha",
    "Status weryfikacji": "Dokumentacja modelowa OEM — Kawasaki Ninja ZX-6R Service Manual",
    "Źródło (URL)": "https://www.kawasaki.pl/pl/accessories",
    "Uwagi / ograniczenia": "Limit wyciągnięcia 20 ogniw: max 319.4 mm. Wymieniać wyłącznie w komplecie z obiema zębatkami."
  },
  {
    "Rodzina": "BMW",
    "Model / kod silnika": "R 1200 GS / K25-K50 (Boxer)",
    "Układ": "Układ napędowy / wał kardana",
    "Parametr": "Pojemność i specyfikacja oleju przekładni głównej (dyferencjału)",
    "Wartość": "180",
    "Jednostka": "ml",
    "Warunki pomiaru / zastosowania": "Olej przekładniowy syntetyczny SAE 75W-90 GL-5",
    "Status weryfikacji": "Dokumentacja modelowa OEM — BMW Motorrad RepROM",
    "Źródło (URL)": "https://www.bmw-motorrad.pl/",
    "Uwagi / ograniczenia": "Nie przekraczać 180 ml (wcześniejsze manuale podawały 220 ml, co powodowało wypychanie uszczelniacza koronowego!)."
  },
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "Grizzly 700 / EPS (ATV Quad)",
    "Układ": "Quady / napęd CVT",
    "Parametr": "Szerokość paska napędowego CVT Ultramatic",
    "Wartość": "min. 29.9 (nominalna 33.2)",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Pomiar suwmiarką na zewnątrz profilu w najwęższym miejscu zużycia",
    "Status weryfikacji": "Dokumentacja modelowa OEM — Yamaha YFM700 Service Manual",
    "Źródło (URL)": "https://www.yamaha-motor.eu/pl/pl/service-maintenance/owner-manuals/",
    "Uwagi / ograniczenia": "Pasek zwężony poniżej 29.9 mm traci tarcie w kole pasowym i powoduje spadek prędkości maksymalnej."
  },
  {
    "Rodzina": "KTM",
    "Model / kod silnika": "EXC 250 / 300 (2-suw 2T)",
    "Układ": "Silniki 2T / głowica",
    "Parametr": "Wymiar szczeliny squish (Squish Clearance)",
    "Wartość": "1.15–1.25",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zgniot cyny miękkiej fi 1.5–2.0 mm równolegle do sworznia tłoka przy dokręconej głowicy",
    "Status weryfikacji": "Dokumentacja modelowa OEM — KTM 250/300 EXC Repair Manual",
    "Źródło (URL)": "https://www.ktm.com/pl-pl/service/manuals.html",
    "Uwagi / ograniczenia": "Regulacja za pomocą grubości uszczelki pod cylinder (dostępne grubości 0.2, 0.4, 0.5, 0.7 mm)."
  },
  {
    "Rodzina": "Kawasaki",
    "Model / kod silnika": "ER-6n / Ninja 650 (Rzędowy 2-cylindrowy 4T)",
    "Układ": "Silniki 4T / rozrząd",
    "Parametr": "Luzy zaworowe (zimny silnik poniżej 35°C)",
    "Wartość": "Ssący: 0.15–0.24, Wydechowy: 0.22–0.31",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, krzywka skierowana do góry, płytki zaworowe średnicy 9.48 mm",
    "Status weryfikacji": "Dokumentacja modelowa OEM — Kawasaki ER-6 Service Manual",
    "Źródło (URL)": "https://www.kawasaki.pl/pl/accessories",
    "Uwagi / ograniczenia": "Interwał kontroli co 42 000 km. Zmniejszający się luz grozi podparciem i wypaleniem zaworu wydechowego."
  },
  {
    "Rodzina": "Polaris",
    "Model / kod silnika": "Sportsman 570 EFI (ProStar 570 4T DOHC)",
    "Układ": "Silniki 4T / rozrząd",
    "Parametr": "Luz zaworowy (zimny silnik poniżej 20°C)",
    "Wartość": "Ssący: 0.15–0.19, Wydechowy: 0.25–0.29",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Silnik zimny (20°C), GMP suwu sprężania",
    "Status weryfikacji": "Dokumentacja modelowa OEM — Polaris Sportsman Service Manual",
    "Źródło (URL)": "https://www.polaris.com/en-us/owners-manuals/",
    "Uwagi / ograniczenia": "Regulacja szklankami/płytkami pod szklanką. Zbyt ciasny luz wydechowy prowadzi do spadku kompresji po rozgrzaniu."
  },
  {
    "Rodzina": "Polaris",
    "Model / kod silnika": "Sportsman 570 / Scrambler 850/1000",
    "Układ": "Quady / napęd CVT",
    "Parametr": "Szerokość paska napędowego CVT (PVT)",
    "Wartość": "Nominał: 30.0 mm; Limit zużycia: 28.5",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Pomiar suwmiarką na grzbiecie paska w 3 różnych punktach",
    "Status weryfikacji": "Dokumentacja modelowa OEM — Polaris PVT System Manual",
    "Źródło (URL)": "https://www.polaris.com/en-us/owners-manuals/",
    "Uwagi / ograniczenia": "Wymiana paska wymaga rozsuwacza talerzy sprzęgła napędzanego (driven clutch). Wytarty pasek powoduje szarpanie i spadek prędkości."
  },
  {
    "Rodzina": "Polaris",
    "Model / kod silnika": "Sportsman 570 EFI",
    "Układ": "Układ zasilania / wtrysk EFI",
    "Parametr": "Ciśnienie paliwa w listwie wtryskowej",
    "Wartość": "4.0 ± 0.15 (58 ± 2 psi)",
    "Jednostka": "bar",
    "Warunki pomiaru / zastosowania": "Manometr wpięty w szybkozłączkę listwy wtryskowej przy pracującej pompie paliwa",
    "Status weryfikacji": "Dokumentacja modelowa OEM — Polaris EFI Manual",
    "Źródło (URL)": "https://www.polaris.com/en-us/owners-manuals/",
    "Uwagi / ograniczenia": "Spadek ciśnienia poniżej 3.5 bar powoduje gaśnięcie pod obciążeniem i błędy ubogiej mieszanki."
  },
  {
    "Rodzina": "Can-Am",
    "Model / kod silnika": "Outlander 650 / 850 / 1000 (Rotax V-Twin 80°)",
    "Układ": "Silniki 4T / rozrząd",
    "Parametr": "Luzy zaworowe (zimny silnik 20°C)",
    "Wartość": "Ssący: 0.10–0.15, Wydechowy: 0.15–0.20",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, regulacja śrubowo-nakrętkowa na dźwigienkach zaworowych",
    "Status weryfikacji": "Dokumentacja modelowa OEM — BRP Can-Am Outlander Shop Manual",
    "Źródło (URL)": "https://can-am.brp.com/off-road/us/en/owner-zone/operators-guides.html",
    "Uwagi / ograniczenia": "Moment dokręcenia przeciwnakrętki regulacyjnej: 11 Nm. Sprawdzać co 200 roboczogodzin lub 3000 km."
  },
  {
    "Rodzina": "Can-Am",
    "Model / kod silnika": "Outlander / Renegade (Wszystkie Rotax V2)",
    "Układ": "Quady / napęd CVT",
    "Parametr": "Moment dokręcenia śruby wariatora głównego (Primary Clutch)",
    "Wartość": "115 ± 5 (lub 100 Nm + dokręcenie kątowe wg rocznika)",
    "Jednostka": "Nm",
    "Warunki pomiaru / zastosowania": "Gwint i stożek wału idealnie odtłuszczone, blokada wariatora przyrządem BRP",
    "Status weryfikacji": "Dokumentacja modelowa OEM — Can-Am Drivetrain Manual",
    "Źródło (URL)": "https://can-am.brp.com/off-road/us/en/owner-zone/operators-guides.html",
    "Uwagi / ograniczenia": "Zbyt niski moment grozi ścięciem stożka wału korbowego; zawsze stosować nową podkładkę sprężystą Belleville."
  },
  {
    "Rodzina": "CF Moto",
    "Model / kod silnika": "CForce 450 / 520 (Silnik 191R 400 cm³ 4T SOHC)",
    "Układ": "Silniki 4T / rozrząd",
    "Parametr": "Luz zaworowy (zimny silnik)",
    "Wartość": "Ssący: 0.10–0.14, Wydechowy: 0.15–0.19",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, znak T na kole magnesowym, dźwigienki zaworowe z nakrętkami",
    "Status weryfikacji": "Dokumentacja fabryczna CF Moto Service Manual OEM",
    "Źródło (URL)": "https://cfmoto.com/service/",
    "Uwagi / ograniczenia": "Moment kontry śruby zaworowej: 12 Nm. Wypalony zawór wydechowy to najczęstszy skutek jazdy na zbyt ciasnym luzie."
  },
  {
    "Rodzina": "CF Moto",
    "Model / kod silnika": "CForce 450 / 520 / 625 / 850 (Przekładnia CVTech IBC)",
    "Układ": "Quady / napęd CVT",
    "Parametr": "Szerokość paska napędowego CVT",
    "Wartość": "Nominał: 34.0 mm; Limit zużycia: 32.5",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Pasek CVTech Powerbloc / Ultimax, pomiar suwmiarką na zewnętrznym obwodzie",
    "Status weryfikacji": "Dokumentacja fabryczna CF Moto / CVTech OEM",
    "Źródło (URL)": "https://cfmoto.com/service/",
    "Uwagi / ograniczenia": "Poniżej 32.5 mm pasek nie wchodzi na najwyższe przełożenie i grozi zerwaniem pod obciążeniem błotnym."
  },
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "Grizzly 700 FI EPS / Kodiak 700 (Silnik 3B4 686 cm³)",
    "Układ": "Silniki 4T / rozrząd",
    "Parametr": "Luz zaworowy (zimny silnik poniżej 35°C)",
    "Wartość": "Ssący: 0.09–0.13, Wydechowy: 0.16–0.20",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, GMP suwu sprężania (znak I na kole)",
    "Status weryfikacji": "Dokumentacja modelowa OEM — Yamaha YFM700 Service Manual",
    "Źródło (URL)": "https://www.yamaha-motor.eu/pl/pl/service-support/owners-manuals/",
    "Uwagi / ograniczenia": "Regulacja śrubą ze szczelinomierzem. Moment kontry: 14 Nm."
  },
  {
    "Rodzina": "Yamaha",
    "Model / kod silnika": "Grizzly 700 / Kodiak 700 (Napęd Ultramatic)",
    "Układ": "Quady / napęd CVT",
    "Parametr": "Szerokość paska napędowego V-Belt",
    "Wartość": "Nominał: 33.2 mm; Limit zużycia: 29.9",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Pomiar suwmiarką w najszerszym punkcie grzbietu",
    "Status weryfikacji": "Dokumentacja modelowa OEM — Yamaha Ultramatic Transmission Service",
    "Źródło (URL)": "https://www.yamaha-motor.eu/pl/pl/service-support/owners-manuals/",
    "Uwagi / ograniczenia": "Układ Ultramatic posiada sprzęgło odśrodkowe w kąpieli olejowej; talerze wariatora nie ruszają paska na postoju."
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Vespa GTS 300 / Beverly 300 (Silnik Quasar / HPE 278 cm³)",
    "Układ": "Silniki 4T / rozrząd",
    "Parametr": "Luzy zaworowe (zimny silnik 20°C)",
    "Wartość": "Ssący: 0.10, Wydechowy: 0.15",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Silnik zimny, płytki regulacyjne zaworowe pod szklankami",
    "Status weryfikacji": "Dokumentacja warsztatowa Piaggio / Vespa OEM Service Manual",
    "Źródło (URL)": "https://manuals.piaggio.com/",
    "Uwagi / ograniczenia": "Tolerancja montażowa ±0.02 mm. Kontrola co 20 000 km lub w przypadku trudnego rozruchu."
  },
  {
    "Rodzina": "Piaggio",
    "Model / kod silnika": "Vespa GTS 300 / Beverly 300 (Silnik Quasar / HPE)",
    "Układ": "CVT / serwis / mechanika",
    "Parametr": "Szerokość paska napędowego CVT",
    "Wartość": "Nominał: 21.4 mm; Limit zużycia: 20.0",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Pasek ząbkowany kevlarowy OEM 842188 / 1B008273",
    "Status weryfikacji": "Dokumentacja warsztatowa Piaggio OEM",
    "Źródło (URL)": "https://manuals.piaggio.com/",
    "Uwagi / ograniczenia": "Interwał wymiany paska: co 10 000–15 000 km. Pasek poniżej 20.0 mm uderza o karter przy ruszaniu."
  },
  {
    "Rodzina": "Minarelli",
    "Model / kod silnika": "AM6 (Yamaha DT50 / Rieju MRT 50 / Aprilia RS50 2T)",
    "Układ": "Silniki 2T / głowica",
    "Parametr": "Wysokość szczeliny Squish (odległość tłok–głowica w GMP)",
    "Wartość": "0.85–0.95 (dla cylindra 50 cm³); limit bezpieczeństwa 0.75",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Drut cynowy 1.0 mm wzdłuż sworznia tłoka, dokręcenie głowicy momentem 10–12 Nm",
    "Status weryfikacji": "Instrukcja warsztatowa Minarelli AM6 OEM Service Manual",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/minarelli_am6_servicemanual.pdf",
    "Uwagi / ograniczenia": "Squish poniżej 0.70 mm powoduje niekontrolowane spalanie stukowe (detonację) i wypalenie dziury w denku tłoka."
  },
  {
    "Rodzina": "Minarelli",
    "Model / kod silnika": "AM6 (2T 50 cm³ chłodzony cieczą)",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Wyprzedzenie zapłonu przed GMP",
    "Wartość": "1.2 ± 0.1 mm przed GMP (ok. 14°–15°)",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Czujnik zegarowy wkręcony w gniazdo świecy, zapłon Ducati Energia",
    "Status weryfikacji": "Instrukcja warsztatowa Minarelli AM6 OEM",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/minarelli_am6_servicemanual.pdf",
    "Uwagi / ograniczenia": "Zbyt wczesny zapłon (>1.5 mm) niszczy łożyska wału i przegrzewa denko tłoka."
  },
  {
    "Rodzina": "Derbi",
    "Model / kod silnika": "D50B0 / D50B1 (Senda 50 / Aprilia SX50 / RX50 2T)",
    "Układ": "Silniki 2T / głowica",
    "Parametr": "Luz na zamkach pierścieni tłokowych (End Gap)",
    "Wartość": "0.15–0.25; Limit zużycia: 0.40",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Pierścień wciśnięty tłokiem na głębokość 10 mm od góry cylindra, pomiar szczelinomierzem",
    "Status weryfikacji": "Instrukcja warsztatowa Derbi OEM / Piaggio Group",
    "Źródło (URL)": "https://www.derbi.com/service/",
    "Uwagi / ograniczenia": "Luz poniżej 0.15 mm grozi zatarciem pierścienia po rozgrzaniu; powyżej 0.40 mm ucieka kompresja."
  },
  {
    "Rodzina": "GY6",
    "Model / kod silnika": "139QMB / 139QMA (Skutery 50 cm³ 4T)",
    "Układ": "Silniki 4T / rozrząd",
    "Parametr": "Luzy zaworowe (zimny silnik 20°C)",
    "Wartość": "Ssący: 0.05, Wydechowy: 0.07",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, znak T na magnecie, 2 małe otwory zębatki wałka w linii z krawędzią głowicy",
    "Status weryfikacji": "Instrukcja warsztatowa 139QMB OEM Service Manual",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/gy6_servicemanual.pdf",
    "Uwagi / ograniczenia": "Zaciskanie się zaworu wydechowego do 0.00 mm jest typowe co 2000–3000 km i uniemożliwia rozruch ciepłego silnika."
  },
  {
    "Rodzina": "GY6",
    "Model / kod silnika": "139QMB / 139QMA 50cc 4T",
    "Układ": "Elektryka / zapłon",
    "Parametr": "Rezystancja cewki zasilającej CDI w stojanie (Black/Red do masy)",
    "Wartość": "450–650",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "Wiązka odłączona, pomiar omomierzem w temperaturze 20°C",
    "Status weryfikacji": "Instrukcja warsztatowa GY6 50cc OEM",
    "Źródło (URL)": "https://scootergrisen.org/scooterhjemmeside/download/gy6_servicemanual.pdf",
    "Uwagi / ograniczenia": "Dotyczy układów AC-CDI; w przypadku przerwy (nieskończoność) iskra całkowicie zanika."
  },
  {
    "Rodzina": "Suzuki",
    "Model / kod silnika": "SV650 / DL650 V-Strom (Silnik V2 90° DOHC 645 cm³)",
    "Układ": "Silniki 4T / rozrząd",
    "Parametr": "Luzy zaworowe (zimny silnik poniżej 30°C)",
    "Wartość": "Ssący: 0.10–0.20, Wydechowy: 0.20–0.30",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Zimny silnik, płytki zaworowe pod szklankami średnicy 7.48 mm",
    "Status weryfikacji": "Dokumentacja modelowa OEM — Suzuki SV650 Service Manual",
    "Źródło (URL)": "https://www.suzuki-moto.pl/",
    "Uwagi / ograniczenia": "Przedni cylinder ustawiany na znak |F, tylny obrócony o 270° do znaku |R. Interwał kontroli co 24 000 km."
  },
  {
    "Rodzina": "Suzuki",
    "Model / kod silnika": "SV650 / DL650 V-Strom (V2 EFI)",
    "Układ": "Układ zasilania / wtrysk EFI",
    "Parametr": "Ciśnienie paliwa na listwie wtryskowej",
    "Wartość": "3.0 ± 0.1 (43 psi)",
    "Jednostka": "bar",
    "Warunki pomiaru / zastosowania": "Trójnik manometru wpięty między pompę paliwa a listwę, pracujący silnik",
    "Status weryfikacji": "Dokumentacja modelowa OEM — Suzuki Service Manual",
    "Źródło (URL)": "https://www.suzuki-moto.pl/",
    "Uwagi / ograniczenia": "Zabrudzone sitko wysokociśnieniowe w obudowie pompy powoduje spadek ciśnienia do 2.0 bar i dławienie powyżej 6000 obr/min."
  },
  {
    "Rodzina": "BMW",
    "Model / kod silnika": "R1200GS / R1200RT (Boxer B2 1170 cm³ DOHC)",
    "Układ": "Silniki 4T / rozrząd",
    "Parametr": "Luzy zaworowe (zimny silnik poniżej 35°C)",
    "Wartość": "Ssący: 0.13–0.23, Wydechowy: 0.30–0.40",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Silnik zimny, półkule regulacyjne (półsfery) DOHC, GMP suwu sprężania lewego / prawego cylindra",
    "Status weryfikacji": "Dokumentacja modelowa OEM — BMW Motorrad RepROM R1200GS",
    "Źródło (URL)": "https://www.bmw-motorrad.pl/",
    "Uwagi / ograniczenia": "Półkule dobierane z krokiem co 0.02 mm. Kontrola luzu co 10 000 km lub co roku."
  },
  {
    "Rodzina": "BMW",
    "Model / kod silnika": "R1200GS / R1250GS (Przekładnia Paralever / Kardan)",
    "Układ": "Układ napędowy / wał kardana",
    "Parametr": "Pojemność i specyfikacja oleju przekładni głównej (Final Drive)",
    "Wartość": "180 ml; SAE 75W-90 GL-5 syntetyk",
    "Jednostka": "ml",
    "Warunki pomiaru / zastosowania": "Spust od dołu, napełnienie przez otwór czujnika prędkości ABS (180 ml dokładnie z miarki)",
    "Status weryfikacji": "Dokumentacja modelowa OEM — BMW Motorrad Service Bulletin",
    "Źródło (URL)": "https://www.bmw-motorrad.pl/",
    "Uwagi / ograniczenia": "Nie przekraczać 180 ml (wcześniejsza specyfikacja 220 ml powodowała wypychanie uszczelniacza pod wpływem ciśnienia)."
  },
  {
    "Rodzina": "Uniwersalne motocyklowe",
    "Model / kod silnika": "Wszystkie układy hamulcowe z ABS (Bosch / Nissin / Brembo)",
    "Układ": "Układ hamulcowy / ABS",
    "Parametr": "Szczelina powietrzna czujnika koła ABS (Sensor Air Gap)",
    "Wartość": "0.4–1.2 (zwykle 0.6–0.8)",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Szczelinomierz niemagnetyczny (mosiężny/nierdzewny) pomiędzy czołem czujnika a wieńcem impulsowym",
    "Status weryfikacji": "Dokumentacja techniczna Bosch / OEM Motorcycle ABS Standard",
    "Źródło (URL)": "https://www.bosch-mobility.com/en/solutions/motorcycle-safety-systems/",
    "Uwagi / ograniczenia": "Zgięty wieniec impulsowy lub skrzywiona tarcza powoduje zmienną szczelinę i zgłoszenie błędu koła przy prędkościach powyżej 80 km/h."
  },
  {
    "Rodzina": "Uniwersalne motocyklowe",
    "Model / kod silnika": "Zawieszenia przednie USD i klasyczne (Showa, Kayaba KYB, WP, Marzocchi)",
    "Układ": "Zawieszenie / widelce",
    "Parametr": "Poziom poduszki powietrznej (Air Gap / Oil Level)",
    "Wartość": "100–140 (wg DTR danego widelca)",
    "Jednostka": "mm",
    "Warunki pomiaru / zastosowania": "Rura teleskopu całkowicie ściśnięta na dół, sprężyna wyjęta, olej odpowietrzony, pomiar strzykawką ze skalą od krawędzi górnej",
    "Status weryfikacji": "Dokumentacja techniczna Showa / KYB / WP Suspension Manual",
    "Źródło (URL)": "https://www.wp-suspension.com/",
    "Uwagi / ograniczenia": "Zmiana poziomu poduszki o ±10 mm wpływa na twardość widelca w końcowej fazie skoku (zapobiega dobijaniu na hamowaniu)."
  },
  {
    "Rodzina": "Uniwersalne EFI / Czujniki",
    "Model / kod silnika": "Czujnik położenia przepustnicy TPS (3-pin potencjometryczny 5V)",
    "Układ": "Elektronika / czujniki EFI",
    "Parametr": "Napięcie sygnału TPS (zamknięta → pełny gaz WOT)",
    "Wartość": "0,45–0,75 → 4,20–4,65 (zasilanie ref. 5,0 ± 0,1)",
    "Jednostka": "V DC",
    "Warunki pomiaru / zastosowania": "Zapłon ON, wtyczka podpięta (pomiar na pinie sygnałowym względem masy czujnika SGND), zakres multimetru 20 V DC",
    "Status weryfikacji": "Standard techniczny Keihin / Mikuni / Bosch / Delphi EFI",
    "Źródło (URL)": "",
    "Uwagi / ograniczenia": "Płynny wzrost napięcia przy powolnym odkręcaniu manetki; przeskok do 0 V lub 5 V w 1/4 obrotu (martwe pole ścieżki) powoduje dławienie i szarpanie przy dodaniu gazu."
  },
  {
    "Rodzina": "Uniwersalne EFI / Czujniki",
    "Model / kod silnika": "Czujnik ciśnienia bezwzględnego w kolektorze MAP / IAP (3-pin 5V)",
    "Układ": "Elektronika / czujniki EFI",
    "Parametr": "Napięcie sygnału MAP (zapłon ON atm. → bieg jałowy)",
    "Wartość": "3,80–4,25 (atm. ~101 kPa) → 1,20–1,90 (bieg jałowy)",
    "Jednostka": "V DC",
    "Warunki pomiaru / zastosowania": "Pin 5V Ref = 4,9–5,1 V DC; pomiar pinu sygnałowego do masy czujnika na zakresie 20 V DC",
    "Status weryfikacji": "Standard techniczny Denso / Keihin / Bosch MSE",
    "Źródło (URL)": "",
    "Uwagi / ograniczenia": "Pęknięty lub spadnięty wężyk podciśnienia MAP zatrzymuje odczyt na ~4,0 V (ECU widzi pełne obciążenie i zalewa silnik czarnym dymem)."
  },
  {
    "Rodzina": "Uniwersalne EFI / Czujniki",
    "Model / kod silnika": "Czujnik temperatury cieczy / oleju ECT / EOT (termistor NTC)",
    "Układ": "Elektronika / czujniki EFI",
    "Parametr": "Rezystancja termistora NTC względem temperatury",
    "Wartość": "2,2–2,8 kΩ (20°C) • 0,29–0,35 kΩ (80°C) • 0,14–0,18 kΩ (100°C)",
    "Jednostka": "kΩ",
    "Warunki pomiaru / zastosowania": "Zapłon OFF, wtyczka wypięta, zakres multimetru 20 kΩ (20°C) i 2 kΩ (80–100°C)",
    "Status weryfikacji": "Standard techniczny Bosch / Denso NTC",
    "Źródło (URL)": "",
    "Uwagi / ograniczenia": "Przerwa w obwodzie (OL / 5,0 V na wiązce) jest widziana przez ECU jako -40°C → gigantyczna dawka rozruchowa i zalewanie ciepłego silnika."
  },
  {
    "Rodzina": "Uniwersalne EFI / Czujniki",
    "Model / kod silnika": "Sonda Lambda O2 cyrkonowa 4-przewodowa (z grzałką)",
    "Układ": "Elektronika / czujniki EFI",
    "Parametr": "Rezystancja grzałki i napięcie oscylacji sygnału",
    "Wartość": "Grzałka: 6–15 Ω (20°C) • Sygnał: 0,10–0,90 V DC (600°C)",
    "Jednostka": "Ω / V DC",
    "Warunki pomiaru / zastosowania": "Grzałka: dwa przewody tego samego koloru (zwykle białe lub czarne) na wypiętej wtyczce, zakres 200 Ω. Sygnał (czarny) do masy (szary) na rozgrzanym silniku, zakres 2 V / 20 V DC",
    "Status weryfikacji": "Standard techniczny Bosch / NTK O2 Sensor",
    "Źródło (URL)": "",
    "Uwagi / ograniczenia": "Nigdy nie mierz omomierzem obwodu sygnałowego sondy! Stałe 0,1 V oznacza ubogą mieszankę / nieszczelny wydech; stałe 0,85–0,9 V oznacza zalewanie."
  },
  {
    "Rodzina": "Uniwersalne EFI / Czujniki",
    "Model / kod silnika": "Czujnik przechyłu (Tip-Over / Bank Angle Sensor — 3-pin Halla/wahadłowy)",
    "Układ": "Elektronika / zabezpieczenia EFI",
    "Parametr": "Napięcie wyjściowe w pionie vs po wywrotce (>60°)",
    "Wartość": "0,4–1,4 V DC (pion) • 3,7–4,8 V DC (przechył >60–65° = odcięcie)",
    "Jednostka": "V DC",
    "Warunki pomiaru / zastosowania": "Zapłon ON, wtyczka 3-pin podpięta (zasilanie 5V, masa, sygnał), zakres 20 V DC",
    "Status weryfikacji": "Dokumentacja serwisowa Honda / Yamaha / Suzuki / Kawasaki EFI",
    "Źródło (URL)": "",
    "Uwagi / ograniczenia": "Zamontowanie czujnika do góry nogami (wbrew strzałce UP) po demontażu owiewek odcina przekaźnik pompy paliwa i wtryskiwacze — rozrusznik kręci, brak startu."
  },
  {
    "Rodzina": "Uniwersalne EFI / Wtrysk",
    "Model / kod silnika": "Wtryskiwacz paliwa elektromagnetyczny wysokoomowy (12V EFI)",
    "Układ": "Układ paliwowy EFI",
    "Parametr": "Rezystancja cewki wtryskiwacza",
    "Wartość": "11,5–14,5",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "Zapłon OFF, 2-pinowa wtyczka wtryskiwacza odłączona, temp. 20°C, zakres multimetru 200 Ω",
    "Status weryfikacji": "Standard techniczny Keihin / Bosch / Delphi / Mikuni",
    "Źródło (URL)": "",
    "Uwagi / ograniczenia": "Po zapłonie ON na jednym pinie musi być +12 V z przekaźnika pompy/głównego, a drugi pin jest kluczowany masą przez ECU (impuls 2–3,5 ms na biegu jałowym)."
  },
  {
    "Rodzina": "Chiny / Romet / Junak / Barton / Zontes 125 EFI",
    "Model / kod silnika": "125 4T Euro 4 / Euro 5 (Sterowniki Delphi MT05 / Bosch MSE 3.0 / 6.0)",
    "Układ": "Układ paliwowy i zapłonowy EFI",
    "Parametr": "Ciśnienie paliwa, CKP i zawór wolnych obrotów IACV",
    "Wartość": "Ciśnienie: 2,5–3,0 bar • CKP: 110–190 Ω • Grzałka O2: 8–14 Ω",
    "Jednostka": "bar / Ω",
    "Warunki pomiaru / zastosowania": "Pomiar manometrem na przewodzie zasilającym wtryskiwacz; CKP 2-pin wypięty przy 20°C",
    "Status weryfikacji": "Dokumentacja serwisowa Delphi MT05 / Bosch MSE",
    "Źródło (URL)": "",
    "Uwagi / ograniczenia": "Typowe bolączki: zabrudzony kanał krokowca IACV (gaśnięcie po rozgrzaniu), pęknięty wężyk MAP, luźna masa ECU na szpilce cewki oraz spadek napięcia na przekaźniku pompy."
  },
  {
    "Rodzina": "Piaggio / Gilera / Aprilia",
    "Model / kod silnika": "PureJet / DiTech 50 2T Wtrysk bezpośredni (NRG, Runner, SR 50)",
    "Układ": "Układ wtrysku powietrzno-paliwowego 2T",
    "Parametr": "Ciśnienie kompresora powietrza i pompy paliwa",
    "Wartość": "Powietrze: 4,8–5,5 bar • Paliwo: 7,5–8,0 bar (różnicowe ~2,5 bar)",
    "Jednostka": "bar",
    "Warunki pomiaru / zastosowania": "Pomiar z trójnikiem manometrycznym podczas kręcenia rozrusznikiem / pracy na jałowym",
    "Status weryfikacji": "Dokumentacja serwisowa Piaggio PureJet / Orbital",
    "Źródło (URL)": "",
    "Uwagi / ograniczenia": "Typowa bolączka: emulgat wodno-olejowy („majonez”) w przewodzie kompresora powietrza oraz nieszczelne teflonowe pierścienie wtryskiwacza powietrza."
  },
  {
    "Rodzina": "Honda",
    "Model / kod silnika": "CB600F Hornet / CBR600F4i / CBF600 (PC34 / PC35 / PC36 / PC41 / PC43)",
    "Układ": "Elektryka / ładowanie i immobilizer HISS",
    "Parametr": "Ładowanie 3F, stojan i antena HISS",
    "Wartość": "Stojan faza-faza: 0,1–1,0 Ω (>60 V AC @ 5000 RPM) • Ładowanie: 14,0–14,8 V DC",
    "Jednostka": "Ω / V",
    "Warunki pomiaru / zastosowania": "Wtyczka 3P stojana rozpięta do pomiaru Ω i V AC; brak ciągłości do masy (OL)",
    "Status weryfikacji": "Dokumentacja modelowa Honda Shop Manual",
    "Źródło (URL)": "",
    "Uwagi / ograniczenia": "Typowe bolączki: przegrzewający się regulator napięcia na ramie zadupka, nadtopiona kostka 3 żółtych przewodów oraz spadek napięcia poniżej 10 V przy rozruchu blokujący rozpoznanie kluczyka HISS."
  },
  {
    "Rodzina": "Suzuki",
    "Model / kod silnika": "GSX-R 600/750 (K4–L5) / GSR 600 / SV650 (K3–L6) — przepustnice SDTV",
    "Układ": "Elektronika / przepustnice pomocnicze STVA",
    "Parametr": "Rezystancja uzwojeń silnika krokowego STVA (błąd C28)",
    "Wartość": "6,5–7,5 Ω (pomiędzy parami pinów uzwojeń A i B)",
    "Jednostka": "Ω",
    "Warunki pomiaru / zastosowania": "Zapłon OFF, wtyczka 4-pin STVA odłączona, zakres multimetru 200 Ω",
    "Status weryfikacji": "Dokumentacja serwisowa Suzuki Service Manual",
    "Źródło (URL)": "",
    "Uwagi / ograniczenia": "Zimne luty na płytce złącza STVA wywołują kod FI C28 i przejście ECU w tryb awaryjny (przymknięte górne przepustnice — drastyczny spadek mocy powyżej 7000 obr/min)."
  },
  {
    "Rodzina": "Kawasaki",
    "Model / kod silnika": "ER-6n / ER-6f / Ninja 650 / Versys 650 (EX650 / KLE650 R2 649 cm³)",
    "Układ": "Silnik i elektronika EFI",
    "Parametr": "Luzy zaworowe, CKP i cewkofajki COP",
    "Wartość": "IN: 0,15–0,22 mm • EX: 0,22–0,30 mm • CKP: 375–565 Ω • COP pierwotne: 1,1–1,5 Ω",
    "Jednostka": "mm / Ω",
    "Warunki pomiaru / zastosowania": "Zimny silnik (~20°C); pomiar CKP i COP na wypiętych wtyczkach",
    "Status weryfikacji": "Dokumentacja techniczna Kawasaki Service Manual",
    "Źródło (URL)": "",
    "Uwagi / ograniczenia": "Uwaga na osiadanie zaworów wydechowych powyżej 24–30 tys. km oraz korozję cewkofajek COP z powodu wody stojącej w studniach świec."
  },
  {
    "Rodzina": "KTM",
    "Model / kod silnika": "EXC 250 / 300 2T (Gaźnik Keihin PWK oraz TPI wtrysk do kanałów płuczących)",
    "Układ": "Silnik / zawór wydechowy i czujniki TPI",
    "Parametr": "Czujnik ciśnienia skrzyni korbowej CCP (TPI) i impulsator",
    "Wartość": "Impulsator: 100 Ω ± 20% • Zasilanie CCP: 5,0 V DC (wężyk drożny!)",
    "Jednostka": "Ω / V",
    "Warunki pomiaru / zastosowania": "Zapłon OFF dla Ω impulsatora; w modelach TPI kontrola drożności tylnej rurki pomiarowej ciśnienia karteru",
    "Status weryfikacji": "Dokumentacja serwisowa KTM Repair Manual",
    "Źródło (URL)": "",
    "Uwagi / ograniczenia": "Zaklejony nagarem i olejem 2T króciec/wężyk czujnika ciśnienia karteru CCP w TPI zubaża dawkę paliwa i grozi zatarciem tłoka!"
  }

  ];

  const fields = [
    "Rodzina",
    "Model / kod silnika",
    "Układ",
    "Parametr",
    "Wartość",
    "Jednostka",
    "Warunki pomiaru / zastosowania",
    "Status weryfikacji",
    "Źródło (URL)",
    "Uwagi / ograniczenia"
  ];

  function normalize(value) {
    return String(value == null ? "" : value)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[łŁ]/g, "l")
      .toLocaleLowerCase("pl-PL")
      .trim();
  }

  function search(query, filters) {
    const q = normalize(query);
    const f = filters || {};
    return records.filter(function (record) {
      if (f.rodzina && record["Rodzina"] !== f.rodzina) return false;
      if (f.uklad && record["Układ"] !== f.uklad) return false;
      if (f.status && record["Status weryfikacji"] !== f.status) return false;
      if (!q) return true;
      return fields.some(function (field) {
        return normalize(record[field]).includes(q);
      });
    });
  }

  function uniqueSorted(field) {
    return Array.from(new Set(records.map(function (r) {
      return r[field];
    }).filter(Boolean))).sort(function (a, b) {
      return a.localeCompare(b, "pl");
    });
  }

  function getFacets() {
    return {
      rodziny: uniqueSorted("Rodzina"),
      uklady: uniqueSorted("Układ"),
      statusy: uniqueSorted("Status weryfikacji")
    };
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  const RELIABILITY_META = {
    A: { code: "A", badge: "🟢 A · OEM / Producent", label: "A — potwierdzone źródłem producenta" },
    B: { code: "B", badge: "🔵 B · Techniczne", label: "B — wiarygodne źródło techniczne" },
    C: { code: "C", badge: "🟡 C · Do weryfikacji", label: "C — informacja wymagająca dodatkowej weryfikacji" },
    U: { code: "U", badge: "🔴 U · Niepotwierdzone", label: "U — niepotwierdzone" }
  };

  function classifyReliability(record) {
    if (record && record.reliability && RELIABILITY_META[record.reliability]) {
      return RELIABILITY_META[record.reliability];
    }
    const status = String(record && record["Status weryfikacji"] || "");
    const low = status.toLowerCase();
    if (/niepotwierdzon|nie stosowa[cć]|z innego modelu|nie jest samodzieln/i.test(low)) {
      return RELIABILITY_META.U;
    }
    if (/sprawdzi[cć]\s*(rocznik|wariant|zgodno)|wymaga\s*(ponownej|sprawdzenia)|wtórn|podręcznika/i.test(low)) {
      return RELIABILITY_META.C;
    }
    if (/oem|service manual|reprom|shop manual|factory|potwierdzone.*(oem|instrukcj|dokumentacj)|fabryczn/i.test(low)) {
      return RELIABILITY_META.A;
    }
    if (/dokumentacja|instrukcja|manual|specyfikacja|standard|zweryfikowane|pomiary warsztatowe/i.test(low)) {
      return RELIABILITY_META.B;
    }
    return RELIABILITY_META.C;
  }

  records.forEach(function (record, idx) {
    const rel = classifyReliability(record);
    if (!record.id) {
      const slug = normalize((record["Rodzina"] || "") + "-" + (record["Model / kod silnika"] || "") + "-" + (record["Parametr"] || ""))
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 48);
      record.id = "kat_" + (idx + 1) + "_" + (slug || "rec");
    }
    record.reliability = rel.code;
    record.reliabilityLabel = rel.label;
  });

  function matchVehicle(vehicle) {
    if (!vehicle || typeof vehicle !== "object") return [];
    const make = normalize(vehicle.brand || vehicle.vehicleMake || "");
    const model = normalize(vehicle.model || vehicle.vehicleModel || "");
    const engine = normalize(vehicle.engine || vehicle.engineCc || "");
    const year = normalize(vehicle.year || "");
    if (!make && !model && !engine) return [];

    const tokens = (model + " " + engine)
      .split(/[^a-z0-9]+/)
      .filter(function (t) { return t.length >= 2 && !["cm3", "cm", "cc", "2t", "4t"].includes(t); });

    const scored = [];
    for (let i = 0; i < records.length; i++) {
      const r = records[i];
      const rMake = normalize(r["Rodzina"]);
      const rModel = normalize(r["Model / kod silnika"]);
      const rCond = normalize(r["Warunki pomiaru / zastosowania"]);
      const rNotes = normalize(r["Uwagi / ograniczenia"]);
      const hay = rMake + " " + rModel + " " + rCond + " " + rNotes;

      let score = 0;
      if (make && (rMake.includes(make) || make.includes(rMake))) score += 10;
      if (model && (rModel.includes(model) || model.includes(rModel))) score += 18;
      for (let t = 0; t < tokens.length; t++) {
        if (hay.includes(tokens[t])) score += 6;
      }
      if (year && rModel.includes(year)) score += 3;
      if (r.reliability === "A") score += 4;
      else if (r.reliability === "B") score += 2;
      else if (r.reliability === "U") score -= 4;

      if (score >= 10) {
        scored.push({ record: r, score: score });
      }
    }
    scored.sort(function (a, b) { return b.score - a.score; });
    return scored.map(function (s) { return s.record; });
  }

  global.NAPRAWNIK_KATALOG = Object.freeze({
    version: "1.1",
    records: records,
    search: search,
    normalize: normalize,
    getFacets: getFacets,
    escapeHtml: escapeHtml,
    RELIABILITY_META: RELIABILITY_META,
    classifyReliability: classifyReliability,
    matchVehicle: matchVehicle
  });
})(window);
