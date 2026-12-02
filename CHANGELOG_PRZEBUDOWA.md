# NAPRAWNIK v5.52 — Pełny Changelog Przebudowy (Etapy 1–5)

Dokument podsumowuje wszystkie zmiany wprowadzone w aplikacji warsztatowej **NAPRAWNIK (PWA + Android APK `www/`)** w ramach 5-etapowej przebudowy. Wszystkie dotychczasowe dane użytkowników w `localStorage` oraz `IndexedDB` zostały w 100% zachowane.

---

## ETAP 1 — Audyt, porządki, wspólna baza 610 modeli i tryb promocyjny

### Usunięto
- Zbędny **Obrotomierz Akustyczny / HUD** (`renderWorkshopHud`, nawigacja `nav('hud')` oraz kafelek z ekranu głównego).

### Dodano i przebudowano
- **Rozbudowane tabele momentów dokręcania (Nm)** przeniesione i rozszerzone o motocykle 1-, 2-, 3- i 4-cylindrowe (`WORKSHOP_HEAD_TORQUE_TABLE`, `WORKSHOP_SPARK_PLUG_TORQUE_TABLE`) w przedziałach pojemności aż do `750–1000+ cm³` (szpilki głowicy, świece M10/M12/M14, wariator, luzy zaworowe, gwinty ogólne).
- **Jedno źródło prawdy o pojazdach (`getUnifiedVehicleCatalog()`)** — ujednolicona baza **610 modeli i wariantów** (skutery 2T/4T, motorowery, motocykle 1–4+ cyl., cross/enduro, maxi-skutery, quady ATV) współdzielona między Garażem, Katalogiem i Asystentem.
- **Przełączalny tryb darmowego dostępu (`const FREE_ACCESS_MODE = true;`)** — odblokowuje wszystkie funkcje PRO i WARSZTAT bez usuwania kodu płatności Stripe/Cloudflare (wystarczy zmienić jedną flagę na `false`, aby wrócić do planów płatnych).

---

## ETAP 2 — Głęboka elektronika, poradniki mocy, licznik kliknięć D1 i Asystent Offline

### Dodano i przebudowano
- **Rozbudowana baza diagnostyki elektroniki i czujników** w `katalog-techniczny.js`, `motocykle-multi-data.js` oraz `index.html`: szczegółowe procedury dla czujników TPS (5V), MAP/IAP, CKP (zanik iskry na gorąco), ECT/EOT (NTC), sondy Lambda O2, pompy paliwa/przekaźnika EFI oraz ładowania 1- i 3-fazowego (spadki napięcia i upływność).
- **Poradniki „🚀 Jak łatwo zyskać moc” (`POWER_GUIDES`)** — odblokowanie i serwis mocy dla 2T 50/70 cm³, 4T 50–125 cm³ oraz przywracanie pełnej mocy w motocyklach 250–600+ cm³ (bez duplikowania treści z Druciarstwa i kalkulatorów).
- **Licznik kliknięć modułów (Worker + D1 + Panel Admina)**:
  - migracja bazy `workers/subscriptions/migrations/0010_module_clicks.sql`,
  - endpointy `/api/analytics/click` oraz `/api/admin/module-clicks`,
  - sekcja rankingu najpopularniejszych modułów w Panelu Właściciela (`billing.js`).
- **Darmowy Lokalny Asystent Diagnostyczny (100% Offline)** (`computeOfflineAssistantMatches` / `renderOfflineAssistant`) — zastąpił płatne wywołania API AI. Rozumie potoczny język warsztatowy i synonimy (np. *„nie ma iskry na ciepłym”*, *„dusi się jak dam gazu”*, *„cbr nie kręci”*) i podsuwa TOP 3–5 rozwiązań bez internetu.

---

## ETAP 3 — Interaktywny Stół Probierczy 3D (Elektryka) w Three.js (100% Offline)

