/* NAPRAWNIK — GARAŻ 3D & HAMOWNIA 2T
 * FAZA 1: Baza 4 rodzin silnikowych 2T i prawdziwych części rynkowych (parametry fizyczne + średnie ceny PLN)
 * 100% Offline, Vanilla JS (UMD: przeglądarka + Node.js).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  }
  const api = factory();
  if (root) {
    root.NaprawnikGarageDB = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function () {
  'use strict';

  const PART_CATEGORIES = [
    { id: 'crankcase', label: '1. Kartery / Obróbka', icon: '🧱' },
    { id: 'cylinder', label: '2. Cylinder i Głowica', icon: '🔥' },
    { id: 'crankshaft', label: '3. Wał korbowy i Łożyska', icon: '⚙️' },
    { id: 'exhaust', label: '4. Układ wydechowy (Rezonans)', icon: '🎺' },
    { id: 'carburetor', label: '5. Gaźnik i Dolot', icon: '🫁' },
    { id: 'cvt', label: '6. Napęd CVT i Przełożenia', icon: '⛓️' }
  ];

  const ENGINES_DB = {
    // =========================================================================
    // 1. MINARELLI HORIZONTAL LC (Aerox, F12, SR50, Dragster 50)
    // =========================================================================
    minarelli_horiz_lc: {
      id: 'minarelli_horiz_lc',
      shortCode: 'mh',
      name: 'Minarelli Horizontal LC (50–86cc)',
      vehicles: 'Yamaha Aerox, Malaguti F12 Phantom, Aprilia SR50 Netscaper/Stealth, Italjet Dragster 50',
      cooling: 'LC (ciecz)',
      scooterMassKg: 94,
      cdA: 0.44, // współczynnik oporu aerodynamicznego * powierzchnia czołowa [m^2]
      wheelCircM: 1.56, // koło 13" (130/60-13)
      finalGearRatio: 13.4, // przełożenie przekładni tylnej OEM
      stockDefaults: {
        crankcase: 'mh_case_stock',
        cylinder: 'mh_cyl_stock50',
        crankshaft: 'mh_crank_stock',
        exhaust: 'mh_exh_stock_rest',
        carburetor: 'mh_carb_12',
        cvt: 'mh_cvt_stock_rest',
        mainJet: 64,
        squishMm: 1.15,
        rollerG: 6.5,
        riderKg: 78
      },
      parts: {
        crankcase: [
          {
            id: 'mh_case_stock',
            name: 'Kartery seryjne Minarelli OEM (bez obróbki)',
            price: 0,
            flowMult: 1.00,
            allowsBigBore: false,
            desc: 'Fabryczne okna przelotowe i seryjna średnica pod tuleję cylindra 50/70cc.'
          },
          {
            id: 'mh_case_porting',
            name: 'Porting + Flow kanałów płuczących pod cylinder 70cc',
            price: 350,
            flowMult: 1.07,
            allowsBigBore: false,
            desc: 'Usunięcie progów odlewniczych i zgranie okien karterów ze skrzynią korbową (+7% przepływu).'
          },
          {
            id: 'mh_case_bigbore_cnc',
            name: 'Rozwiert CNC + spawanie TIG pod Big Bore 86cc / Stroker 44mm',
            price: 850,
            flowMult: 1.13,
            allowsBigBore: true,
            desc: 'Roztoczenie karterów pod stopę cylindra Big Bore i przeciwwagi wału 85–90 mm + pełny flow.'
          }
        ],
        cylinder: [
          {
            id: 'mh_cyl_stock50',
            name: 'Seria OEM 49cc Żeliwo LC',
            cc: 49.2,
            strokeReqMm: 39.2,
            baseHp: 4.9,
            optRpm: 7300,
            maxSafeRpm: 9400,
            minCarbMm: 12,
            optCarbMm: 14,
            optJetDelta: 0,
            optSquishMm: 1.15,
            thermalFragility: 0.75,
            requiresBigBoreCase: false,
            visualTier: 'stock',
            price: 0,
            desc: 'Niezawodny seryjny cylinder żeliwny. Niskie okna wydechowe, spokojny przebieg momentu.'
          },
          {
            id: 'mh_cyl_china70',
            name: 'Chiński zestaw 70cc Żeliwo (WM Motor / Moretti 47mm)',
            cc: 68.0,
            strokeReqMm: 39.2,
            baseHp: 7.4,
            optRpm: 8200,
            maxSafeRpm: 9900,
            minCarbMm: 14,
            optCarbMm: 17.5,
            optJetDelta: 12,
            optSquishMm: 1.00,
            thermalFragility: 1.42,
            requiresBigBoreCase: false,
            visualTier: 'budget',
            price: 179,
            desc: 'Budżetowe żeliwo 47mm z tanim tłokiem o dużej rozszerzalności — łatwo puchnie na ubogiej mieszance!'
          },
          {
            id: 'mh_cyl_dr70',
            name: 'DR Evolution / Top Trophy 70cc Żeliwo Sport',
            cc: 68.8,
            strokeReqMm: 39.2,
            baseHp: 10.1,
            optRpm: 9300,
            maxSafeRpm: 11300,
            minCarbMm: 16,
            optCarbMm: 17.5,
            optJetDelta: 18,
            optSquishMm: 0.88,
            thermalFragility: 0.90,
            requiresBigBoreCase: false,
            visualTier: 'sport',
            price: 589,
            desc: 'Klasyk na ulicę: pancerne włoskie żeliwo z tłokiem Asso, mocny dół i wysoka trwałość.'
          },
          {
            id: 'mh_cyl_airsal70',
            name: 'Airsal T6 Racing 70cc Aluminium Nicasil',
            cc: 69.4,
            strokeReqMm: 39.2,
            baseHp: 12.4,
            optRpm: 10400,
            maxSafeRpm: 12400,
            minCarbMm: 17.5,
            optCarbMm: 19,
            optJetDelta: 24,
            optSquishMm: 0.78,
            thermalFragility: 0.98,
            requiresBigBoreCase: false,
            visualTier: 'midrace',
            price: 739,
            desc: 'Aluminiowy cylinder z dzielonym oknem wydechowym — świetnie oddaje ciepło, lubi wyższe obroty.'
          },
          {
            id: 'mh_cyl_s6_sportpro',
            name: 'Stage6 Sport Pro MKII 70cc Nicasil',
            cc: 69.7,
            strokeReqMm: 39.2,
            baseHp: 14.6,
            optRpm: 11100,
            maxSafeRpm: 13100,
            minCarbMm: 17.5,
            optCarbMm: 21,
            optJetDelta: 30,
            optSquishMm: 0.68,
            thermalFragility: 1.02,
            requiresBigBoreCase: false,
            visualTier: 's6',
            price: 969,
            desc: 'Topowy cylinder klasy Sport/Mid-Race. Wymaga już wzmocnionego wału i dobrego gaźnika 19–21mm.'
          },
          {
            id: 'mh_cyl_polini_evo',
            name: 'Polini Evolution 3 70cc High-End Nicasil',
            cc: 69.9,
            strokeReqMm: 39.2,
            baseHp: 18.8,
            optRpm: 12800,
            maxSafeRpm: 14500,
            minCarbMm: 21,
            optCarbMm: 24,
            optJetDelta: 42,
            optSquishMm: 0.58,
            thermalFragility: 1.12,
            requiresBigBoreCase: false,
            visualTier: 'polini',
            price: 1590,
            desc: 'Wyczynowy High-End 70cc. Budzi się powyżej 10 000 RPM i bez litości mieli seryjne wały oraz paski.'
          },
          {
            id: 'mh_cyl_mhr_team',
            name: 'Malossi MHR Team II 70cc (7-kanałowy, głowica modularna)',
            cc: 69.9,
            strokeReqMm: 39.2,
            baseHp: 19.8,
            optRpm: 13200,
            maxSafeRpm: 14800,
            minCarbMm: 21,
            optCarbMm: 28,
            optJetDelta: 46,
            optSquishMm: 0.55,
            thermalFragility: 1.15,
            requiresBigBoreCase: false,
            visualTier: 'malossi',
            price: 1790,
            desc: 'Torowa legenda 70cc z czerwoną głowicą dzieloną. Wymaga wydechu C16/C21+ i napędu Overrange.'
          },
          {
            id: 'mh_cyl_2fast86',
            name: '2Fast 86cc Big Bore (50mm × skok 44mm — WYMAGA ROZWIERTU)',
            cc: 85.8,
            strokeReqMm: 44.0,
            baseHp: 25.2,
            optRpm: 13600,
            maxSafeRpm: 15400,
            minCarbMm: 24,
            optCarbMm: 28,
            optJetDelta: 60,
            optSquishMm: 0.55,
            thermalFragility: 1.18,
            requiresBigBoreCase: true,
            visualTier: '2fast',
            price: 2390,
            desc: 'Potwór klasy Hyper-Racing z niebieską anodowaną głowicą CNC. Montaż wyłącznie z wałem 44mm i roztoczonym karterem!'
          }
        ],
        crankshaft: [
          {
            id: 'mh_crank_stock',
            name: 'Wał seryjny OEM Minarelli (skok 39.2mm — limit ~10 KM / 10 200 RPM)',
            strokeMm: 39.2,
            maxHp: 10.2,
            maxRpm: 10200,
            requiresBigBoreCase: false,
            price: 0,
            desc: 'Seryjny wał i koszyk igiełkowy. Wytrzymuje serię i łagodne żeliwo 70cc, przy Mid-Race pęka czop lub korba.'
          },
          {
            id: 'mh_crank_top_ng',
            name: 'Top Racing Evolution NG + Łożyska SKF C4 (skok 39.2mm — do 15.5 KM)',
            strokeMm: 39.2,
            maxHp: 15.5,
            maxRpm: 12800,
            requiresBigBoreCase: false,
            price: 459,
            desc: 'Wzmocniony wał z wypełnieniem i posrebrzanym łożyskiem igiełkowym — idealny pod Sport/Mid-Race 70cc.'
          },
          {
            id: 'mh_crank_s6_hpc',
            name: 'Stage6 HPC MKII / Malossi RHQ Pełne przeciwwagi (skok 39.2mm — do 22 KM)',
            strokeMm: 39.2,
            maxHp: 22.5,
            maxRpm: 15200,
            requiresBigBoreCase: false,
            price: 890,
            desc: 'Kuty wał wyczynowy podnoszący kompresję wstępną w skrzyni korbowej. Bezpieczny do 15 000 RPM.'
          },
          {
            id: 'mh_crank_2fast_44',
            name: '2Fast / Stage6 R/T Stroker 44mm korba 90mm (pod Big Bore 86cc — do 30 KM)',
            strokeMm: 44.0,
            maxHp: 30.5,
            maxRpm: 16200,
            requiresBigBoreCase: true,
            price: 1590,
            desc: 'Długoskokowy wał 44mm z kutym korbowodem CNC. Wymaga rozwierconej komory korbowej!'
          }
        ],
        exhaust: [
          {
            id: 'mh_exh_stock_rest',
            name: 'Seria OEM z blokadami (zwężka + ślepa rurka rezonansowa)',
            resMinRpm: 5000,
            resPeakRpm: 6500,
            resMaxRpm: 7700,
            powerMult: 0.76,
            tone: 'muffled',
            visualStyle: 'box',
            price: 0,
            desc: 'Dławi silnik powyżej 7 200 RPM i zatrzymuje gorące spaliny w cylindrze.'
          },
          {
            id: 'mh_exh_sito_plus',
            name: 'Sito Plus / Seria odblokowana Touring',
            resMinRpm: 5900,
            resPeakRpm: 7600,
            resMaxRpm: 9000,
            powerMult: 0.96,
            tone: 'touring',
            visualStyle: 'box',
            price: 379,
            desc: 'Wygląd seryjnego tłumika bez blokad. Świetny pod dyskretne 50cc i DR Evolution 70cc.'
          },
          {
            id: 'mh_exh_yasuni_z',
            name: 'Yasuni Z / Giannelli Extra V2 (50cc & 70cc Sport)',
            resMinRpm: 7400,
            resPeakRpm: 8900,
            resMaxRpm: 10300,
            powerMult: 1.07,
            tone: 'sport',
            visualStyle: 'chamber',
            price: 789,
            desc: 'Dyfuzor uliczny o szybkim wejściu w rezonans — doskonały do seryjnego 50cc oraz lekkich 70cc.'
          },
          {
            id: 'mh_exh_yasuni_r',
            name: 'Yasuni R / Stage6 Pro Replica (70cc Sport & Mid-Race)',
            resMinRpm: 8400,
            resPeakRpm: 10300,
            resMaxRpm: 11900,
            powerMult: 1.15,
            tone: 'crisp',
            visualStyle: 'chamber',
            price: 989,
            desc: 'Najpopularniejszy wydech pod DR70, Airsal T6 i Stage6 Sport Pro. Szerokie pasmo 8 500–11 800 RPM.'
          },
          {
            id: 'mh_exh_yasuni_c16',
            name: 'Yasuni Carrera 16 (C16) Kevlar (Mid-Race & High-End 70cc)',
            resMinRpm: 9900,
            resPeakRpm: 11800,
            resMaxRpm: 13500,
            powerMult: 1.24,
            tone: 'metallic',
            visualStyle: 'race_chamber',
            price: 1350,
            desc: 'Ostry rezonans powyżej 10 000 RPM. Na seryjnym 50cc zrobi ogromną dziurę na starcie, na High-Endzie daje skrzydła!'
          },
          {
            id: 'mh_exh_roost_86',
            name: 'Roost SP1 / Yasuni Carrera 30 (Big Bore 86cc Hyper-Race)',
            resMinRpm: 11300,
            resPeakRpm: 13500,
            resMaxRpm: 15200,
            powerMult: 1.33,
            tone: 'screamer',
            visualStyle: 'race_chamber',
            price: 1990,
            desc: 'Ręcznie spawany stożkowy dyfuzor pod 86cc i MHR Team. Kosmiczna góra przy 13 500 RPM.'
          }
        ],
        carburetor: [
          {
            id: 'mh_carb_12',
            name: 'Dellorto PHVA 12mm OEM + Seryjny airbox',
            sizeMm: 12,
            flowMult: 0.88,
            baseJet: 64,
            price: 0,
            desc: 'Wystarcza wyłącznie do 50cc. Na 70cc nie zapewnia wewnętrznego chłodzenia tłoka mieszanką!'
          },
          {
            id: 'mh_carb_175',
            name: 'Dellorto PHVA 17.5mm + Wkładka gąbkowa Malossi Red Sponge',
            sizeMm: 17.5,
            flowMult: 1.02,
            baseJet: 84,
            price: 329,
            desc: 'Złoty standard na ulicę do 70cc Sport (DR70 / Streetrace): łatwe strojenie i rozsądne spalanie.'
          },
          {
            id: 'mh_carb_19',
            name: 'Dellorto PHBG 19mm Black Edition + Króciec odblokowany',
            sizeMm: 19,
            flowMult: 1.07,
            baseJet: 90,
            price: 439,
            desc: 'Znakomite chłodzenie wewnętrzne i reakcja na gaz w Airsal T6 i Stage6 Sport Pro.'
          },
          {
            id: 'mh_carb_21',
            name: 'Polini CP 21mm / Dellorto PHBG 21mm Racing',
            sizeMm: 21,
            flowMult: 1.12,
            baseJet: 96,
            price: 529,
            desc: 'Lekki, nowoczesny korpus z szybką atomizacją pod mocne Mid-Race i łagodne High-End.'
          },
          {
            id: 'mh_carb_24_pwk',
            name: 'Stage6 R/T PWK 24mm Płaska przepustnica + Powerjet',
            sizeMm: 24,
            flowMult: 1.18,
            baseJet: 112,
            price: 649,
            desc: 'Błyskawiczna odpowiedź na manetkę w Polini Evo i MHR Team.'
          },
          {
            id: 'mh_carb_28_pwk',
            name: 'Keihin / Stage6 R/T PWK 28mm + Zawór membranowy VForce3',
            sizeMm: 28,
            flowMult: 1.25,
            baseJet: 132,
            price: 890,
            desc: 'Pełny przelot dolotowy pod 2Fast 86cc i wyczynowe 70cc High-End.'
          }
        ],
        cvt: [
          {
            id: 'mh_cvt_stock_rest',
            name: 'Seria OEM z tulejką/podkładką blokującą wariator (blokada 45 km/h)',
            maxHp: 8.8,
            maxRpm: 9800,
            hasWasher: true,
            maxRatio: 1.38, // fizycznie blokuje wyjście paska na wariatorze!
            gearScale: 1.00,
            efficiency: 0.77,
            optRollerG: 6.5,
            price: 0,
            desc: 'Podkładka na tulei nie pozwala talerzom wariatora się zejść — skuter wyje i staje na ~47 km/h.'
          },
          {
            id: 'mh_cvt_stock_open',
            name: 'Seria OEM odblokowana (seryjny pasek i dzwon — do 9.5 KM)',
            maxHp: 9.5,
            maxRpm: 10300,
            hasWasher: false,
            maxRatio: 2.18,
            gearScale: 1.00,
            efficiency: 0.83,
            optRollerG: 5.5,
            price: 0,
            desc: 'Zdjęta podkładka wariatora. Powyżej 10 KM seryjny pasek rwie się w strzępy, a dzwon robi się fioletowy!'
          },
          {
            id: 'mh_cvt_multivar',
            name: 'Malossi Multivar 2000 + Pasek X-Kevlar + Sprzęgło Fly + Dzwon WingBell (do 15.5 KM)',
            maxHp: 15.8,
            maxRpm: 12700,
            hasWasher: false,
            maxRatio: 2.38,
            gearScale: 1.05,
            efficiency: 0.89,
            optRollerG: 4.7,
            price: 790,
            desc: 'Kompletny, trwały napęd uliczny trzymający idealne obroty mocy bez uślizgu.'
          },
          {
            id: 'mh_cvt_overrange',
            name: 'Malossi MHR Overrange / Stage6 R/T Oversize + Przełożenia wtórne +18% (do 32 KM)',
            maxHp: 32.0,
            maxRpm: 16000,
            hasWasher: false,
            maxRatio: 2.72,
            gearScale: 1.18,
            efficiency: 0.93,
            optRollerG: 3.7,
            price: 1890,
            desc: 'Powiększone korektory momentu, kevlarowy pasek Oversize i dłuższe przełożenia pod 120–135+ km/h.'
          }
        ]
      }
    },

    // =========================================================================
    // 2. PIAGGIO HI-PER2 PRO LC (Runner 50, NRG, Zip SP, SR50 Factory)
    // =========================================================================
    piaggio_hiper2_lc: {
      id: 'piaggio_hiper2_lc',
      shortCode: 'pg',
      name: 'Piaggio Hi-Per2 Pro LC (50–94cc)',
      vehicles: 'Gilera Runner 50 SP, Piaggio NRG Power DD, Piaggio Zip SP2, Aprilia SR50 R Factory (Piaggio)',
      cooling: 'LC (ciecz)',
      scooterMassKg: 96,
      cdA: 0.43,
      wheelCircM: 1.58,
      finalGearRatio: 13.1,
      stockDefaults: {
        crankcase: 'pg_case_stock',
        cylinder: 'pg_cyl_stock50',
        crankshaft: 'pg_crank_stock',
        exhaust: 'pg_exh_stock_rest',
        carburetor: 'pg_carb_175_rest',
        cvt: 'pg_cvt_stock_rest',
        mainJet: 56,
        squishMm: 1.10,
        rollerG: 6.4,
        riderKg: 78
      },
      parts: {
        crankcase: [
          {
            id: 'pg_case_stock',
            name: 'Kartery seryjne Piaggio Hi-Per2 OEM (najlepszy seryjny flow wśród 50cc)',
            price: 0,
            flowMult: 1.03,
            allowsBigBore: false,
            desc: 'Świetnie zaprojektowany fabryczny dolot centralny Piaggio — o krok przed seryjnym Minarelli.'
          },
          {
            id: 'pg_case_porting',
            name: 'Porting kanałów + wygładzenie skrzyni korbowej Hi-Per2',
            price: 360,
            flowMult: 1.09,
            allowsBigBore: false,
            desc: 'Dopasowanie kanałów płuczących pod cylindry 70cc MHR / Due Plus.'
          },
          {
            id: 'pg_case_bigbore_cnc',
            name: 'Rozwiert CNC karterów Piaggio pod Big Bore 86–94cc (Stroker 44mm)',
            price: 890,
            flowMult: 1.15,
            allowsBigBore: true,
            desc: 'Roztoczenie karterów pod potężne cylindry Polini Big Evolution 94cc i 2Fast.'
          }
        ],
        cylinder: [
          {
            id: 'pg_cyl_stock50',
            name: 'Seria OEM Piaggio 49cc Żeliwo LC',
            cc: 49.4,
            strokeReqMm: 39.3,
            baseHp: 5.3,
            optRpm: 7500,
            maxSafeRpm: 9600,
            minCarbMm: 12,
            optCarbMm: 17.5,
            optJetDelta: 0,
            optSquishMm: 1.10,
            thermalFragility: 0.74,
            requiresBigBoreCase: false,
            visualTier: 'stock',
            price: 0,
            desc: 'Bardzo żwawy seryjny cylinder Piaggio — po samym odblokowaniu potrafi zawstydzić konkurencję.'
          },
          {
            id: 'pg_cyl_china70',
            name: 'Tani zamiennik 70cc Żeliwo 47mm (No-Name)',
            cc: 68.2,
            strokeReqMm: 39.3,
            baseHp: 7.7,
            optRpm: 8300,
            maxSafeRpm: 10000,
            minCarbMm: 14,
            optCarbMm: 17.5,
            optJetDelta: 12,
            optSquishMm: 0.98,
            thermalFragility: 1.40,
            requiresBigBoreCase: false,
            visualTier: 'budget',
            price: 189,
            desc: 'Niska precyzja honowania i puchnący tłok — ostrożnie z dyszą i długim trzymaniem pełnego gazu.'
          },
          {
            id: 'pg_cyl_dueplus',
            name: 'Top Performances Due Plus 70cc („Niebieski Top” — Żeliwo Modular Mid-Race)',
            cc: 69.6,
            strokeReqMm: 39.3,
            baseHp: 13.8,
            optRpm: 10900,
            maxSafeRpm: 12900,
            minCarbMm: 17.5,
            optCarbMm: 21,
            optJetDelta: 26,
            optSquishMm: 0.72,
            thermalFragility: 0.96,
            requiresBigBoreCase: false,
            visualTier: 'polini',
            price: 889,
            desc: 'Kultowe fioletowo-niebieskie żeliwo Mid-Race na Piaggio — osiągi Nicasilu z trwałością żeliwa.'
          },
          {
            id: 'pg_cyl_mhr_rep',
            name: 'Malossi MHR Replica 70cc Nicasil (2-pierścieniowy)',
            cc: 69.8,
            strokeReqMm: 39.3,
            baseHp: 14.9,
            optRpm: 11200,
            maxSafeRpm: 13200,
            minCarbMm: 19,
            optCarbMm: 21,
            optJetDelta: 30,
            optSquishMm: 0.68,
            thermalFragility: 0.98,
            requiresBigBoreCase: false,
            visualTier: 'malossi',
            price: 1090,
            desc: 'Mocarny moment obrotowy i świetna wytrzymałość na codzienne latanie.'
          },
          {
            id: 'pg_cyl_s6_rt70',
            name: 'Stage6 R/T 70cc High-End (zewnętrzne szpilki adaptera)',
            cc: 69.9,
            strokeReqMm: 39.3,
            baseHp: 20.4,
            optRpm: 13300,
            maxSafeRpm: 14900,
            minCarbMm: 21,
            optCarbMm: 28,
            optJetDelta: 46,
            optSquishMm: 0.55,
            thermalFragility: 1.14,
            requiresBigBoreCase: false,
            visualTier: 's6',
            price: 1720,
            desc: 'Czysty torowy High-End bez szpilek przechodzących przez kanał wydechowy.'
          },
          {
            id: 'pg_cyl_bigevo94',
            name: 'Polini Big Evolution 94cc (52mm × skok 44mm — WYMAGA ROZWIERTU)',
            cc: 93.4,
            strokeReqMm: 44.0,
            baseHp: 27.4,
            optRpm: 13700,
            maxSafeRpm: 15400,
            minCarbMm: 24,
            optCarbMm: 28,
            optJetDelta: 64,
            optSquishMm: 0.55,
            thermalFragility: 1.18,
            requiresBigBoreCase: true,
            visualTier: '2fast',
            price: 2450,
            desc: 'Absolutny król sprintów 50->94cc na karterach Piaggio. Wymaga rozwiertu CNC i wału 44mm!'
          }
        ],
        crankshaft: [
          {
            id: 'pg_crank_stock',
            name: 'Wał seryjny OEM Piaggio (skok 39.3mm — do 11.5 KM / 10 600 RPM)',
            strokeMm: 39.3,
            maxHp: 11.5,
            maxRpm: 10600,
            requiresBigBoreCase: false,
            price: 0,
            desc: 'Nieco mocniejszy niż seryjne Minarelli, ale Due Plus lub MHR szybko go ukręcą.'
          },
          {
            id: 'pg_crank_jasil',
            name: 'Top Racing / Jasil High-Tech + Łożyska C4 (skok 39.3mm — do 16.5 KM)',
            strokeMm: 39.3,
            maxHp: 16.5,
            maxRpm: 13000,
            requiresBigBoreCase: false,
            price: 479,
            desc: 'Pewny wybór pod Due Plus 70 i MHR Replica.'
          },
          {
            id: 'pg_crank_mhr_rhq',
            name: 'Malossi RHQ / Stage6 R/T HPC (skok 39.3mm — do 23 KM / 15 500 RPM)',
            strokeMm: 39.3,
            maxHp: 23.5,
            maxRpm: 15500,
            requiresBigBoreCase: false,
            price: 940,
            desc: 'Wyczynowy wał pod Stage6 R/T 70cc i wyścigi torowe.'
          },
          {
            id: 'pg_crank_polini_44',
            name: 'Polini Big Evolution Stroker 44mm korba 85mm (pod 94cc — do 32 KM)',
            strokeMm: 44.0,
            maxHp: 32.0,
            maxRpm: 16200,
            requiresBigBoreCase: true,
            price: 1650,
            desc: 'Dedykowany wał długoskokowy 44mm pod Big Evolution 94cc (wymaga rozwierconych karterów).'
          }
        ],
        exhaust: [
          {
            id: 'pg_exh_stock_rest',
            name: 'Seria Piaggio OEM z katalizatorem i ślepą rurką',
            resMinRpm: 5100,
            resPeakRpm: 6600,
            resMaxRpm: 7900,
            powerMult: 0.77,
            tone: 'muffled',
            visualStyle: 'box',
            price: 0,
            desc: 'Cichy wydech fabryczny z zawirowaniem spalin — trzyma skuter na niskich obrotach.'
          },
          {
            id: 'pg_exh_sp3',
            name: 'LeoVince Touring / SP3 (odblokowany uliczny)',
            resMinRpm: 6300,
            resPeakRpm: 8000,
            resMaxRpm: 9400,
            powerMult: 0.99,
            tone: 'touring',
            visualStyle: 'box',
            price: 489,
            desc: 'Cichy i dyskretny wydech poprawiający elastyczność 50cc i lekkich 70cc.'
          },
          {
            id: 'pg_exh_yasuni_r',
            name: 'Yasuni R Black Edition (Sport / Mid-Race 70cc)',
            resMinRpm: 8500,
            resPeakRpm: 10400,
            resMaxRpm: 12000,
            powerMult: 1.16,
            tone: 'crisp',
            visualStyle: 'chamber',
            price: 1020,
            desc: 'Idealnie zgrany z Due Plus i MHR Replica — mocne przyspieszenie i wysoki Vmax.'
          },
          {
            id: 'pg_exh_yasuni_c16',
            name: 'Yasuni Carrera 16 / Stage6 R1200 (Mid-Race / High-End)',
            resMinRpm: 10000,
            resPeakRpm: 11900,
            resMaxRpm: 13600,
            powerMult: 1.25,
            tone: 'metallic',
            visualStyle: 'race_chamber',
            price: 1390,
            desc: 'Wysokoobrotowy dyfuzor torowy.'
          },
          {
            id: 'pg_exh_bigevo',
            name: 'Polini Big Evolution 94 / Roost Big Bore Exhaust',
            resMinRpm: 11400,
            resPeakRpm: 13600,
            resMaxRpm: 15300,
            powerMult: 1.34,
            tone: 'screamer',
            visualStyle: 'race_chamber',
            price: 2090,
            desc: 'Potężna komora rezonansowa o dużej pojemności pod 94cc.'
          }
        ],
        carburetor: [
          {
            id: 'pg_carb_175_rest',
            name: 'Dellorto PHVA 17.5mm OEM ze złotą blaszką restrykcyjną (efektywne ~12mm)',
            sizeMm: 12.5,
            flowMult: 0.89,
            baseJet: 56,
            price: 0,
            desc: 'Fabrycznie w Piaggio siedzi 17.5mm, ale złota perforowana blaszka od strony filtra dławi go do 12mm i dyszy 53–56!'
          },
          {
            id: 'pg_carb_175_open',
            name: 'Dellorto PHVA 17.5mm OEM Odblokowany (wyjęta blaszka + większa dysza)',
            sizeMm: 17.5,
            flowMult: 1.03,
            baseJet: 72,
            price: 35,
            desc: 'Tani i genialny mod w Piaggio: po wyjęciu złotej blaszki trzeba koniecznie podnieść dyszę z ~56 na ~68–74!'
          },
          {
            id: 'pg_carb_21_phbg',
            name: 'Dellorto PHBG 21mm CS + Filtr gąbkowy Stage6',
            sizeMm: 21,
            flowMult: 1.12,
            baseJet: 96,
            price: 519,
            desc: 'Wzorowe zasilanie pod Due Plus i MHR Replica.'
          },
          {
            id: 'pg_carb_28_pwk',
            name: 'Stage6 R/T PWK 28mm + Króciec prosty + VForce3',
            sizeMm: 28,
            flowMult: 1.25,
            baseJet: 136,
            price: 920,
            desc: 'Krótki, prosty dolot nad tylne koło — maksymalna moc dla R/T 70 i Big Evo 94.'
          }
        ],
        cvt: [
          {
            id: 'pg_cvt_stock_rest',
            name: 'Seria Piaggio Hi-Per2 z podkładką blokującą (45 km/h)',
            maxHp: 9.5,
            maxRpm: 10000,
            hasWasher: true,
            maxRatio: 1.38,
            gearScale: 1.00,
            efficiency: 0.79,
            optRollerG: 6.4,
            price: 0,
            desc: 'Zablokowany skok wariatora — silnik kręci, ale przełożenie stoi w miejscu.'
          },
          {
            id: 'pg_cvt_stock_open',
            name: 'Seria Piaggio Oversize OEM bez blokady (do 11 KM)',
            maxHp: 11.0,
            maxRpm: 10700,
            hasWasher: false,
            maxRatio: 2.26,
            gearScale: 1.00,
            efficiency: 0.85,
            optRollerG: 5.6,
            price: 0,
            desc: 'Fabryczny napęd Piaggio ma większe talerze niż Minarelli, ale powyżej 11 KM pasek i sprzęgło się poddają.'
          },
          {
            id: 'pg_cvt_hi_speed',
            name: 'Polini Hi-Speed + Pasek Kevlar + Sprzęgło 3G For Race (do 17 KM)',
            maxHp: 17.0,
            maxRpm: 13000,
            hasWasher: false,
            maxRatio: 2.44,
            gearScale: 1.06,
            efficiency: 0.90,
            optRollerG: 4.8,
            price: 820,
            desc: 'Błyskawiczny start ze świateł i zero puchnięcia sprzęgła w korkach.'
          },
          {
            id: 'pg_cvt_overrange',
            name: 'Malossi MHR Overrange La Furia Rossa + Przełożenia +20% (do 34 KM)',
            maxHp: 34.0,
            maxRpm: 16200,
            hasWasher: false,
            maxRatio: 2.76,
            gearScale: 1.20,
            efficiency: 0.93,
            optRollerG: 3.6,
            price: 1950,
            desc: 'Pełny torowy napęd z czerwonym korektorem MHR pod moce 20–30 KM.'
          }
        ]
      }
    },

    // =========================================================================
    // 3. PEUGEOT 50 LC / AC (Speedfight 2, Trekker, JetForce, Ludix)
    // =========================================================================
    peugeot_50_lc: {
      id: 'peugeot_50_lc',
      shortCode: 'peu',
      name: 'Peugeot 50 LC/AC (Speedfight 2 / Ludix / JetForce)',
      vehicles: 'Peugeot Speedfight 2 50 LC/AC, Trekker / TKR, Vivacity, JetForce C-Tech, Ludix Blaster',
      cooling: 'LC / AC',
      scooterMassKg: 97,
      cdA: 0.45,
      wheelCircM: 1.54,
      finalGearRatio: 13.7, // Peugeot ma fabrycznie nieco krótsze przełożenia
      stockDefaults: {
        crankcase: 'peu_case_stock',
        cylinder: 'peu_cyl_stock50',
        crankshaft: 'peu_crank_stock',
        exhaust: 'peu_exh_stock_rest',
        carburetor: 'peu_carb_gurtner12',
        cvt: 'peu_cvt_stock_rest',
        mainJet: 58,
        squishMm: 1.20,
        rollerG: 8.0,
        riderKg: 78
      },
      parts: {
        crankcase: [
          {
            id: 'peu_case_stock',
            name: 'Kartery seryjne Peugeot OEM (wąskie gardło dolotu)',
            price: 0,
            flowMult: 0.97,
            allowsBigBore: false,
            desc: 'Seryjne kartery Peugeota mają nieco ciaśniejszy kąt zaworu membranowego.'
          },
          {
            id: 'peu_case_porting',
            name: 'Porting karterów Peugeot + rozfrezowanie komory zaworu membranowego',
            price: 380,
            flowMult: 1.06,
            allowsBigBore: false,
            desc: 'Otwiera drugie życie w Speedfighcie i Ludixie przy cylindrach 70cc.'
          },
          {
            id: 'peu_case_bigbore_cnc',
            name: 'Rozwiert CNC + adapter flanszy pod Big Bore 80–86cc Hybrid',
            price: 980,
            flowMult: 1.13,
            allowsBigBore: true,
            desc: 'Konwersja karterów Peugeota pod wyczynowy cylinder Big Bore i wał Stroker 44mm.'
          }
        ],
        cylinder: [
          {
            id: 'peu_cyl_stock50',
            name: 'Seria OEM Peugeot 49cc LC/AC',
            cc: 49.1,
            strokeReqMm: 39.1,
            baseHp: 4.7,
            optRpm: 7100,
            maxSafeRpm: 9100,
            minCarbMm: 12,
            optCarbMm: 14,
            optJetDelta: 0,
            optSquishMm: 1.20,
            thermalFragility: 0.78,
            requiresBigBoreCase: false,
            visualTier: 'stock',
            price: 0,
            desc: 'Trwały fabryczny cylinder, dobrze ciągnie od dołu.'
          },
          {
            id: 'peu_cyl_naraku70',
            name: 'Budżetowy zestaw 70cc Żeliwo (WM / Moretti Peugeot)',
            cc: 67.8,
            strokeReqMm: 39.1,
            baseHp: 7.1,
            optRpm: 8100,
            maxSafeRpm: 9800,
            minCarbMm: 14,
            optCarbMm: 17.5,
            optJetDelta: 12,
            optSquishMm: 1.02,
            thermalFragility: 1.45,
            requiresBigBoreCase: false,
            visualTier: 'budget',
            price: 199,
            desc: 'Na seryjnym gaźniku Gurtner 12mm zaciera się niemal gwarantowanie po pierwszym długim prostym odcinku!'
          },
          {
            id: 'peu_cyl_malossi_sport70',
            name: 'Malossi Sport 70cc Żeliwo',
            cc: 68.7,
            strokeReqMm: 39.1,
            baseHp: 9.8,
            optRpm: 9100,
            maxSafeRpm: 11100,
            minCarbMm: 16,
            optCarbMm: 17.5,
            optJetDelta: 18,
            optSquishMm: 0.88,
            thermalFragility: 0.88,
            requiresBigBoreCase: false,
            visualTier: 'malossi',
            price: 679,
            desc: 'Najpewniejsze żeliwo do Speedfighta 2 — ogromny moment od startu.'
          },
          {
            id: 'peu_cyl_airsal_t6',
            name: 'Airsal T6 Racing 70cc Nicasil Peugeot LC',
            cc: 69.3,
            strokeReqMm: 39.1,
            baseHp: 12.1,
            optRpm: 10300,
            maxSafeRpm: 12300,
            minCarbMm: 17.5,
            optCarbMm: 19,
            optJetDelta: 24,
            optSquishMm: 0.76,
            thermalFragility: 1.00,
            requiresBigBoreCase: false,
            visualTier: 'midrace',
            price: 759,
            desc: 'Wysokoobrotowy Nicasil w świetnej cenie.'
          },
          {
            id: 'peu_cyl_s6_racing',
            name: 'Stage6 Racing Modular 70cc Nicasil',
            cc: 69.8,
            strokeReqMm: 39.1,
            baseHp: 16.4,
            optRpm: 12000,
            maxSafeRpm: 13800,
            minCarbMm: 19,
            optCarbMm: 24,
            optJetDelta: 36,
            optSquishMm: 0.62,
            thermalFragility: 1.10,
            requiresBigBoreCase: false,
            visualTier: 's6',
            price: 1290,
            desc: 'Najmocniejszy bezpośredni cylinder 70cc na Peugeota.'
          },
          {
            id: 'peu_cyl_hybrid_86',
            name: 'Custom Big Bore 86cc Hybrid CNC (skok 44mm — WYMAGA ROZWIERTU)',
            cc: 85.8,
            strokeReqMm: 44.0,
            baseHp: 23.8,
            optRpm: 13400,
            maxSafeRpm: 15100,
            minCarbMm: 24,
            optCarbMm: 28,
            optJetDelta: 58,
            optSquishMm: 0.56,
            thermalFragility: 1.18,
            requiresBigBoreCase: true,
            visualTier: '2fast',
            price: 2290,
            desc: 'Konwersja sprinterska Big Bore na płycie adaptacyjnej CNC — wymaga roztoczonych karterów i wału 44mm.'
          }
        ],
        crankshaft: [
          {
            id: 'peu_crank_stock',
            name: 'Wał seryjny OEM Peugeot (skok 39.1mm — do 9.8 KM / 10 000 RPM)',
            strokeMm: 39.1,
            maxHp: 9.8,
            maxRpm: 10000,
            requiresBigBoreCase: false,
            price: 0,
            desc: 'Wystarcza do serii i delikatnego Sporta.'
          },
          {
            id: 'peu_crank_doppler',
            name: 'Doppler Endurance + Łożyska SKF C4 (skok 39.1mm — do 17.5 KM)',
            strokeMm: 39.1,
            maxHp: 17.5,
            maxRpm: 13800,
            requiresBigBoreCase: false,
            price: 629,
            desc: 'Francuski klasyk do tuningu Peugeota — wytrzymuje Stage6 Racing bez zająknięcia.'
          },
          {
            id: 'peu_crank_stroker44',
            name: 'Custom / Malossi RHQ Stroker 44mm (pod Big Bore 86cc — do 28 KM)',
            strokeMm: 44.0,
            maxHp: 28.5,
            maxRpm: 15800,
            requiresBigBoreCase: true,
            price: 1590,
            desc: 'Wał 44mm pod konwersję Hybrid Big Bore (wymaga rozwierconych karterów).'
          }
        ],
        exhaust: [
          {
            id: 'peu_exh_stock_rest',
            name: 'Seria Peugeot OEM ze ślepą kiszką rezonansową',
            resMinRpm: 4900,
            resPeakRpm: 6400,
            resMaxRpm: 7600,
            powerMult: 0.75,
            tone: 'muffled',
            visualStyle: 'box',
            price: 0,
            desc: 'Słynna ślepa rurka przy kolanku blokuje obroty na ~6 800 RPM.'
          },
          {
            id: 'peu_exh_tecnigas_nextr',
            name: 'Tecnigas Next-R / LeoVince TT (50cc & 70cc Sport)',
            resMinRpm: 7100,
            resPeakRpm: 8700,
            resMaxRpm: 10100,
            powerMult: 1.06,
            tone: 'sport',
            visualStyle: 'chamber',
            price: 649,
            desc: 'Popularny dyfuzor do Speedfighta — dobry stosunek ceny do osiągów.'
          },
          {
            id: 'peu_exh_yasuni_r',
            name: 'Yasuni R Peugeot (70cc Sport & Mid-Race)',
            resMinRpm: 8300,
            resPeakRpm: 10200,
            resMaxRpm: 11800,
            powerMult: 1.15,
            tone: 'crisp',
            visualStyle: 'chamber',
            price: 1040,
            desc: 'Wyciąga pełnię możliwości z Malossi Sport i Airsal T6.'
          },
          {
            id: 'peu_exh_s6_r1200',
            name: 'Stage6 R1200 / Roost Hybrid Race',
            resMinRpm: 10400,
            resPeakRpm: 12600,
            resMaxRpm: 14600,
            powerMult: 1.29,
            tone: 'screamer',
            visualStyle: 'race_chamber',
            price: 1690,
            desc: 'Wydech wyścigowy pod Stage6 Racing i konwersje 86cc.'
          }
        ],
        carburetor: [
          {
            id: 'peu_carb_gurtner12',
            name: 'Gurtner PY 12mm OEM (trudna regulacja)',
            sizeMm: 12,
            flowMult: 0.87,
            baseJet: 58,
            price: 0,
            desc: 'Seryjny Gurtner z nietypowymi dyszami — wąskie gardło każdego tuningu Peugeota.'
          },
          {
            id: 'peu_carb_175_adapter',
            name: 'Dellorto PHVA 17.5mm + Króciec przejściowy Top Racing',
            sizeMm: 17.5,
            flowMult: 1.02,
            baseJet: 84,
            price: 399,
            desc: 'Konwersja z Gurtnera na normalne Dellorto — wreszcie pełny dostęp do dysz M6!'
          },
          {
            id: 'peu_carb_21_phbg',
            name: 'Dellorto PHBG 21mm + Big Valve Intake Stage6',
            sizeMm: 21,
            flowMult: 1.13,
            baseJet: 98,
            price: 649,
            desc: 'Zestaw z dużym zaworem membranowym omijającym fabryczne zwężenie karterów.'
          },
          {
            id: 'peu_carb_28_pwk',
            name: 'Stage6 R/T PWK 28mm + Big Valve CNC',
            sizeMm: 28,
            flowMult: 1.24,
            baseJet: 132,
            price: 950,
            desc: 'Zestaw sprinterski pod 86cc Hybrid.'
          }
        ],
        cvt: [
          {
            id: 'peu_cvt_stock_rest',
            name: 'Seria Peugeot z tarczą oporową blokującą wariator (45 km/h)',
            maxHp: 8.5,
            maxRpm: 9600,
            hasWasher: true,
            maxRatio: 1.36,
            gearScale: 1.00,
            efficiency: 0.77,
            optRollerG: 8.0,
            price: 0,
            desc: 'Tylna blaszka/tarcza na wariatorze Peugeota fizycznie blokuje wypychanie paska.'
          },
          {
            id: 'peu_cvt_stock_open',
            name: 'Seria Peugeot odblokowana (do 9.5 KM)',
            maxHp: 9.5,
            maxRpm: 10200,
            hasWasher: false,
            maxRatio: 2.14,
            gearScale: 1.00,
            efficiency: 0.82,
            optRollerG: 7.0,
            price: 0,
            desc: 'Seryjny wariator Peugeota używa cięższych rolek 16x13 i ma krótki zakres przełożeń.'
          },
          {
            id: 'peu_cvt_multivar',
            name: 'Stage6 Sport Pro CVT + Pasek Kevlar + Przełożenia Polini +15% (do 16.5 KM)',
            maxHp: 16.8,
            maxRpm: 13000,
            hasWasher: false,
            maxRatio: 2.40,
            gearScale: 1.15,
            efficiency: 0.89,
            optRollerG: 5.8,
            price: 980,
            desc: 'Kluczowy mod w Speedfighcie: dłuższe przełożenia odblokowują realne 100+ km/h!'
          },
          {
            id: 'peu_cvt_overrange',
            name: 'Custom Oversize CVT + Torque Control MKII + Przełożenia +22% (do 30 KM)',
            maxHp: 30.0,
            maxRpm: 15800,
            hasWasher: false,
            maxRatio: 2.70,
            gearScale: 1.22,
            efficiency: 0.92,
            optRollerG: 4.5,
            price: 1850,
            desc: 'Pełny napęd wyścigowy pod moce powyżej 17 KM.'
          }
        ]
      }
    },

    // =========================================================================
    // 4. PIAGGIO BIG BLOCK 125–180cc 2T (Runner 180 FXR, Dragster 180, Typhoon 125)
    // =========================================================================
    piaggio_bigblock_180: {
      id: 'piaggio_bigblock_180',
      shortCode: 'bb',
      name: 'Piaggio Big Block 125–180cc 2T (Runner FXR / Dragster 180)',
      vehicles: 'Gilera Runner 180 FXR / SP, Italjet Dragster 180, Piaggio Hexagon 150/180, Typhoon / Skipper 125 2T',
      cooling: 'LC / AC Big Block',
      scooterMassKg: 118,
      cdA: 0.46,
      wheelCircM: 1.62,
      finalGearRatio: 9.65, // długie przełożenia Big Blocka M07/M08
      stockDefaults: {
        crankcase: 'bb_case_stock',
        cylinder: 'bb_cyl_stock180',
        crankshaft: 'bb_crank_stock52',
        exhaust: 'bb_exh_sm06',
        carburetor: 'bb_carb_mikuni20',
        cvt: 'bb_cvt_stock',
        mainJet: 92,
        squishMm: 1.35,
        rollerG: 12.5,
        riderKg: 78
      },
      parts: {
        crankcase: [
          {
            id: 'bb_case_stock',
            name: 'Kartery seryjne Piaggio M08 Big Block 125/180',
            price: 0,
            flowMult: 1.00,
            allowsBigBore: false,
            desc: 'Legendarny blok 2T dużego formatu — pasuje P&P pod Malossi 172 na skoku 52mm.'
          },
          {
            id: 'bb_case_porting',
            name: 'Porting kanałów M08 + powiększenie wejścia membrany',
            price: 480,
            flowMult: 1.08,
            allowsBigBore: false,
            desc: 'Uwalnia potencjał Malossi 172 przy większych gaźnikach 25–28mm.'
          },
          {
            id: 'bb_case_stroker_cnc',
            name: 'Rozwiert CNC + spawanie TIG pod Stroker 55mm / Big Bore 183–205cc',
            price: 1150,
            flowMult: 1.15,
            allowsBigBore: true,
            desc: 'Roztoczenie skrzyni korbowej pod wał 55mm korba 110mm i wielką membranę VForce.'
          }
        ],
        cylinder: [
          {
            id: 'bb_cyl_stock125',
            name: 'Seria Piaggio 125cc 2T (M07 / Typhoon / Skipper)',
            cc: 123.5,
            strokeReqMm: 52.0,
            baseHp: 13.2,
            optRpm: 7400,
            maxSafeRpm: 9200,
            minCarbMm: 19,
            optCarbMm: 20.5,
            optJetDelta: -6,
            optSquishMm: 1.40,
            thermalFragility: 0.75,
            requiresBigBoreCase: false,
            visualTier: 'stock',
            price: 0,
            desc: 'Łagodna wersja 125cc — świetna baza pod konwersję na 172cc.'
          },
          {
            id: 'bb_cyl_stock180',
            name: 'Seria Gilera 180cc FXR Nicasil (Gilardoni OEM)',
            cc: 175.8,
            strokeReqMm: 52.0,
            baseHp: 19.4,
            optRpm: 7900,
            maxSafeRpm: 9600,
            minCarbMm: 20,
            optCarbMm: 22,
            optJetDelta: 0,
            optSquishMm: 1.35,
            thermalFragility: 0.80,
            requiresBigBoreCase: false,
            visualTier: 'stock',
            price: 0,
            desc: 'Słynny fabryczny dwusuw 180cc podnoszący przednie koło z samego gazu!'
          },
          {
            id: 'bb_cyl_malossi172',
            name: 'Malossi 172cc Nicasil (65mm × 52mm)',
            cc: 172.5,
            strokeReqMm: 52.0,
            baseHp: 21.8,
            optRpm: 8800,
            maxSafeRpm: 10600,
            minCarbMm: 20.5,
            optCarbMm: 25,
            optJetDelta: 14,
            optSquishMm: 1.05,
            thermalFragility: 0.92,
            requiresBigBoreCase: false,
            visualTier: 'malossi',
            price: 1690,
            desc: 'Absolutny klasyk tuningu Big Blocka — dużo ostrzejsze czasy okien niż w seryjnym 180.'
          },
          {
            id: 'bb_cyl_pm_prostreet',
            name: 'Malossi 172 Stage-2 Ported + Głowica CNC MMW / PM Tuning',
            cc: 172.5,
            strokeReqMm: 52.0,
            baseHp: 26.8,
            optRpm: 9400,
            maxSafeRpm: 11200,
            minCarbMm: 25,
            optCarbMm: 28,
            optJetDelta: 24,
            optSquishMm: 0.92,
            thermalFragility: 1.02,
            requiresBigBoreCase: false,
            visualTier: 's6',
            price: 2350,
            desc: 'Poszerzone okno wydechowe i chłodna głowica O-ring CNC o zoptymalizowanym pasie squish.'
          },
          {
            id: 'bb_cyl_183_stroker',
            name: 'Big Bore 183cc Race Ported (Malossi 65mm × Wał 55mm — WYMAGA ROZWIERTU)',
            cc: 182.5,
            strokeReqMm: 55.0,
            baseHp: 31.5,
            optRpm: 10100,
            maxSafeRpm: 11800,
            minCarbMm: 28,
            optCarbMm: 34,
            optJetDelta: 40,
            optSquishMm: 0.88,
            thermalFragility: 1.12,
            requiresBigBoreCase: true,
            visualTier: '2fast',
            price: 2790,
            desc: 'Brutalny moment obrotowy od dołu i ponad 30 KM — wymaga wału 55mm i roztoczonego karteru!'
          }
        ],
        crankshaft: [
          {
            id: 'bb_crank_stock52',
            name: 'Wał seryjny Piaggio 52mm (limit ~22.5 KM / 9 600 RPM)',
            strokeMm: 52.0,
            maxHp: 22.5,
            maxRpm: 9600,
            requiresBigBoreCase: false,
            price: 0,
            desc: 'Przy mocnym Malossi 172 + dyfuzorze potrafi obrócić czopy na prasowaniu!'
          },
          {
            id: 'bb_crank_bgm52',
            name: 'BGM Pro Evolution 52mm Pełne przeciwwagi + Łożyska C4 (do 29 KM)',
            strokeMm: 52.0,
            maxHp: 29.5,
            maxRpm: 11400,
            requiresBigBoreCase: false,
            price: 990,
            desc: 'Kuty wał spawany laserowo na sworzniu — pewniak pod Malossi 172.'
          },
          {
            id: 'bb_crank_stroker55',
            name: 'BGM Pro / Malossi Stroker 55mm korba 110mm (pod 183cc+ — do 40 KM)',
            strokeMm: 55.0,
            maxHp: 40.0,
            maxRpm: 12400,
            requiresBigBoreCase: true,
            price: 1750,
            desc: 'Długoskokowy wał 55mm z dłuższym korbowodem 110mm zmniejszającym nacisk boczny tłoka.'
          }
        ],
        exhaust: [
          {
            id: 'bb_exh_kat',
            name: 'Seria z katalizatorem SM04 (ciężki i gorący)',
            resMinRpm: 5200,
            resPeakRpm: 6900,
            resMaxRpm: 8200,
            powerMult: 0.88,
            tone: 'muffled',
            visualStyle: 'box',
            price: 0,
            desc: 'Zatrzymuje mnóstwo ciepła w głowicy dużego dwusuwu.'
          },
          {
            id: 'bb_exh_sm06',
            name: 'Piaggio SM06 Touring (oryginał Runner 180 bez katalizatora)',
            resMinRpm: 5800,
            resPeakRpm: 7700,
            resMaxRpm: 9100,
            powerMult: 1.00,
            tone: 'touring',
            visualStyle: 'box',
            price: 0,
            desc: 'Kultowy seryjny wydech SM06: cichy, dyskretny i bardzo elastyczny na ulicy.'
          },
          {
            id: 'bb_exh_pm59',
            name: 'PM Tuning PM59 X-Tech Chrom (Street / Malossi 172)',
            resMinRpm: 7200,
            resPeakRpm: 8900,
            resMaxRpm: 10400,
            powerMult: 1.15,
            tone: 'crisp',
            visualStyle: 'chamber',
            price: 1690,
            desc: 'Brytyjska legenda do Runnera 180 — obłędny dźwięk i kopniak w plecy od 7 200 RPM.'
          },
          {
            id: 'bb_exh_jollymoto',
            name: 'JollyMoto / JL Big Bore Corsa 180 (Race)',
            resMinRpm: 8200,
            resPeakRpm: 9900,
            resMaxRpm: 11600,
            powerMult: 1.26,
            tone: 'screamer',
            visualStyle: 'race_chamber',
            price: 2290,
            desc: 'Ręcznie zwijane stożki pod portowane 172/183cc i gaźniki 28–34mm.'
          }
        ],
        carburetor: [
          {
            id: 'bb_carb_mikuni20',
            name: 'Mikuni VM20-317 OEM (Seria 180 FXR)',
            sizeMm: 20.5,
            flowMult: 0.98,
            baseJet: 92,
            price: 0,
            desc: 'Wystarcza do seryjnego 180 i SM06, ale przy dyfuzorze PM59 i Malossi 172 robi się groźnie ubogo!'
          },
          {
            id: 'bb_carb_phbl25',
            name: 'Dellorto PHBL 25mm + Króciec gumowy Malossi 360°',
            sizeMm: 25,
            flowMult: 1.09,
            baseJet: 112,
            price: 690,
            desc: 'Klasyczny, łatwy w regulacji zestaw uliczny pod Malossi 172.'
          },
          {
            id: 'bb_carb_pwk28',
            name: 'Keihin / Polini PWK 28mm + Zawór VForce',
            sizeMm: 28,
            flowMult: 1.17,
            baseJet: 128,
            price: 890,
            desc: 'Agresywna reakcja na gaz — skuter wstaje na koło z 40 km/h.'
          },
          {
            id: 'bb_carb_pwk34',
            name: 'Keihin PWK 34mm Air Striker + Kolektor MMW VForce3',
            sizeMm: 34,
            flowMult: 1.26,
            baseJet: 148,
            price: 1290,
            desc: 'Pełne zasilanie wyścigowe pod Stroker 183cc i JollyMoto.'
          }
        ],
        cvt: [
          {
            id: 'bb_cvt_stock',
            name: 'Seria Piaggio Big Block 180 (pasek OEM — do 22.5 KM)',
            maxHp: 22.5,
            maxRpm: 9500,
            hasWasher: false,
            maxRatio: 2.28,
            gearScale: 1.00,
            efficiency: 0.85,
            optRollerG: 12.5,
            price: 0,
            desc: 'Daje radę w serii, ale przy 25+ KM seryjny pasek rwie się przy gwałtownym starcie.'
          },
          {
            id: 'bb_cvt_multivar_maxi',
            name: 'Malossi Multivar 2000 Maxi + X-Kevlar Belt + Delta Clutch (do 30 KM)',
            maxHp: 30.0,
            maxRpm: 11200,
            hasWasher: false,
            maxRatio: 2.46,
            gearScale: 1.06,
            efficiency: 0.90,
            optRollerG: 10.5,
            price: 1190,
            desc: 'Eliminuje dziurę na starcie Big Blocka i wytrzymuje ostre strzały ze sprzęgła.'
          },
          {
            id: 'bb_cvt_overrange_bb',
            name: 'Malossi Overrange Big Block + Torque Driver + Długie przełożenia Malossi (do 42 KM)',
            maxHp: 42.0,
            maxRpm: 12500,
            hasWasher: false,
            maxRatio: 2.68,
            gearScale: 1.16,
            efficiency: 0.93,
            optRollerG: 9.2,
            price: 2150,
            desc: 'Zestaw pozwalający przekroczyć realne 145–155 km/h na Runnerze/Dragsterze 180!'
          }
        ]
      }
    }
  };

  function getEnginePlatform(engineId) {
    return ENGINES_DB[engineId] || ENGINES_DB.minarelli_horiz_lc;
  }

  function getPartById(engineId, category, partId) {
    const eng = getEnginePlatform(engineId);
    const list = (eng.parts && eng.parts[category]) || [];
    return list.find((p) => p.id === partId) || list[0] || null;
  }

  function createStockSetup(engineId) {
    const eng = getEnginePlatform(engineId);
    return Object.assign({ engineId: eng.id }, eng.stockDefaults);
  }

  return Object.freeze({
    PART_CATEGORIES,
    ENGINES_DB,
    getEnginePlatform,
    getPartById,
    createStockSetup
  });
});
