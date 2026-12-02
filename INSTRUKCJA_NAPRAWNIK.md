# NAPRAWNIK v5.52 — Instrukcja Obsługi i Przewodnik Warsztatowy

---

## 1. Czym jest NAPRAWNIK?

**NAPRAWNIK** to kieszonkowy pomocnik mechanika, garażowego pasjonata i serwisu jednośladów. Działa jak połączenie książki serwisowej, bazy momentów dokręcania, schematów elektrycznych, symulatora 3D oraz zeszytu zleceń warsztatowych.

**Jakie pojazdy obsługuje?**
- Skutery i motorowery **2T i 4T** (50–125 cm³, m.in. Minarelli Horizontal/Vertical/AM6, Piaggio, GY6 139QMB, 139FMB, Derbi D50B0, Simson, Romet, WSK),
- Motocykle **1-, 2-, 3- i 4-cylindrowe** (125–1000+ cm³, w tym popularne R2, R3, R4, V2 i V4 — Honda CBR/Hornet, Yamaha R6/Fazer/MT, Suzuki Bandit/SV650, Kawasaki ER-6n/Z, BMW GS i wiele innych),
- Motocykle **Cross / Enduro**, **Maxi-skutery** oraz **Quady ATV**.

**100% pracy OFFLINE (PWA + Android APK):**
Cała baza wiedzy (610 modeli, 152 karty usterek, drzewa diagnostyczne, kalkulatory, Lokalny Asystent, a nawet Interaktywny Stół Probierczy 3D w Three.js) zapisuje się w pamięci telefonu. W blaszanym garażu albo w piwnicy bez zasięgu internetu aplikacja otwiera się i działa w pełni normalnie.

---

## 2. Mapa całej aplikacji (zakładka po zakładce)

### Dolny pasek nawigacji
1. **🏠 Home** — główny kokpit warsztatowy:
   - pasek szybkiego wyszukiwania z gotowymi chipami objawów (*Brak iskry*, *Nie ładuje*, *Gaśnie na ciepło*, *Stół Probierczy 3D*, *Asystent Offline*, *Jak zyskać moc*),
   - **Główny Kokpit Diagnostyczny** oraz 4 kolorowe kafelki szybkiego startu (*Momenty Nm*, *Kalkulatory*, *Pomiary & Stół 3D*, *Garaż*),
   - baner **Portfela** oraz baner **NAPRAWNIK MARKET**,
   - **6 Głównych Modułów Warsztatu**, **Szybkie akcje**, **Ulubione narzędzia 3D**, **Ostatnia aktywność** (cyjanowa karta) i **Przypomnienia serwisowe** (bursztynowa karta).
2. **🛒 Market** — katalog części motocyklowych, skuterowych, chemii i narzędzi:
   - 6 kategorii z ikonami (*Części silnikowe 2T/4T*, *Gaźniki i zasilanie*, *Elektryka i zapłon*, *Napęd CVT i łańcuchy*, *Oleje, smary i chemia*, *Narzędzia i diagnostyka*),
   - filtr partnera / sklepu oraz filtr przeznaczenia (*Skuter*, *Motocykl*, *Uniwersalne*),
   - opis **„Do czego w warsztacie”** przy każdej pozycji, zapisywanie do **Listy zakupów** i przycisk **„OTWÓRZ OFERTĘ ↗”**.
3. **💰 Portfel** — program poleceń **Portfel / Zarabiaj**:
   - bonus 10 zł na start, własny kod polecający (`-20%` dla znajomego, `30%` prowizji dla Ciebie), podgląd salda, postęp do wypłaty BLIK oraz gotowe szablony do udostępnienia.
4. **🛵 Garaż** — Twoja prywatna kartoteka klientów i pojazdów:
   - szybkie dodawanie pojazdu ze wspólnej bazy **610 modeli** (z filtrem kategorii i wyszukiwarką),
   - skaner i dekoder numeru **VIN** (17 znaków),
   - pełna historia napraw, przebiegów, zdjęć i uwag dla każdego pojazdu oraz wydruk karty serwisowej PDF.
5. **🔍 Szukaj** — globalna wyszukiwarka 5-w-1:
   - jednym wpisaniem przeszukuje jednocześnie karty usterek, drzewa TAK/NIE, schematy elektryczne, procedury multimetru, poradniki mocy, Stół 3D, profile silników oraz Twoje pojazdy i notatki.