### Dodano
- **Lokalny pakiet Three.js r160 (`vendor/three/`, 826,0 KB)** — bez żadnego zewnętrznego CDN (`three.module.js`, `OrbitControls.js`, `GLTFLoader.js`, `BufferGeometryUtils.js`, `RoomEnvironment.js`), ładowany **leniwie (lazy-loading)** dopiero po wejściu w moduł i czyszczący pamięć WebGL (`dispose()`) przy wyjściu.
- **6 realistycznych modeli PBR 3D** (`workbench3d-scene.js`) z obsługą opcjonalnych plików `.glb` (`assets/models/electrical/manifest.json`):
  1. Stator 8-cewkowy z uzwojeniem miedzianym, cewką HV, impulsatorem i wirującym kołem magnesowym,
  2. Moduł zapłonowy CDI 6-pin (4+2),
  3. Regulator napięcia 4-pin z 8 żebrami radiatora,
  4. Cewka WN + przewód + fajka 5 kΩ + świeca zapłonowa z animowaną niebieską iskrą 3D,
  5. Akumulator 12V AGM + przezroczysty bezpiecznik 15A (widoczny przepalający się topik),
  6. Stacyjka z obracanym kluczykiem + punkt masy ramy `GND` (z widoczną korozją przy usterce masy).
- **Silnik fizyki obwodów i Wirtualny Multimetr (`workbench3d-sim.js`)**:
  - interaktywne łączenie pin-do-pin przewodami 3D (`CatmullRomCurve3` + `TubeGeometry`),
  - multimetr z zakresami `OFF`, `20V DC`, `200V AC`, `200 Ω`, `20 kΩ`, `🔊 Buzzer` (z dźwiękiem Web Audio API) oraz sondami 3D przykładanymi do pinów,
  - **„Test Dymny”** (iskry 3D, dym z uszkodzonego podzespołu, przepalenie bezpiecznika 15A + raport *co się spaliło, dlaczego i jak naprawić*),
  - **6 trybów symulacji usterek** (układ sprawny, urwana masa ramy, przerwany impulsator, zwarta cewka ładowania, przeładowanie regulatora `17.80 V DC`, przebita fajka/cewka WN).

---

## ETAP 4 — Market Multi-Partner (6 kategorii moto), odświeżenie wizualne i sloty brandingu

### Dodano i przebudowano
- **Centralny katalog i tabela partnerów Marketu** (`affiliate/market-catalog.js`, `affiliate/market-partners.json`):
  - tabela `PARTNER_CONFIG` (aktywni partnerzy Tooles.pl, Motolak, Gadżety Rajdowe + 2 gotowe sloty pod sklepy z częściami moto/skuterowymi bez fałszywych linków),
  - **6 kategorii warsztatowo-motocyklowych** (Części silnikowe 2T/4T, Gaźniki i zasilanie, Elektryka i zapłon, Napęd CVT i łańcuchy, Oleje/smary/chemia, Narzędzia i diagnostyka),
  - 27 pozycji katalogowych działających także offline z polami `vehicleType`, `partnerId`, `workshopUse` („Do czego w warsztacie”) oraz filtrem partnera i typu pojazdu w `affiliate/market-ui.js`.
- **Kompleksowe odświeżenie wizualne i kontrast WCAG**:
  - nowe karty z ciemnym szkłem, kolorowymi ramkami tematycznymi i mini-banerami nagłówkowymi (4 kafelki Bento w osobnych kolorach, cyjanowa Ostatnia aktywność, bursztynowe Przypomnienia, uporządkowane sekcje Garażu i Ustawień, odświeżone karty APK i Partnerów),
  - podniesiony kontrast tekstów pomocniczych (`--dim: #b4c0d4`).
- **Gotowe sloty na nowe tło i logo zero-code (`assets/brand/`)**:
  - zmienne CSS `--app-bg-image`, `--app-bg-overlay`, `--app-logo-main`, `--app-logo-icon` z automatycznym fallbackiem oraz instrukcja `assets/brand/README.txt`.

---

## ETAP 5 — Optymalizacja wydajności, Service Worker v5 i dokumentacja końcowa

### Dodano i zoptymalizowano
- **Szybszy start PWA i odciążenie pierwszego ekranu**:
  - `loading="lazy" decoding="async"` dla 6 grafik modułów głównych pod linią zgięcia oraz zdjęć w historii napraw i zleceń,
  - atrybut `defer` dla 4 niezależnych skryptów pomocniczych (`vin-decoder.js`, `affiliate/catalog.js`, `affiliate/market-ui.js`, `affiliate/market-recommendations.js`).
