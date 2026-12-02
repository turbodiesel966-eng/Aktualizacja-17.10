================================================================================
NAPRAWNIK v5.52 — INSTRUKCJA PODMIANY TŁA APLIKACJI ORAZ GŁÓWNEGO LOGO (ZERO KODU)
================================================================================

Aplikacja posiada wbudowane zmienne CSS (--app-bg-image, --app-bg-overlay, --app-logo-main)
oraz automatyczny mechanizm detekcji plików z bezpiecznym fallbackiem.

Aby podmienić tło i logo BEZ edycji kodu HTML/CSS/JS, wrzuć gotowe pliki dokładnie
do tego folderu (assets/brand/) pod poniższymi nazwami:

1. GŁÓWNE TŁO APLIKACJI:
   - Nazwa pliku:    app-bg.webp
   - Ścieżka:        assets/brand/app-bg.webp
   - Zalecany wymiar: 1920 x 1080 px (lub pionowo-uniwersalne 1440 x 2560 px)
   - Format i waga:  WebP (jakość 78–85%, zalecana waga poniżej 350 KB)
   - Uwaga:          Nad grafiką automatycznie nakładana jest przyciemniająca warstwa
                     --app-bg-overlay w CSS, dzięki czemu kafelki i napisy zachowują
                     pełny kontrast (WCAG) nawet przy jasnych detalach tła.

2. GŁÓWNE LOGO / BANER W NAGŁÓWKU:
   - Nazwa pliku:    logo-main.webp
   - Ścieżka:        assets/brand/logo-main.webp
   - Zalecany wymiar: 900 x 260 px (przezroczyste tło alpha, proporcje ok. 3.5 : 1)
   - Format i waga:  WebP z kanałem przezroczystości (lub PNG zapisany jako .webp, < 150 KB)
   - Działanie:      Po wykryciu pliku logo-main.webp aplikacja automatycznie wyświetli
                     nowe logo w głównym banerze Home i Marketu zamiast domyślnego napisu.

3. OPCJONALNA IKONA W GÓRNYM PASKU (TOPBAR):
   - Nazwa pliku:    logo-icon.webp
   - Ścieżka:        assets/brand/logo-icon.webp
   - Zalecany wymiar: 128 x 128 px (kwadrat 1:1, przezroczyste tło)
   - Działanie:      Jeśli brak pliku logo-icon.webp, górny pasek sprawdzi logo-main.webp,
                     a w razie braku obu wyświetli domyślny symbol warsztatowy ⚙️.

UWAGA DLA WERSJI ANDROID APK:
Po wrzuceniu plików do assets/brand/ uruchom jednorazowo:
  npm run mobile:prepare
aby skopiować nowe grafiki również do folderu www/assets/brand/ oraz pamięci offline APK.