6. **⚙️ Ustawienia** — bezpieczeństwo i kopie zapasowe:
   - eksport i przywracanie kopii lokalnej (`.json`), eksport tabeli klientów i napraw do CSV, konfiguracja wizytówki warsztatu na kartach PDF, blokada ekranu PIN, synchronizacja w chmurze oraz link do pobrania/aktualizacji aplikacji Android APK.

---

### Najważniejsze moduły warsztatowe

- **🩺 Interaktywna Diagnostyka TAK/NIE i Elektronika** — prowadzenie krok po kroku pytaniami („Czy jest iskra na wykręconej świecy? TAK / NIE”), 152 karty usterek (w tym głęboka diagnostyka czujników EFI: TPS, MAP/IAP, CKP, ECT/EOT, Lambda, pompa paliwa, ładowanie 1- i 3-fazowe) oraz 12 drzew dla motocykli 3–4 cyl.
- **🧠 Darmowy Lokalny Asystent Offline** — wpisujesz objaw normalnym językiem (np. *„dusi się jak dam gazu”* albo *„nie ma iskry na ciepłym”*), a lokalny silnik synonimów bez internetu wskazuje TOP 3–5 najbardziej prawdopodobnych przyczyn i od razu otwiera właściwy pomiar lub kartę usterki.
- **⚡ Interaktywny Stół Probierczy 3D (Elektryka)** — trójwymiarowy warsztat elektryczny (Stator + Impulsator, CDI 6-pin, Regulator 4-pin, Cewka WN + fajka + świeca, Akumulator 12V + bezpiecznik 15A, Stacyjka + masa ramy):
  - obracasz stół w 360° lub przełączasz 6 kamer,
  - łączysz piny kolorowymi przewodami 3D albo klikasz **„Podłącz poprawnie (Wzór)”**,
  - przykładasz w 3D czerwoną i czarną sondę **Wirtualnego Multimetru** (`20V DC`, `200V AC`, `200 Ω`, `20 kΩ`, `🔊 Buzzer` z dźwiękiem),
  - testujesz **„Test Dymny”** (zwarcia i błędne podłączenia wywołują iskry 3D, przepalenie bezpiecznika 15A lub dym z modułu + dokładny opis błędu),
  - ćwiczysz diagnozę na **6 symulowanych usterkach** (m.in. urwana masa, przerwany impulsator, przeładowanie `17,8 V DC`, przebicie fajki).
- **🧮 Kalkulatory i Momenty Dokręcania (Nm)** — tabele momentów głowicy i świec dla silników 1–4 cyl. (50–1000+ cm³), stroiciel gaźnika (dysze + Plug Chop), tuning napędu CVT, kalkulator Squish/CR i mieszanki 2T.
- **🚀 Jak łatwo zyskać moc** — konkretne, bezpieczne poradniki odblokowania i odzyskania fabrycznej mocy dla 2T 50/70, 4T 50–125 oraz większych motocykli 250–600+ cm³.
- **📚 Baza 610 modeli, Pinouty CDI i 🪛 Druciarstwo Ultimate** — katalog danych OEM z filtrowaniem i porcjowaniem, schematy kostek CDI/regulatorów oraz baza patentów garażowych „za 0 zł” z czerwoną linią bezpieczeństwa (czego nigdy nie drutować: hamulców, ramy, kierownicy, przewodów wysokiego ciśnienia).
- **📋 Zlecenia Warsztatowe i Przypomnienia** — przyjęcie pojazdu, kosztorys z marżą, zdjęcia przed/po naprawie, podpis klienta, wydruk PDF i lista zbliżających się przeglądów.

---

## 3. Praktyczne scenariusze użycia w garażu

### Scenariusz 1: „Nie ma iskry po rozgrzaniu silnika”
1. Na ekranie **Home** kliknij chip **🧠 Asystent Offline** i wpisz: `nie ma iskry na ciepłym`.
2. Asystent wskaże kartę **Impulsator CKP (zanik iskry na gorąco)** oraz pomiar multimetrem.
3. Jeśli chcesz przećwiczyć, gdzie dokładnie przyłożyć sondy, wejdź w **⚡ Stół Probierczy 3D**, kliknij **„Podłącz poprawnie (Wzór)”**, włącz usterkę *„Przerwany impulsator”*, przyłóż sondy do `Pickup CKP` i `Stator GND`, ustaw zakres **`200 Ω`** — zobaczysz różnicę między sprawnym (`~138 Ω`) a uszkodzonym (`OL`).

