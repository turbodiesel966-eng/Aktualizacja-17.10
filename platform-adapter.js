/**
 * NAPRAWNIK — UNIFIED PLATFORM ADAPTER (PWA + ANDROID APK)
 *
 * Ujednolicony interfejs adaptera platformowego:
 * - isNative()
 * - exportFile(blob, fileName, title)
 * - openCheckout(url, purpose)
 * - renderApkCard()
 * - handleBack()
 * - share(data)
 *
 * W środowisku PWA adapter korzysta z natywnych API przeglądarki.
 * W środowisku APK adapter deleguje operacje do mostka Capacitor (100% offline).
 */
(function (global) {
  'use strict';

  function isNative() {
    if (typeof window === 'undefined') return false;
    if (window.__naprawnikNative === true) return true;
    if (window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function') {
      return window.Capacitor.isNativePlatform();
    }
    return false;
  }

  async function exportFile(blob, fileName, title) {
    if (!blob) throw new Error('Brak danych pliku do wyeksportowania.');
    const safeName = String(fileName || 'NAPRAWNIK-dane.json')
      .replace(/[^A-Za-z0-9._-]/g, '_')
      .slice(0, 140);

    // W środowisku natywnym Capacitor Android
    if (isNative()) {
      if (typeof window.__naprawnikNativeExportFile === 'function') {
        return window.__naprawnikNativeExportFile(blob, safeName, title);
      }
      const Filesystem = window.Capacitor?.Plugins?.Filesystem;
      const Share = window.Capacitor?.Plugins?.Share;
      if (Filesystem && Share) {
        const bytes = new Uint8Array(await blob.arrayBuffer());
        let binary = '';
        const chunkSize = 0x8000;
        for (let i = 0; i < bytes.length; i += chunkSize) {
          binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
        }
        const base64 = btoa(binary);
        const saved = await Filesystem.writeFile({
          path: safeName,
          data: base64,
          directory: 'CACHE',
          recursive: true
        });
        await Share.share({
          title: safeName,
          text: title || 'Plik NAPRAWNIK jest gotowy do zapisania.',
          files: [saved.uri],
          dialogTitle: title || 'Zapisz kopię NAPRAWNIKA'
        });
        return true;
      }
    }

    // W środowisku przeglądarkowym / PWA
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = safeName;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      try {
        a.remove();
        URL.revokeObjectURL(url);
      } catch (_) {}
    }, 1000);
    return true;
  }

  async function openCheckout(url, purpose) {
    if (typeof url !== 'string' ||
        !/^https:\/\/(checkout\.stripe\.com|buy\.stripe\.com|billing\.stripe\.com)\//i.test(url)) {
      throw new Error('Odrzucono niebezpieczny adres zewnętrzny płatności.');
    }

    if (isNative() && typeof window.__naprawnikNativeCheckout === 'function') {
      await window.__naprawnikNativeCheckout(url, purpose);
      return;
    }

    if (typeof window !== 'undefined' && window.location) {
      window.location.assign(url);
    }
  }

  function renderApkCard() {
    const releaseSummary =
      '<div style="font-size:11.5px;color:#cbd5e1;line-height:1.45;margin:8px 0 4px;padding:8px 10px;border-radius:10px;background:rgba(9,13,24,0.72);border-left:3px solid #10b981">' +
        '<b style="color:#6ee7b7">Nowości w wydaniu v5.60 (02.12.2026):</b><br>' +
        '• 100% darmowy dostęp promocyjny (odblokowane PRO i WARSZTAT)<br>' +
        '• Interaktywny Stół Probierczy 3D (Elektryka + Multimetr + Test Dymny)<br>' +
        '• Darmowy Lokalny Asystent Offline &amp; 610 modeli (1–4+ cyl.)<br>' +
        '• Nowy Market moto (6 kategorii) i przyspieszone działanie offline' +
      '</div>';
    if (isNative()) {
      return '<div class="diag-card apk-feature-card section-accent-emerald" style="border-color:#10b981">' +
        '<div class="sec-mini-banner emerald"><span>🤖 PAKIET NATYWNY ANDROID v5.60</span><span>100% OFFLINE</span></div>' +
        '<h2 style="color:#34d399">📱 Aplikacja Android (Wersja Warsztatowa Offline)</h2>' +
        '<div class="diag-sub" style="color:#e2e8f0">Zainstalowany pakiet APK v5.60 działa w 100% lokalnie w warsztacie bez konieczności połączenia z internetem. Wszystkie dane diagnostyczne, Stół 3D i moduły są dostępne bez sieci.</div>' +
        releaseSummary +
        '<div class="btn" style="margin-top:10px;margin-bottom:0;border-color:#10b981;background:linear-gradient(135deg,rgba(16,185,129,0.22),rgba(6,95,70,0.45));color:#6ee7b7" onclick="if(window.__naprawnikApkUpdater){window.__naprawnikApkUpdater.openModal(true);}">🔄 Sprawdź / zainstaluj aktualizację APK</div>' +
        '</div>';
    }
    return '<div class="diag-card apk-feature-card section-accent-emerald" style="border-color:#10b981">' +
      '<div class="sec-mini-banner emerald"><span>🤖 INSTALATOR ANDROID APK v5.60</span><span>02.12.2026 • OFFLINE</span></div>' +
      '<h2 style="color:#34d399">📲 Aplikacja Android (APK) — v5.60</h2>' +
      '<div class="diag-sub" style="color:#e2e8f0">Pobierz oficjalny instalator <code>naprawnik-release.apk</code> na telefon Android — działa w 100% offline w warsztacie, w garażu i w terenie bez zasięgu sieci.</div>' +
      releaseSummary +
      '<a class="btn" style="margin-top:10px;margin-bottom:0;border-color:#10b981;background:linear-gradient(135deg,rgba(16,185,129,0.24),rgba(6,95,70,0.48));color:#6ee7b7;text-decoration:none" href="https://naprawnik-download.pages.dev/" target="_blank" rel="noopener noreferrer">📲 Pobierz aplikację Android APK v5.60 ↗</a>' +
      '</div>';
  }

  function handleBack() {
    const screen = typeof document !== 'undefined' ? document.getElementById('screen') : null;
    const inScreenBack = screen?.querySelector('.back, [data-native-back]');
    if (inScreenBack && typeof inScreenBack.click === 'function') {
      inScreenBack.click();
      return true;
    }

    const view = String(global.__naprawnikView || 'home');
    const activeTab = typeof document !== 'undefined' ? document.querySelector('.nav-item.active') : null;
    if (view !== 'home' || (activeTab?.dataset?.nav && activeTab.dataset.nav !== 'home')) {
      if (typeof global.nav === 'function') {
        global.nav('home');
        return true;
      }
    }

    if (isNative()) {
      const App = global.Capacitor?.Plugins?.App;
      if (App && typeof App.exitApp === 'function') {
        void App.exitApp();
        return true;
      }
    }

    if (typeof global.history !== 'undefined' && global.history.length > 1) {
      global.history.back();
      return true;
    }
    return false;
  }

  async function share(data) {
    if (isNative() && global.Capacitor?.Plugins?.Share) {
      return global.Capacitor.Plugins.Share.share(data);
    }
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      return navigator.share(data);
    }
    return false;
  }

  const NaprawnikPlatform = {
    isNative,
    exportFile,
    openCheckout,
    renderApkCard,
    handleBack,
    share
  };

  global.NaprawnikPlatform = NaprawnikPlatform;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = NaprawnikPlatform;
  }
})(typeof window !== 'undefined' ? window : globalThis);