- **Płynność na telefonach w warsztacie**:
  - debounce **130–140 ms** (`_npDebounce`) we wszystkich kluczowych wyszukiwarkach (Home, Szukaj, Garaż, Katalog 610 modeli, Asystent Offline, Market),
  - **porcjowanie Katalogu 610 modeli** (`CATALOG_PAGE_SIZE = 60` + przycisk „Pokaż kolejne 60 modeli” + pre-indeksowanie `_searchNorm` w pamięci),
  - **szybki selektor w Garażu** (filtrowanie tablicy w pamięci i maks. 120 opcji `<option>` naraz zamiast 610),
  - zabezpieczenie `paBindPhotoLinks` przed duplikacją listenerów.
- **Nowy Service Worker (`naprawnik-v5-52-etap5` / `naprawnik-v5-52-etap5-native`)**:
  - wydzielenie ciężkiego silnika 3D (`LAZY_3D_PRECACHE`, ~931 KB) z krytycznego `install` do nieblokującego do-keszowania w tle w `activate`,
  - zmiana strategii serwowania zasobów statycznych (skrypty, obrazy, JSON, Three.js) z Network-First na **Stale-While-Revalidate** (natychmiastowy zwrot z cache bez czekania na sieć).
- **Dokumentacja końcowa**: utworzono `CHANGELOG_PRZEBUDOWA.md` oraz `INSTRUKCJA_NAPRAWNIK.md`.

---

## Tabela wydajności: PRZED vs PO (Etap 5)

| Obszar / Metryka | PRZED (koniec Etapu 4) | PO (Etap 5) | Zysk / Efekt |
| --- | --- | --- | --- |
| Krytyczny precache instalacji PWA (`sw.js`) | 44 pliki (`4608,4 KB`) | **36 plików (`3677,1 KB`)** | **−931,3 KB (−20,2%)** szybsza instalacja |
| Pakiet Three.js w blokującym `install` PWA | 5 plików (`825,0 KB`) | **0 plików (`0,0 KB`)** (keszowany w tle w `activate`) | Brak duszenia pierwszego startu |
| Strategia serwowania statyków (JS/obrazy/3D) | Network-First (czeka na sieć) | **Stale-While-Revalidate** (cache natychmiast + update w tle) | Natychmiastowe otwieranie ekranów offline i na słabym LTE |
| Skrypty zewnętrzne z `defer` | 0 z 11 | **4 z 11** (`vin-decoder`, `catalog`, `market-ui`, `market-recommendations`) | Krótsze blokowanie parsowania HTML |
| Obrazy `<img>` z `loading="lazy" decoding="async"` | 1 z 14 (6 kart modułów `eager`!) | **5 z 14** (wszystkie 6 kart modułów i zdjęcia pod ekranem `lazy`) | Mniej dekodowanych grafik przy starcie |
| Karty DOM przy otwarciu Katalogu 610 modeli | 610 kart (~2440 węzłów DOM naraz) | **60 kart (~240 węzłów DOM)** + przycisk „Pokaż kolejne” | **−90% narzutu DOM** przy wejściu w Katalog |
| Opcje `<option>` w selektorze Garażu | 610 `<option>` naraz + pętla DOM na każdy znak | **Maks. 120 `<option>`** z filtrem w pamięci JS | Płynne przewijanie i szukanie na telefonach |
| Wywołania filtrowania przy wpisaniu 10 znaków | 10× synchronicznie na każdym klawiszu | **1–2×** (debounce 130–140 ms) | Brak przycięć klawiatury w warsztacie |

### Raport ciężkich plików w `assets/` (do decyzji właściciela — nic nie usunięto automatycznie)
W repozytorium znajdują się następujące pliki w `assets/`, które **nie są ładowane w runtime aplikacji** (nie trafiają też do precache `sw.js` ani do `www/`), ale ważą ponad `2,7 MB` w samym repozytorium:
- `assets/promo/tiktok-slide-01-kokpit.jpg`, `02`, `03` — łącznie **`1433,0 KB`** (materiały promocyjne TikTok),
- `assets/screenshots/screen-01..09*.jpg` — łącznie **`1283,0 KB`** (zrzuty ekranu dokumentacyjne),
- `assets/naprawnik-market-banner.jpg` — **`49,0 KB`** (nieużywany duplikat obok `.png` `249,4 KB`),
- `assets/tile-hud.jpg` — **`77,2 KB`** (pozostałość po usuniętym w Etapie 1 obrotomierzu HUD; nadal w `sharedAssets` dla kompatybilności — można usunąć przy kolejnym sprzątaniu).