### Scenariusz 2: „Skuter słabo jedzie, muli przy starcie”
1. Otwórz **Home → 🚀 Jak zyskać moc** i sprawdź blokady dla swojego silnika (tulejka wariatora, dysza, wydech, moduł CDI).
2. Następnie przejdź do **Kalkulatory → Tuning napędu CVT** lub **Stroiciel gaźnika**, aby dobrać wagę rolek i dyszę główną.
3. W zakładce **🛒 Market** wybierz kategorię **⚙️ Napęd CVT i łańcuchy** + filtr **🛵 Skuter**, aby dodać pasek kevlarowy lub rolki testowe do swojej **Listy zakupów**.

### Scenariusz 3: „Przyjęcie motocykla klienta na warsztat”
1. Wejdź w dolny pasek **🛵 Garaż**, wpisz imię i telefon klienta, a w wyszukiwarce bazy 610 modeli wpisz np. `Hornet` lub `CBR600` i wybierz model — marka, silnik i pojemność uzupełnią się same.
2. Zeskanuj lub wpisz numer **VIN** i kliknij **➕ Dodaj pojazd do kartoteki**.
3. Otwórz **Zlecenia Warsztatowe → Nowe zlecenie**, zrób zdjęcia przed naprawą, wpisz zakres prac, użyj tabeli **Momenty Nm** przy składaniu głowicy/świec, a na koniec zapisz termin kolejnego przeglądu w **Przypomnieniach**.

---

## 4. Ściąga dla Właściciela (Admina)

### A) Przełączanie trybu darmowej promocji (`FREE_ACCESS_MODE`)
1. Otwórz plik `index.html` i znajdź stałą `const FREE_ACCESS_MODE = true;`.
2. Ustaw `true` (wszystkie funkcje PRO i WARSZTAT odblokowane za darmo, kłódki i cenniki ukryte) lub `false` (powrót do standardowych planów płatnych Stripe).
3. Zsynchronizuj wersję APK poleceniem:
   ```powershell
   npm run mobile:prepare
   ```

### B) Podmiana głównego tła aplikacji i logo (bez dotykania kodu)
1. Wrzuć gotowe pliki graficzne do folderu `assets/brand/`:
   - `assets/brand/app-bg.webp` — tło aplikacji (zalecane `1920×1080 px`, WebP < 350 KB; ciemna nakładka kontrastowa `--app-bg-overlay` nakłada się automatycznie),
   - `assets/brand/logo-main.webp` — główne logo (zalecane `900×260 px`, WebP z przezroczystością < 150 KB),
   - opcjonalnie `assets/brand/logo-icon.webp` — kwadratowa ikona `128×128 px` do górnego paska.
2. Aby nowe grafiki trafiły też do paczki Android APK (`www/assets/brand/` i `www/sw.js`), uruchom:
   ```powershell
   npm run mobile:prepare
   ```

### C) Aktywacja nowych sklepów z częściami moto w Markecie (`PARTNER_CONFIG`)
1. Otwórz plik `affiliate/market-catalog.js` i przejdź do sekcji `PARTNER_CONFIG` na górze pliku.
2. W slocie `moto_parts_pl` (motocykle) lub `scooter_tuning_pl` (skutery/2T):
   - zmień `status: 'awaiting_contract'` na `status: 'active'`,
   - wklej link afiliacyjny partnera w `searchUrlTemplate` (np. `'https://sklep-partnera.pl/szukaj?q={QUERY}&aff=TWOJ_KOD'`) lub `baseAffiliateUrl`.
3. Wszystkie karty przypisane do tego partnera automatycznie zamienią się w aktywne przyciski **„OTWÓRZ OFERTĘ ↗”**. Po edycji uruchom `npm run mobile:prepare`.

### D) Migracja D1 dla licznika kliknięć i podgląd rankingu w Panelu Admina
1. Zastosuj migrację SQL `0010_module_clicks.sql` na produkcyjnej bazie Cloudflare D1:
   ```powershell
   cd workers/subscriptions
   npx wrangler d1 migrations apply naprawnik-db --remote
   npx wrangler deploy
   ```
2. W aplikacji wejdź w **⚙️ Ustawienia → 🛡️ Właściciel aplikacji → Otwórz panel właściciela / ADMINA**, zaloguj się kluczem administratora i kliknij odświeżanie w sekcji **„Najczęściej klikane moduły (Ranking)”**, aby widzieć statystyki kliknięć na żywo.

