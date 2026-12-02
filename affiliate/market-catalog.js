/* NAPRAWNIK v5.52 — ETAP 4: Centralny Katalog Części Moto/Skuter i Konfiguracja Partnerów (100% Offline-Ready)
 *
 * INSTRUKCJA PODMIANY LINKÓW PARTNERSKICH (1 MIEJSCE W KODZIE):
 * Po podpisaniu umowy ze sklepem z częściami motocyklowymi (np. GMoto, Mieloch, JackMotors, Larsson, Allegro Polecam):
 * 1) W obiekcie PARTNER_CONFIG poniżej ustaw `status: 'active'`, wklej bazowy adres wyszukiwarki/przekierowania
 *    w `searchUrlTemplate` (np. 'https://sklep-moto.pl/szukaj?q={QUERY}&aff=TWOJ_KOD') lub domenę w `baseAffiliateUrl`,
 * 2) Opcjonalnie wklej bezpośredni link produktu w polu `affiliateUrl` wybranej pozycji w `MARKET_CATALOG_ITEMS`.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  }
  const api = factory();
  if (root) {
    root.NaprawnikMarketCatalog = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function () {
  'use strict';

  // ============================================================================
  // 1. CENTRALNA TABELA KONFIGURACJI PARTNERÓW (PARTNER_CONFIG)
  // ============================================================================
  const PARTNER_CONFIG = {
    tooles: {
      id: 'tooles',
      name: 'Tooles.pl',
      shortBadge: 'Tooles.pl • Narzędzia',
      network: 'WebePartners',
      status: 'active',
      // Live oferty Tooles pobierane są z Workera WebePartners; fallback kieruje do wyszukiwania w Market
      baseAffiliateUrl: '',
      searchUrlTemplate: '',
      affiliateParam: ''
    },
    motolak: {
      id: 'motolak',
      name: 'Motolak',
      shortBadge: 'Motolak • Chemia & Lakiery',
      network: 'WebePartners',
      status: 'active',
      baseAffiliateUrl: 'https://webep1.com/go/37a852f559',
      searchUrlTemplate: 'https://webep1.com/go/37a852f559',
      affiliateParam: ''
    },
    gadzetyrajdowe: {
      id: 'gadzetyrajdowe',
      name: 'Gadżety Rajdowe',
      shortBadge: 'Gadżety Rajdowe',
      network: 'WebePartners',
      status: 'active',
      baseAffiliateUrl: '',
      searchUrlTemplate: '',
      affiliateParam: ''
    },
    // >>> PO PODPISANIU UMOWY ZE SKLEPEM MOTO ZMIEŃ PONIŻSZE 2 LINIE (status -> 'active', searchUrlTemplate -> link z ID afiliacyjnym) <<<
    moto_parts_pl: {
      id: 'moto_parts_pl',
      name: 'Partner Części Moto (Slot)',
      shortBadge: 'Części Moto 1–4 Cyl.',
      network: 'Slot partnerski Moto',
      status: 'awaiting_contract',
      baseAffiliateUrl: '', // <-- WKLEJ TUTAJ BAZOWY LINK PARTNERA MOTO (np. https://partner-moto.pl/)
      searchUrlTemplate: '', // <-- LUB SZABLON WYSZUKIWANIA: 'https://partner-moto.pl/szukaj?q={QUERY}&utm_source=naprawnik&aff=KOD'
      affiliateParam: 'utm_source=naprawnik'
    },
    // >>> PO PODPISANIU UMOWY ZE SKLEPEM SKUTEROWYM / 2T ZMIEŃ PONIŻSZE 2 LINIE <<<
    scooter_tuning_pl: {
      id: 'scooter_tuning_pl',
      name: 'Partner Skutery & 2T/4T (Slot)',
      shortBadge: 'Skutery & Motorowery',
      network: 'Slot partnerski Skuter/2T',
      status: 'awaiting_contract',
      baseAffiliateUrl: '', // <-- WKLEJ TUTAJ BAZOWY LINK PARTNERA SKUTEROWEGO
      searchUrlTemplate: '', // <-- LUB SZABLON WYSZUKIWANIA: 'https://sklep-skuter.pl/search?q={QUERY}&ref=naprawnik'
      affiliateParam: 'ref=naprawnik'
    }
  };

  // ============================================================================
  // 2. SZEŚĆ KATEGORII WARSZTATOWO-MOTOCYKLOWYCH
  // ============================================================================
  const MARKET_CATEGORIES = [
    {
      id: 'engine_2t_4t',
      icon: '🔧',
      name: 'Części silnikowe 2T / 4T',
      shortName: 'Silnik 2T/4T',
      accent: '#f97316',
      desc: 'Cylindry, tłoki, pierścienie, uszczelki głowicy, łożyska i uszczelniacze wału'
    },
    {
      id: 'carb_fuel',
      icon: '🫁',
      name: 'Gaźniki i zasilanie',
      shortName: 'Gaźniki & Paliwo',
      accent: '#eab308',
      desc: 'Gaźniki PHBG/PWK/CVK, zestawy dysz M5/M6, filtry powietrza, króćce i membrany'
    },
    {
      id: 'elec_ignition',
      icon: '⚡',
      name: 'Elektryka i zapłon',
      shortName: 'Elektryka & CDI',
      accent: '#22d3ee',
      desc: 'Statory, impulsatory, moduły CDI, regulatory napięcia, cewki WN, świece i akumulatory'
    },
    {
      id: 'drive_cvt_chain',
      icon: '⚙️',
      name: 'Napęd CVT i łańcuchy',
      shortName: 'CVT & Łańcuchy',
      accent: '#a855f7',
      desc: 'Paski CVT, rolki i wariatory, sprzęgła, zębatki stalowe oraz łańcuchy O-Ring / X-Ring'
    },
    {
      id: 'oils_chem',
      icon: '🛢️',
      name: 'Oleje, smary i chemia',
      shortName: 'Oleje & Chemia',
      accent: '#10b981',
      desc: 'Oleje silnikowe 2T/4T, smary łańcuchowe, zmywacze do hamulców/gaźników, lakiery i zaprawki'
    },
    {
      id: 'tools_diag',
      icon: '🧰',
      name: 'Narzędzia i diagnostyka',
      shortName: 'Narzędzia & Pomiar',
      accent: '#38bdf8',
      desc: 'Multimetry, klucze dynamometryczne Nm, ściągacze magneta, kompresjometry i szczelinomierze'
    }
  ];

  const VEHICLE_TYPES = [
    { id: 'all', label: 'Wszystkie typy', icon: '🏁' },
    { id: 'skuter', label: 'Skuter / Motorower', icon: '🛵' },
    { id: 'moto', label: 'Motocykl 125–1000+', icon: '🏍️' },
    { id: 'uniwersalne', label: 'Uniwersalne / Warsztat', icon: '🔧' }
  ];

  // ============================================================================
  // 3. KATALOG WARSZTATOWY CZĘŚCI MOTO, SKUTEROWYCH, CHEMII I NARZĘDZI
  // Uwaga: Brak zmyślonych linków! Oferty oczekujące na umowę mają `affiliateUrl: null`
  // oraz jawną flagę `needsPartnerLink: true` (automatycznie aktywują się po wpisaniu PARTNER_CONFIG).
  // ============================================================================
  const MARKET_CATALOG_ITEMS = [
    // --- 1. CZĘŚCI SILNIKOWE 2T / 4T ---
    {
      id: 'mp-cyl-minarelli-50',
      title: 'Zestaw cylindra żeliwnego 50 cm³ (tłok + pierścienie + sworzeń 10mm + uszczelki) — Minarelli Horizontal AC/LC',
      partnerId: 'scooter_tuning_pl',
      affiliateUrl: null,
      needsPartnerLink: true,
      category: 'engine_2t_4t',
      vehicleType: 'skuter',
      price: 189.00,
      searchQuery: 'cylinder 50 minarelli horizontal zestaw tlok uszczelki',
      workshopUse: 'Naprawa główna po zatarciu lub spadku kompresji poniżej 6.5 bar w Yamaha Aerox, Neos, Aprilia SR 50 i CPI.'
    },
    {
      id: 'mp-cyl-gy6-80',
      title: 'Cylinder kompletny 4T 139QMB 50/80 cm³ (47mm) + głowica z zaworami + uszczelki MLS',
      partnerId: 'scooter_tuning_pl',
      affiliateUrl: null,
      needsPartnerLink: true,
      category: 'engine_2t_4t',
      vehicleType: 'skuter',
      price: 239.00,
      searchQuery: 'cylinder glowica 139qmb 47mm 80cc gy6 4t zestaw',
      workshopUse: 'Szybka regeneracja góry silnika 4T GY6 po wypaleniu gniazda zaworowego lub zużyciu pierścieni olejowych.'
    },
    {
      id: 'mp-seals-bearings-am6',
      title: 'Komplet łożysk wału korbowego C3/C4 (6204 / 6303) + uszczelniacze FKM Viton — Minarelli AM6 / Derbi D50B0',
      partnerId: 'scooter_tuning_pl',
      affiliateUrl: null,
      needsPartnerLink: true,
      category: 'engine_2t_4t',
      vehicleType: 'skuter',
      price: 119.00,
      searchQuery: 'lozyska walu c4 uszczelniacze viton minarelli am6',
      workshopUse: 'Eliminacja lewego powietrza pod magnetem i zasysania oleju przekładniowego w biegówkach 2T (TZR, RS50, Sendy).'
    },
    {
      id: 'mp-valve-shims-moto',
      title: 'Zestaw płytek zaworowych (Shims 7.48 mm / 9.48 mm) + komplet uszczelnień pokrywy zaworów R2/R4',
      partnerId: 'moto_parts_pl',
      affiliateUrl: null,
      needsPartnerLink: true,
      category: 'engine_2t_4t',
      vehicleType: 'moto',
      price: 165.00,
      searchQuery: 'plytki zaworowe 7.48 zestaw uszczelka pokrywy zaworow motocykl',
      workshopUse: 'Regulacja luzów zaworowych co 24 000 km w motocyklach wielocylindrowych DOHC (CBR, Fazer, Hornet, SV650, ER-6n).'
    },
    {
      id: 'mp-topend-125-4t',
      title: 'Komplet uszczelek Top-End + uszczelniacze trzonków zaworowych FKM (silniki 125 4T: 152FMI / 156FMI / CBF / YBR)',
      partnerId: 'moto_parts_pl',
      affiliateUrl: null,
      needsPartnerLink: true,
      category: 'engine_2t_4t',
      vehicleType: 'moto',
      price: 69.00,
      searchQuery: 'komplet uszczelek gora silnika 125 4t uszczelniacze zaworowe',
      workshopUse: 'Obowiązkowy zestaw przy zdjęciu głowicy, niebieskim dymie po zejściu z obrotów i regulacji rozrządu 125 cm³.'
    },

    // --- 2. GAŹNIKI I ZASILANIE ---
    {
      id: 'mp-carb-phbg-19',
      title: 'Gaźnik sportowo-serwisowy typ PHBG 17.5 / 19 mm (ssanie ręczne/linka) do silników 2T 50–70 cm³',
      partnerId: 'scooter_tuning_pl',
      affiliateUrl: null,
      needsPartnerLink: true,
      category: 'carb_fuel',
      vehicleType: 'skuter',
      price: 159.00,
      searchQuery: 'gaznik phbg 17.5 19mm 2t dellorto typ',
      workshopUse: 'Pewne strojenie składu mieszanki po odblokowaniu 2T lub montażu cylindra 70cc — pełny dostęp do dysz M5 i iglicy.'
    },
    {
      id: 'mp-jets-m5-m6-set',
      title: 'Zestaw dysz głównych gaźnika M5 / M6 (10 szt. w kasetce: rozmiary 70–98 lub 95–118)',
      partnerId: 'scooter_tuning_pl',
      affiliateUrl: null,
      needsPartnerLink: true,
      category: 'carb_fuel',
      vehicleType: 'skuter',
      price: 45.00,
      searchQuery: 'zestaw dysz glownych m5 m6 dellorto pwk gaznik',
      workshopUse: 'Precyzyjne strojenie gaźnika metodą próby świecy (Plug Chop), aby uniknąć zatarcia na ubogiej mieszance.'
    },
    {
      id: 'mp-intake-manifold-reed',
      title: 'Króciec ssący gumowy odporny na E10 + zawór membranowy z listkami karbonowymi 2T',
      partnerId: 'scooter_tuning_pl',
      affiliateUrl: null,
      needsPartnerLink: true,
      category: 'carb_fuel',
      vehicleType: 'skuter',
      price: 78.00,
      searchQuery: 'krociec ssacy zawor membranowy minarelli piaggio 2t',
      workshopUse: 'Naprawa spękanego króćca powodującego falowanie obrotów oraz cofania mieszanki w filtr powietrza.'
    },
    {
      id: 'mp-carb-repair-4cyl',
      title: 'Zestaw naprawczy gaźnika podciśnieniowego CVK / Keihin / Mikuni (membrana + zaworek iglicowy Viton + O-ringi)',
      partnerId: 'moto_parts_pl',
      affiliateUrl: null,
      needsPartnerLink: true,
      category: 'carb_fuel',
      vehicleType: 'moto',
      price: 89.00,
      searchQuery: 'zestaw naprawczy gaznika motocykl zaworek iglicowy membrana',
      workshopUse: 'Usuwa przelewanie paliwa do karteru/oleju i dławienie przy otwarciu przepustnicy przed synchronizacją wakuometrami.'
    },

    // --- 3. ELEKTRYKA I ZAPŁON ---
    {
      id: 'mp-stator-8coil-pickup',
      title: 'Stator iskrownika 8-cewkowy z impulsatorem CKP (GY6 50/125 4T / Minarelli 2T)',
      partnerId: 'scooter_tuning_pl',
      affiliateUrl: null,
      needsPartnerLink: true,
      category: 'elec_ignition',
      vehicleType: 'skuter',
      price: 95.00,
      searchQuery: 'stator iskrownik 8 cewek z impulsatorem gy6 minarelli',
      workshopUse: 'Wymiana przy przerwie impulsatora na gorąco (OL na 200 Ω) lub przebiciu cewki ładowania / HV do masy.'
    },
    {
      id: 'mp-cdi-6pin-unlocked',
      title: 'Moduł zapłonowy CDI 6-pin (kostka 4+2 AC/DC — odblokowany, bez limitera obrotów)',
      partnerId: 'scooter_tuning_pl',
      affiliateUrl: null,
      needsPartnerLink: true,
      category: 'elec_ignition',
      vehicleType: 'skuter',
      price: 49.00,
      searchQuery: 'modul zaplonowy cdi 6 pin 4+2 odblokowany skuter',
      workshopUse: 'Szybka podmiana testowa przy braku iskry oraz odblokowanie elektronicznego kagańca 45 km/h w 4T i 2T.'
    },
    {
      id: 'mp-regulator-4pin-mosfet',
      title: 'Regulator napięcia 4-pin 12V (skutery) / 5-pin 3-fazowy z radiatorem (motocykle 125–650)',
      partnerId: 'moto_parts_pl',
      affiliateUrl: null,
      needsPartnerLink: true,
      category: 'elec_ignition',
      vehicleType: 'uniwersalne',
      price: 115.00,
      searchQuery: 'regulator napiecia 12v motocykl skuter 4 pin 3 fazowy',
      workshopUse: 'Naprawa braku ładowania (<13.2 V) lub groźnego przeładowania akumulatora (>15.0 V DC) palącego żarówki i ECU.'
    },
    {
      id: 'mp-coil-cap-sparkplug',
      title: 'Cewka zapłonowa WN z przewodem silikonowym + wodoszczelna fajka 5 kΩ + świeca NGK (BR8HS / CR7HSA / CR9EH-9)',
      partnerId: 'moto_parts_pl',
      affiliateUrl: null,
      needsPartnerLink: true,
      category: 'elec_ignition',
      vehicleType: 'uniwersalne',
      price: 74.00,
      searchQuery: 'cewka zaplonowa wn fajka ngk 5k swieca zaplonowa motocykl',
      workshopUse: 'Komplet likwidujący gubienie iskry na deszczu i przebicia na wysokich obrotach pod obciążeniem.'
    },
    {
      id: 'mp-battery-agm-12v',
      title: 'Akumulator motocyklowy AGM bezobsługowy 12V (YTX4L-BS / YTX7A-BS / YTX9-BS — wysoki prąd rozruchowy CCA)',
      partnerId: 'moto_parts_pl',
      affiliateUrl: null,
      needsPartnerLink: true,
      category: 'elec_ignition',
      vehicleType: 'uniwersalne',
      price: 129.00,
      searchQuery: 'akumulator motocyklowy agm 12v ytx7a-bs ytx9-bs',
      workshopUse: 'Pewny rozruch elektryczny bez spadku napięcia poniżej 10 V podczas kręcenia rozrusznikiem w systemach EFI.'
    },

    // --- 4. NAPĘD CVT I ŁAŃCUCHY ---
    {
      id: 'mp-cvt-belt-kevlar',
      title: 'Wzmacniany pasek napędowy CVT (Aramid / Kevlar: 669x18x30, 743x20x30 lub 747x16.5 — Minarelli / GY6 / Piaggio)',
      partnerId: 'scooter_tuning_pl',
      affiliateUrl: null,
      needsPartnerLink: true,
      category: 'drive_cvt_chain',
      vehicleType: 'skuter',
      price: 79.00,
      searchQuery: 'pasek napedowy cvt kevlar skuter minarelli gy6',
      workshopUse: 'Przywraca pełną prędkość maksymalną po zwężeniu starego paska o >1.2 mm i likwiduje poślizg przy ruszaniu.'
    },
    {
      id: 'mp-variator-rollers-kit',
      title: 'Wariator kompletny ze ślizgami i tuleją (bez podkładki blokującej) + zestaw rolek testowych 15x12 / 16x13 mm',
      partnerId: 'scooter_tuning_pl',
      affiliateUrl: null,
      needsPartnerLink: true,
      category: 'drive_cvt_chain',
      vehicleType: 'skuter',
      price: 149.00,
      searchQuery: 'wariator kompletny rolki testowe skuter 2t 4t',
      workshopUse: 'Usuwa wyżłobienia talerzy wariatora i pozwala idealnie wystroić obroty przyspieszania bez „muła” pod górę.'
    },
    {
      id: 'mp-chain-sprocket-kit',
      title: 'Zestaw napędowy motocykla: łańcuch wzmocniony X-Ring (428 / 520 / 525) + zębatka zdawcza i tylna stalowa',
      partnerId: 'moto_parts_pl',
      affiliateUrl: null,
      needsPartnerLink: true,
      category: 'drive_cvt_chain',
      vehicleType: 'moto',
      price: 349.00,
      searchQuery: 'zestaw napedowy lancuch x-ring did zebatki 520 525 motocykl',
      workshopUse: 'Wymiana przy nierównomiernie wyciągniętym łańcuchu i wyostrzonych („rekini ząb”) zębatkach szarpiących napędem.'
    },

    // --- 5. OLEJE, SMARY I CHEMIA (w tym aktywne linki WebePartners Motolak!) ---
    {
      id: 'mk-motolak-degreaser-spray',
      title: 'Motolak — Zmywacz warsztatowy / odtłuszczacz antysylikonowy i preparaty do czyszczenia podzespołów',
      partnerId: 'motolak',
      affiliateUrl: 'https://webep1.com/go/37a852f559',
      needsPartnerLink: false,
      category: 'oils_chem',
      vehicleType: 'uniwersalne',
      price: null,
      searchQuery: 'zmywacz odtluszczacz motolak',
      workshopUse: 'Odtłuszczanie karterów przed uszczelnieniem, mycie tarcz hamulcowych, przylgni uszczelek oraz test szczelności dolotu.'
    },
    {
      id: 'mk-motolak-touchup-heatpaint',
      title: 'Motolak — Lakiery zaprawkowe do owiewek, podkłady epoksydowe antykorozyjne na ramę i lakiery żaroodporne wydechu',
      partnerId: 'motolak',
      affiliateUrl: 'https://webep1.com/go/37a852f559',
      needsPartnerLink: false,
      category: 'oils_chem',
      vehicleType: 'uniwersalne',
      price: null,
      searchQuery: 'lakier zaprawkowy zaroodporny podklad epoksydowy motolak',
      workshopUse: 'Renowacja skorodowanych dyfuzorów 2T, kolektorów wydechowych 4T (do 800°C), punktów masy ramy i pękniętych owiewek.'
    },
    {
      id: 'mp-oil-4t-10w40-ma2',
      title: 'Olej silnikowy syntetyczny 4T 10W-40 JASO MA2 (pod mokre sprzęgło, 1L / 4L) + filtr oleju HF',
      partnerId: 'moto_parts_pl',
      affiliateUrl: null,
      needsPartnerLink: true,
      category: 'oils_chem',
      vehicleType: 'moto',
      price: 145.00,
      searchQuery: 'olej 10w40 4t jaso ma2 motocyklowy 4l filtr oleju',
      workshopUse: 'Standardowy serwis olejowy motocykli i skuterów 4T — norma JASO MA2 zapobiega ślizganiu tarcz mokrego sprzęgła.'
    },
    {
      id: 'mp-oil-2t-synth-chainlube',
      title: 'Olej pełny syntetyk 2T Low-Smoke (do dozownika i mieszanki 1:50) + biały smar do łańcucha O/X-Ring',
      partnerId: 'scooter_tuning_pl',
      affiliateUrl: null,
      needsPartnerLink: true,
      category: 'oils_chem',
      vehicleType: 'skuter',
      price: 59.00,
      searchQuery: 'olej 2t syntetyczny skuter cross smar do lancucha',
      workshopUse: 'Chroni gładź cylindra 2T na wysokich obrotach i nie zakleja nagarem zaworu wydechowego ani świecy zapłonowej.'
    },

    // --- 6. NARZĘDZIA I DIAGNOSTYKA ---
    {
      id: 'mp-dmm-truerms-auto',
      title: 'Multimetr cyfrowy warsztatowy TrueRMS (DC/AC V, Ω, Buzzer ciągłości, test diod regulatora, podświetlenie LCD)',
      partnerId: 'tooles',
      affiliateUrl: null,
      needsPartnerLink: false,
      liveSearchFallback: 'multimetr cyfrowy miernik uniwersalny',
      category: 'tools_diag',
      vehicleType: 'uniwersalne',
      price: 89.00,
      searchQuery: 'multimetr cyfrowy miernik napiecia rezystancji',
      workshopUse: 'Podstawowy przyrząd do pomiaru statora (Ω i V AC), impulsatora (~138 Ω), ładowania (14.2 V) i szukania urwanej masy.'
    },
    {
      id: 'mp-torque-wrench-5-25',
      title: 'Klucz dynamometryczny precyzyjny 1/4" (5–25 Nm) oraz 3/8" (20–110 Nm) z certyfikatem kalibracji',
      partnerId: 'tooles',
      affiliateUrl: null,
      needsPartnerLink: false,
      liveSearchFallback: 'klucz dynamometryczny',
      category: 'tools_diag',
      vehicleType: 'uniwersalne',
      price: 159.00,
      searchQuery: 'klucz dynamometryczny 5-25 nm',
      workshopUse: 'Bezpieczne dokręcanie szpilek głowicy, świec M10/M12/M14 i mostków wałków rozrządu w aluminiowych karterach bez zerwania gwintu.'
    },
    {
      id: 'mp-compression-tester-moto',
      title: 'Tester ciśnienia sprężania (kompresjometr benzynowy) z adapterami gwintów świec M10, M12, M14 i M18',
      partnerId: 'tooles',
      affiliateUrl: null,
      needsPartnerLink: false,
      liveSearchFallback: 'miernik ciśnienia sprężania tester kompresji',
      category: 'tools_diag',
      vehicleType: 'uniwersalne',
      price: 119.00,
      searchQuery: 'tester cisnienia sprezania m10 m12 m14 motocykl',
      workshopUse: 'Szybka weryfikacja stanu tłoka/pierścieni i zaworów (próba olejowa 4T oraz diagnostyka spadku kompresji w 2T).'
    },
    {
      id: 'mp-flywheel-puller-buzzetti',
      title: 'Zestaw ściągaczy koła magnesowego (magneta M24x1 / M27x1 lewy / M28x1) + blokada wariatora i kosza sprzęgła',
      partnerId: 'tooles',
      affiliateUrl: null,
      needsPartnerLink: false,
      liveSearchFallback: 'ściągacz',
      category: 'tools_diag',
      vehicleType: 'skuter',
      price: 99.00,
      searchQuery: 'sciagacz kola magnesowego magneta blokada wariatora',
      workshopUse: 'Niezbędny do bezinwazyjnego zdjęcia magneta przy wymianie statora lub uszczelniacza wału bez skrzywienia czopu.'
    },
    {
      id: 'mp-feeler-vacuum-sync',
      title: 'Szczelinomierz listkowy precyzyjny (co 0.02 mm: 0.04–1.00 mm) + zestaw 4 wakuometrów do synchronizacji gaźników/przepustnic',
      partnerId: 'tooles',
      affiliateUrl: null,
      needsPartnerLink: false,
      liveSearchFallback: 'szczelinomierz wakuometr',
      category: 'tools_diag',
      vehicleType: 'moto',
      price: 229.00,
      searchQuery: 'szczelinomierz wakuometry synchronizacja gaznikow',
      workshopUse: 'Kontrola luzów zaworowych w 4T oraz wyrównanie podciśnienia w motocyklach 2-, 3- i 4-cylindrowych.'
    }
  ];

  // Rozwiązywanie docelowego URL dla oferty z uwzględnieniem centralnego PARTNER_CONFIG
  function resolvePartnerOffer(item) {
    if (!item || typeof item !== 'object') return { url: null, isLivePartner: false, partner: null };
    const partner = PARTNER_CONFIG[item.partnerId] || null;

    // 1. Bezpośredni link afiliacyjny wpisany na produkcie (np. Motolak WebePartners lub wklejony link produktu)
    if (typeof item.affiliateUrl === 'string' && /^https:\/\//i.test(item.affiliateUrl.trim())) {
      return { url: item.affiliateUrl.trim(), isLivePartner: true, partner };
    }

    // 2. Jeśli w PARTNER_CONFIG uzupełniono szablon wyszukiwania partnera po podpisaniu umowy
    if (partner && partner.status === 'active') {
      const q = encodeURIComponent(String(item.searchQuery || item.title || '').trim());
      if (partner.searchUrlTemplate && /^https:\/\//i.test(partner.searchUrlTemplate)) {
        const built = partner.searchUrlTemplate.replace(/\{QUERY\}/g, q);
        return { url: built, isLivePartner: true, partner };
      }
      if (partner.baseAffiliateUrl && /^https:\/\//i.test(partner.baseAffiliateUrl)) {
        const sep = partner.baseAffiliateUrl.includes('?') ? '&' : '?';
        const suffix = partner.affiliateParam ? (sep + partner.affiliateParam) : '';
        return { url: partner.baseAffiliateUrl + suffix, isLivePartner: true, partner };
      }
    }

    return { url: null, isLivePartner: false, partner };
  }

  // Klasyfikator ofert spływających na żywo z Workera WebePartners do 6 kategorii warsztatowych
  function classifyLiveProductCategory(rawTitle, rawCategory) {
    const txt = (String(rawTitle || '') + ' ' + String(rawCategory || '')).toLocaleLowerCase('pl');
    if (/(lakier|zaprawk|zmywacz|odtłuszcz|odtluszcz|smar|olej|podkład|podklad|rozcieńcz|rozciencz|płyn|plyn|pasta|polersk|konserwac)/i.test(txt)) {
      return 'oils_chem';
    }
    if (/(gaźnik|gaznik|dysza|dysze|filtr paliwa|filtr powietrza|króciec|krociec|wtrysk|paliw)/i.test(txt)) {
      return 'carb_fuel';
    }
    if (/(stator|iskrownik|cdi|regulator|cewka|świec|swiec|akumulator|prostownik|bezpiecznik|konektor|lutownic|próbnik|probnik)/i.test(txt)) {
      return 'elec_ignition';
    }
    if (/(pasek|wariator|rolki|sprzęgł|sprzegl|łańcuch|lancuch|zębatk|zebatk|zakuwark)/i.test(txt)) {
      return 'drive_cvt_chain';
    }
    if (/(cylinder|tłok|tlok|pierścien|pierscien|uszczelk|zawór|zawor|łożysk|lozysk|głowic|glowic)/i.test(txt)) {
      return 'engine_2t_4t';
    }
    return 'tools_diag';
  }

  function normFold(str) {
    return String(str || '')
      .toLocaleLowerCase('pl')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/ł/g, 'l');
  }

  function filterCatalogItems(items, opts) {
    const o = opts || {};
    const q = normFold(o.query || '').trim();
    const words = q.split(/\s+/).filter(Boolean);
    const cat = String(o.category || '').trim();
    const partnerId = String(o.partnerId || '').trim();
    const vehicleType = String(o.vehicleType || 'all').trim();

    return (items || []).filter((it) => {
      if (cat && it.category !== cat) return false;
      if (partnerId && it.partnerId !== partnerId) return false;
      if (vehicleType && vehicleType !== 'all' && it.vehicleType && it.vehicleType !== vehicleType && it.vehicleType !== 'uniwersalne') {
        return false;
      }
      if (!words.length) return true;
      const partnerName = PARTNER_CONFIG[it.partnerId]?.name || it.program || '';
      const hay = normFold([
        it.title || '',
        it.workshopUse || '',
        it.searchQuery || '',
        it.brand || '',
        partnerName
      ].join(' '));
      return words.every((w) => hay.includes(w));
    });
  }

  return Object.freeze({
    PARTNER_CONFIG,
    MARKET_CATEGORIES,
    VEHICLE_TYPES,
    MARKET_CATALOG_ITEMS,
    resolvePartnerOffer,
    classifyLiveProductCategory,
    filterCatalogItems
  });
});
