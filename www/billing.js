/* NAPRAWNIK billing bridge — served from the same GitHub Pages project. */
(() => {
  'use strict';
  const STAGING_HOSTS = new Set(['naprawnik-pwa-staging.turbodiesel966.workers.dev']);
  const PRODUCTION_PWA_HOSTS = new Set([
    'turbodiesel966-eng.github.io',
    'naprawnik-download.pages.dev',
    'naprawnik.pl',
    'www.naprawnik.pl'
  ]);
  const STAGING_API = 'https://naprawnik-subscriptions-v2-staging.turbodiesel966.workers.dev';
  const LIVE_API = 'https://naprawnik-subscriptions-live.turbodiesel966.workers.dev';

  function resolveBillingEnvironment() {
    const loc = typeof location !== 'undefined' ? location : null;
    const host = String(loc && loc.hostname || '').toLowerCase();
    const protocol = String(loc && loc.protocol || '').toLowerCase();
    const isCapacitorNative = typeof window !== 'undefined' && (
      window.__naprawnikNative === true ||
      Boolean(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform())
    );
    if (STAGING_HOSTS.has(host)) {
      return { env: 'staging', api: STAGING_API, host };
    }
    if (PRODUCTION_PWA_HOSTS.has(host)) {
      return { env: 'live-pwa', api: LIVE_API, host };
    }
    // Capacitor Android WebView serves the bundled app from https://localhost (or capacitor://localhost).
    // Plain http://localhost in a desktop browser is NOT treated as LIVE unless Capacitor native runtime is active.
    const isNativeOrigin = (host === 'localhost' && (protocol === 'https:' || protocol === 'capacitor:')) ||
      (isCapacitorNative && (host === 'localhost' || host === '127.0.0.1'));
    if (isCapacitorNative || isNativeOrigin) {
      return { env: 'live-apk', api: LIVE_API, host };
    }
    return { env: 'disabled', api: null, host };
  }

  const BILLING_ENV = resolveBillingEnvironment();
  const API = BILLING_ENV.api;
  if (typeof window !== 'undefined' && !Object.prototype.hasOwnProperty.call(window, 'naprawnikGetBillingEnv')) {
    Object.defineProperty(window, 'naprawnikGetBillingEnv', {
      value: () => ({ env: BILLING_ENV.env, api: BILLING_ENV.api, host: BILLING_ENV.host }),
      enumerable: false,
      writable: false,
      configurable: false
    });
  }
  const TOKEN_KEY = 'naprawnik_api_token';
  const ORDER = { amator: 0, pro: 1, warsztat: 2 };
  const NAMES = { amator: 'AMATOR', pro: 'PRO', warsztat: 'WARSZTAT' };
  // Zweryfikowane aktywne ceny subskrypcji LIVE. Aktualizuj je razem z cenami w Stripe.
  const DISPLAY_PRICES = {
    pro: { month: '14,99 zł / miesiąc', year: '149,99 zł / rok (oszczędzasz 29,89 zł)' },
    warsztat: { month: '29 zł / miesiąc', year: '300 zł / rok (oszczędzasz 48 zł)' }
  };
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  function isFreeAccessMode() {
    return Boolean(typeof window !== 'undefined' && window.FREE_ACCESS_MODE === true);
  }
  let verifiedLicenseState = null;
  let adminTierOverride = null;
  let userUsedOneTimePackages = [];
  function applyVerifiedPlan(state) {
    if (state && state.verified === true &&
        Object.prototype.hasOwnProperty.call(ORDER, state.tier) &&
        state.tier !== 'amator' &&
        Number.isFinite(Number(state.exp)) && Number(state.exp) > Date.now()) {
      verifiedLicenseState = { tier: state.tier, exp: Number(state.exp), token: typeof state.token === 'string' ? state.token : '', verified: true, isAdmin: state.isAdmin === true, planUsage: state.planUsage || null };
    } else {
      verifiedLicenseState = null;
      adminTierOverride = null;
    }
    if (state && Array.isArray(state.usedOneTimePackages)) {
      userUsedOneTimePackages = state.usedOneTimePackages;
    }
    if (typeof updatePlanBadge === 'function') updatePlanBadge();
  }
  function clearVerifiedPlan() {
    const hadPaid = !!(verifiedLicenseState && verifiedLicenseState.tier !== 'amator');
    verifiedLicenseState = null;
    adminTierOverride = null;
    userUsedOneTimePackages = [];
    if (typeof updatePlanBadge === 'function') updatePlanBadge();
    if (hadPaid && typeof nav === 'function') nav('home');
  }
  Object.defineProperty(window, 'naprawnikGetVerifiedLicense', {
    value: function() {
      if (isFreeAccessMode()) {
        if (verifiedLicenseState && verifiedLicenseState.isAdmin && adminTierOverride && Object.prototype.hasOwnProperty.call(ORDER, adminTierOverride)) {
          if (adminTierOverride === 'amator') return null;
          return { ...verifiedLicenseState, tier: adminTierOverride };
        }
        return {
          tier: 'warsztat',
          exp: 4102444800000,
          token: tokenGet() || '',
          verified: true,
          isAdmin: Boolean(verifiedLicenseState && verifiedLicenseState.isAdmin),
          freeAccessMode: true
        };
      }
      if (verifiedLicenseState && Number(verifiedLicenseState.exp) <= Date.now()) {
        verifiedLicenseState = null;
        adminTierOverride = null;
      }
      if (!verifiedLicenseState) return null;
      if (verifiedLicenseState.isAdmin && adminTierOverride && Object.prototype.hasOwnProperty.call(ORDER, adminTierOverride)) {
        if (adminTierOverride === 'amator') return null;
        return { ...verifiedLicenseState, tier: adminTierOverride };
      }
      return { ...verifiedLicenseState };
    },
    enumerable: false,
    writable: false,
    configurable: false
  });
  Object.defineProperty(window, 'naprawnikGetAdminPreviewState', {
    value: function() {
      if (!verifiedLicenseState || !verifiedLicenseState.isAdmin || Number(verifiedLicenseState.exp) <= Date.now()) return null;
      const previewTier = (adminTierOverride && Object.prototype.hasOwnProperty.call(ORDER, adminTierOverride)) ? adminTierOverride : 'warsztat';
      return { isAdmin: true, serverTier: 'warsztat', previewTier, isPreviewActive: previewTier !== 'warsztat' };
    },
    enumerable: false,
    writable: false,
    configurable: false
  });
  window.npSetAdminPreviewTier = function(tier) {
    if (!verifiedLicenseState || !verifiedLicenseState.isAdmin) {
      alert('Przełącznik trybu abonamentu jest dostępny wyłącznie na zweryfikowanym koncie właściciela / ADMINA.');
      return;
    }
    if (!Object.prototype.hasOwnProperty.call(ORDER, tier)) return;
    adminTierOverride = tier === 'warsztat' ? null : tier;
    if (typeof updatePlanBadge === 'function') updatePlanBadge();
    const el = document.getElementById('npAdminActiveTierLabel');
    if (el) el.textContent = NAMES[tier] + (tier === 'warsztat' ? ' (Pełny dostęp właściciela — wszystko odblokowane)' : ' (Podgląd widoku planu ' + NAMES[tier] + ')');
  };

  function tokenGet() {
    try { return localStorage.getItem(TOKEN_KEY) || ((JSON.parse(localStorage.getItem('naprawnik_license') || 'null') || {}).token) || ''; }
    catch (_) { return ''; }
  }
  function friendlyError(error, action) {
    const message = String(error && error.message || error || '');
    const status = Number(error && error.status || 0);
    if (message.includes('Płatności są wyłączone dla tej domeny') || message.includes('Nie utworzono nowego konta')) return message;
    if (message.includes('już wcześniej wykorzystany') || message.includes('został już wcześniej wykorzystany')) return message;
    if (status === 401 || /\bunauthorized\b|user not found|invalid token|token expired/i.test(message)) {
      return 'Klucz dostępu został odrzucony lub wygasł. Zaloguj się ponownie albo odzyskaj poprzedni klucz; nie utworzono nowego konta automatycznie.';
    }
    if (status === 403 || /origin not allowed|active subscription for the required plan is needed/i.test(message)) {
      return 'Serwer odmówił dostępu. Sprawdź, czy otwierasz oficjalną aplikację i czy Twój plan obejmuje tę funkcję.';
    }
    if (status === 409 || /active subscription already exists|checkout.*already|different plan is already open|checkout was completed|another checkout session/i.test(message)) {
      if (/active subscription already exists|awaiting payment/i.test(message)) {
        return 'Serwer zgłasza istniejącą albo nieopłaconą subskrypcję na tym koncie (HTTP 409). Odśwież status planu; jeśli to pozostałość po teście, potrzebna jest weryfikacja konta testowego.';
      }
      if (/different plan is already open/i.test(message)) {
        return 'Masz otwartą sesję Stripe dla innego planu. Wróć do tej sesji i ją zakończ albo zamknij; dopiero potem wybierz PRO.';
      }
      if (/checkout is already being prepared|another checkout session is already being prepared/i.test(message)) {
        return 'Poprzednia próba zakupu nadal jest przygotowywana. Odczekaj 30 sekund i spróbuj ponownie.';
      }
      if (/checkout was completed/i.test(message)) {
        return 'Poprzedni zakup został już zakończony. Odśwież status subskrypcji przed rozpoczęciem kolejnego zakupu.';
      }
      return 'Konflikt płatności (HTTP 409): ' + message;
    }
    if (status === 429) return 'Wykonano zbyt wiele prób w krótkim czasie. Odczekaj chwilę i spróbuj ponownie.';
    if (status === 503 || /production service is not enabled|stripe is not configured|price is not configured|checkout return urls/i.test(message)) {
      return 'Płatności są chwilowo niedostępne albo wymagają konfiguracji. Spróbuj ponownie później.';
    }
    if (/failed to fetch|networkerror|load failed|could not reach stripe|network request failed/i.test(message)) {
      return 'Nie udało się połączyć z serwerem płatności. Sprawdź połączenie internetowe i spróbuj ponownie.';
    }
    return 'Nie udało się ' + (action || 'wykonać operacji') + '. Spróbuj ponownie później.';
  }
  function esc(value) {
    if (typeof escapeHtml === 'function') return escapeHtml(String(value == null ? '' : value));
    return String(value == null ? '' : value).replace(/[&<>"]/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[ch]));
  }
  async function api(path, body, method, bearer) {
    if (!API) throw new Error('Płatności są wyłączone dla tej domeny. Otwórz oficjalną aplikację NAPRAWNIK.');
    const token = bearer === undefined ? tokenGet() : bearer;
    const headers = { Accept: 'application/json' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = 'Bearer ' + token;
    const response = await fetch(API + path, {
      method: method || (body === undefined ? 'GET' : 'POST'),
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'omit',
      cache: 'no-store'
    });
    let data = {};
    try { data = await response.json(); } catch (_) {}
    if (!response.ok) {
      const error = new Error(data.error || ('Błąd API płatności: HTTP ' + response.status));
      error.status = response.status;
      throw error;
    }
    return data;
  }
  async function accountEnsure() {
    const token = tokenGet();
    if (token) {
      try {
        await api('/api/me', undefined, 'GET', token);
        localStorage.setItem(TOKEN_KEY, token);
        return token;
      } catch (error) {
        if (error.status !== 401 && !/unauthorized|user not found/i.test(error.message || '')) throw error;
        localStorage.removeItem('naprawnik_license');
        clearVerifiedPlan();
        const createNew = window.confirm('Zapisany klucz dostępu został odrzucony przez serwer. Czy utworzyć NOWE konto? Nowe konto nie odzyska poprzedniego abonamentu. Jeśli masz aktywną lub opłaconą subskrypcję, wybierz Anuluj i odzyskaj poprzedni klucz.');
        if (!createNew) {
          throw new Error('Nie utworzono nowego konta. Zachowaj poprzedni klucz i odzyskaj dostęp do istniejącej subskrypcji.');
        }
        localStorage.removeItem(TOKEN_KEY);
      }
    }
    const user = await api('/api/register', {}, 'POST', '');
    if (!user || !user.token) throw new Error('API nie utworzyło klucza dostępu.');
    localStorage.setItem(TOKEN_KEY, user.token);
    return user.token;
  }
  function savePlan(data, token) {
    const user = data && data.user || {};
    const isAdmin = user.role === 'admin';
    const requestedTier = isAdmin ? 'warsztat' : (Object.prototype.hasOwnProperty.call(ORDER, user.tier) ? user.tier : 'amator');
    const now = Date.now();
    const nowSeconds = now / 1000;
    const subscriptions = Array.isArray(data && data.subscriptions) ? data.subscriptions : [];
    const active = subscriptions.filter(item => {
      if (!item || !Object.prototype.hasOwnProperty.call(ORDER, item.tier) || item.tier === 'amator') return false;
      if (['active', 'trialing'].includes(item.status)) return Number(item.current_period_end || 0) > nowSeconds;
      return item.status === 'past_due' && Number(item.grace_until || 0) > nowSeconds;
    });
    const activeTier = isAdmin ? 'warsztat' : active.reduce((best, item) =>
      ORDER[item.tier] > ORDER[best] ? item.tier : best, 'amator');
    // Expiry must come from the active subscription for the granted tier, not another lower-tier plan.
    const matchingPeriods = active.filter(item => item.tier === requestedTier).map(item =>
      Number(item.status === 'past_due' ? item.grace_until : item.current_period_end)
    ).filter(value => Number.isFinite(value) && value > nowSeconds);
    const ownerDefaultExp = now + 10 * 365 * 24 * 60 * 60 * 1000;
    const expires = isAdmin
      ? (matchingPeriods.length ? Math.max(...matchingPeriods) * 1000 : ownerDefaultExp)
      : (requestedTier === activeTier && matchingPeriods.length ? Math.max(...matchingPeriods) * 1000 : 0);
    // The server's calculated tier and the current subscription tier must agree; mismatches fail closed.
    const tier = isAdmin ? 'warsztat' : (requestedTier !== 'amator' && requestedTier === activeTier && expires > now ? requestedTier : 'amator');
    if (tier === 'amator') {
      localStorage.removeItem('naprawnik_license');
    } else {
      localStorage.setItem('naprawnik_license', JSON.stringify({ token, tier, exp: expires, checkedAt: Date.now(), role: isAdmin ? 'admin' : 'user' }));
    }
    if (token) localStorage.setItem(TOKEN_KEY, token);
    userUsedOneTimePackages = Array.isArray(data && data.usedOneTimePackages) ? data.usedOneTimePackages : [];
    applyVerifiedPlan({ verified: true, tier, exp: expires, token, isAdmin, planUsage: data && data.planUsage, usedOneTimePackages: userUsedOneTimePackages });
    if (typeof updatePlanBadge === 'function') updatePlanBadge();
    return tier;
  }
  async function refresh(silent) {
    const token = tokenGet();
    if (!token) {
      clearVerifiedPlan();
      if (!silent) alert('Nie ma zapisanego klucza dostępu. Wybierz abonament lub wklej klucz z innego urządzenia.');
      return 'amator';
    }
    try {
      const data = await api('/api/me', undefined, 'GET', token);
      return savePlan(data, token);
    } catch (error) {
      clearVerifiedPlan();
      if (error.status === 401 || /unauthorized|user not found/i.test(error.message || '')) {
        localStorage.removeItem('naprawnik_license');
      }
      if (!silent) {
        const message = error.status === 401
          ? 'Klucz dostępu został odrzucony. Nie utworzono nowego konta. Sprawdź zapisany klucz lub odzyskaj poprzedni dostęp.'
          : friendlyError(error, 'sprawdzić abonamentu');
        alert(message);
      }
      return 'amator';
    }
  }
  function isSafeCheckoutUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && ['checkout.stripe.com', 'buy.stripe.com'].includes(url.hostname.toLowerCase());
    } catch (_) {
      return false;
    }
  }
  async function checkoutRequest(tier, interval, token) {
    if (!API) throw new Error('Płatności są wyłączone dla tej domeny. Otwórz oficjalną aplikację NAPRAWNIK.');
    const key = 'np-' + Date.now() + '-' + Math.random().toString(36).slice(2, 12);
    const headers = { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: 'Bearer ' + token, 'Idempotency-Key': key };
    const response = await fetch(API + '/api/checkout', {
      method: 'POST', headers, body: JSON.stringify({ tier, interval }), credentials: 'omit', cache: 'no-store'
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data.error || ('Błąd API płatności: HTTP ' + response.status));
      error.status = response.status;
      throw error;
    }
    return data;
  }
  async function openHostedBillingUrl(url, purpose) {
    if (!isSafeCheckoutUrl(url) && !(typeof url === 'string' && /^https:\/\/billing\.stripe\.com\//i.test(url))) {
      throw new Error('Otrzymano niebezpieczny adres zewnętrzny.');
    }
    if (typeof window !== 'undefined' && window.NaprawnikPlatform && typeof window.NaprawnikPlatform.openCheckout === 'function') {
      await window.NaprawnikPlatform.openCheckout(url, purpose);
      return;
    }
    if (typeof window.__naprawnikNativeCheckout === 'function') {
      await window.__naprawnikNativeCheckout(url, purpose);
      return;
    }
    window.location.assign(url);
  }

  let checkoutInFlight = false;
  function savePreCheckoutState() {
    try {
      const lic = typeof window !== 'undefined' && typeof window.naprawnikGetVerifiedLicense === 'function'
        ? window.naprawnikGetVerifiedLicense()
        : null;
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem('naprawnik_pre_checkout_state', JSON.stringify({
          tier: lic && lic.tier ? lic.tier : 'amator',
          exp: lic && Number.isFinite(Number(lic.exp)) ? Number(lic.exp) : 0,
          ts: Date.now()
        }));
      }
    } catch (_) {}
  }

  async function checkout(tier, interval) {
    if (isFreeAccessMode()) {
      alert('Promocja: wszystkie funkcje PRO i WARSZTAT są obecnie odblokowane za darmo — zakup nie jest wymagany.');
      return;
    }
    if (!['pro', 'warsztat'].includes(tier) || !['month', 'year'].includes(interval)) return;
    if (checkoutInFlight) return;
    checkoutInFlight = true;
    try {
      const token = await accountEnsure();
      const data = await checkoutRequest(tier, interval, token);
      if (!isSafeCheckoutUrl(data.url)) throw new Error('Stripe nie zwrócił bezpiecznego adresu Checkout.');
      savePreCheckoutState();
      await openHostedBillingUrl(data.url, 'subscription');
    } catch (error) {
      if (/active subscription already exists/i.test(error.message || '')) {
        await refresh(true);
        alert('Masz już aktywny abonament. Sprawdź swój plan lub zarządzaj subskrypcją.');
        window.renderPlans();
        return;
      }
      alert(friendlyError(error, 'rozpocząć zakupu'));
    } finally {
      checkoutInFlight = false;
    }
  }

  async function checkoutOneTime(tier, durationDays) {
    if (isFreeAccessMode()) {
      alert('Promocja: wszystkie funkcje PRO i WARSZTAT są obecnie odblokowane za darmo — zakup nie jest wymagany.');
      return;
    }
    if (!['pro', 'warsztat'].includes(tier) || Number(durationDays) !== 7) return;
    if (!API) { alert('Płatności są wyłączone dla tej domeny. Otwórz oficjalną aplikację NAPRAWNIK.'); return; }
    if (checkoutInFlight) return;
    checkoutInFlight = true;
    try {
      const token = await accountEnsure();
      const key = 'np-onetime-' + Date.now() + '-' + Math.random().toString(36).slice(2, 12);
      const response = await fetch(API + '/api/one-time-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: 'Bearer ' + token, 'Idempotency-Key': key },
        body: JSON.stringify({ tier, durationDays: 7 }),
        credentials: 'omit',
        cache: 'no-store'
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const error = new Error(data.error || ('Błąd API płatności: HTTP ' + response.status));
        error.status = response.status;
        throw error;
      }
      if (!isSafeCheckoutUrl(data.url)) throw new Error('Stripe nie zwrócił bezpiecznego adresu Checkout.');
      savePreCheckoutState();
      await openHostedBillingUrl(data.url, 'one-time');
    } catch (error) {
      alert(friendlyError(error, 'rozpocząć zakupu jednorazowego pakietu') + (error.message ? '\n' + error.message : ''));
    } finally {
      checkoutInFlight = false;
    }
  }

  const AFFILIATE_PRO_PACKAGES = [
    { key: 'pro_7d', title: 'NAPRAWNIK PRO - 7 dni', badge: '⚡ PRO · 7 DNI', basePrice: 19, priceGrosze: 1900, durationDays: 7, planTier: 'pro', commissionLabel: '4,56 zł', desc: 'Pełny dostęp PRO na 7 dni — diagnostyka, schematy, kalkulatory i laboratorium.' },
    { key: 'pro_30d', title: 'NAPRAWNIK PRO - 30 dni', badge: '💎 PRO · 30 DNI', basePrice: 39, priceGrosze: 3900, durationDays: 30, planTier: 'pro', commissionLabel: '9,36 zł', desc: 'Pełny dostęp PRO na 30 dni — laboratorium 150 pomiarów, 3 pojazdy, chmura.' },
    { key: 'pro_365d', title: 'NAPRAWNIK PRO - 365 dni (Rok)', badge: '🏆 PRO · 365 DNI', basePrice: 299, priceGrosze: 29900, durationDays: 365, planTier: 'pro', commissionLabel: '71,76 zł', desc: 'Cały rok dostępu PRO — pełny sezon warsztatowy bez ograniczeń czasowych.' },
    { key: 'workshop_7d', title: 'NAPRAWNIK WARSZTAT VIP - 7 dni', badge: '🛠️ WARSZTAT VIP · 7 DNI', basePrice: 39, priceGrosze: 3900, durationDays: 7, planTier: 'warsztat', commissionLabel: '9,36 zł', desc: 'Pełny dostęp WARSZTAT VIP na 7 dni — zlecenia serwisowe, wyceny PDF, magazyn i marża.' },
    { key: 'workshop_30d', title: 'NAPRAWNIK WARSZTAT VIP - 30 dni', badge: '🔥 WARSZTAT VIP · 30 DNI', basePrice: 69, priceGrosze: 6900, durationDays: 30, planTier: 'warsztat', commissionLabel: '16,56 zł', desc: 'Miesiąc pełnego systemu WARSZTAT VIP — do 500 pojazdów, 30 zleceń/mc, podpis klienta PDF.' },
    { key: 'workshop_365d', title: 'NAPRAWNIK WARSZTAT VIP - 365 dni (Rok)', badge: '👑 WARSZTAT VIP · 365 DNI', basePrice: 549, priceGrosze: 54900, durationDays: 365, planTier: 'warsztat', commissionLabel: '131,76 zł', desc: 'Roczny kombajn WARSZTAT VIP (365 dni) — pełna automatyzacja serwisu, flota 500 pojazdów i eksport CSV.' }
  ];
  let currentAffiliatePromoCode = '';
  let currentAffiliateTab = 'pro';
  let cachedWalletState = null;

  function calcAffiliateDiscountedZl(basePrice, code) {
    const clean = String(code || '').trim();
    if (clean.length >= 3) {
      return (basePrice * 0.8).toFixed(2).replace('.', ',') + ' zł';
    }
    return basePrice + ' zł';
  }
  window.npCalcAffiliatePrice = calcAffiliateDiscountedZl;

  function renderAffiliatePackageCard(pkg, hasCode) {
    const finalPriceStr = calcAffiliateDiscountedZl(pkg.basePrice, currentAffiliatePromoCode);
    const baseStr = pkg.basePrice + ' zł';
    const isWarsztat = pkg.planTier === 'warsztat';
    const isPopular = pkg.durationDays === 30;
    const isBestValue = pkg.durationDays === 365;
    const borderCol = isBestValue ? '#f97316' : (isPopular ? '#06b6d4' : (isWarsztat ? '#eab308' : '#334155'));
    const cardBg = isBestValue
      ? 'linear-gradient(160deg,rgba(249,115,22,0.16) 0%,rgba(15,23,42,0.96) 55%,rgba(30,41,59,0.98) 100%)'
      : (isPopular
        ? 'linear-gradient(160deg,rgba(6,182,212,0.14) 0%,rgba(15,23,42,0.96) 55%,rgba(30,41,59,0.98) 100%)'
        : 'linear-gradient(160deg,rgba(30,41,59,0.95) 0%,rgba(15,23,42,0.98) 100%)');
    const cardShadow = isBestValue
      ? '0 0 20px rgba(249,115,22,0.28),inset 0 1px 0 rgba(255,255,255,0.15)'
      : (isPopular ? '0 0 16px rgba(6,182,212,0.22),inset 0 1px 0 rgba(255,255,255,0.12)' : '0 6px 16px rgba(0,0,0,0.45)');
    const highlightRibbon = isBestValue
      ? '<div style="background:linear-gradient(90deg,#f97316,#eab308);color:#0f172a;font-size:10px;font-weight:900;padding:4px 8px;border-radius:999px;letter-spacing:0.4px;margin-bottom:8px;display:inline-block">🔥 NAJBARDZIEJ OPŁACALNY (Prowizja do 132 zł!)</div>'
      : (isPopular
        ? '<div style="background:linear-gradient(90deg,#06b6d4,#10b981);color:#04120a;font-size:10px;font-weight:900;padding:4px 8px;border-radius:999px;letter-spacing:0.5px;margin-bottom:8px;display:inline-block">⭐ POPULARNY</div>'
        : '');
    return '<div class="card" data-aff-card="' + pkg.key + '" style="border:2px solid ' + borderCol + ';background:' + cardBg + ';box-shadow:' + cardShadow + ';margin:0;display:flex;flex-direction:column;justify-content:space-between;border-radius:16px;padding:14px">' +
      '<div>' +
        highlightRibbon +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">' +
          '<span style="font-size:10.5px;font-weight:900;color:#06b6d4;letter-spacing:0.6px">' + esc(pkg.badge) + '</span>' +
          '<span data-aff-discount-pill="' + pkg.key + '" style="display:' + (hasCode ? 'inline-block' : 'none') + ';font-size:10px;background:rgba(16,185,129,0.18);color:#10b981;border:1px solid #10b981;padding:2px 7px;border-radius:999px;font-weight:900">-20% Z KODEM</span>' +
        '</div>' +
        '<h2 style="margin:6px 0 4px;font-size:15px;color:#f8fafc">' + esc(pkg.title) + '</h2>' +
        '<p style="font-size:11.5px;color:#94a3b8;line-height:1.45;margin:0 0 10px">' + esc(pkg.desc) + '</p>' +
      '</div>' +
      '<div>' +
        '<div style="display:flex;align-items:baseline;gap:8px;margin:6px 0 4px">' +
          '<span data-aff-price="' + pkg.key + '" style="font-size:24px;font-weight:900;color:#eab308">' + esc(finalPriceStr) + '</span>' +
          '<span data-aff-old-price="' + pkg.key + '" style="display:' + (hasCode ? 'inline' : 'none') + ';font-size:13px;color:#64748b;text-decoration:line-through">' + esc(baseStr) + '</span>' +
        '</div>' +
        '<div style="font-size:10.5px;color:#10b981;font-weight:700;margin-bottom:8px">💸 Prowizja polecającego (30%): +' + esc(pkg.commissionLabel) + '</div>' +
        '<button type="button" class="btn" data-aff-buy="' + pkg.key + '" style="margin:0;border:1.5px solid ' + (isBestValue ? '#f97316' : (isPopular ? '#06b6d4' : '#eab308')) + ';background:' + (isBestValue ? 'linear-gradient(90deg,rgba(249,115,22,0.22),rgba(234,179,8,0.18))' : 'rgba(15,23,42,0.85)') + ';color:' + (isBestValue ? '#fed7aa' : (isPopular ? '#67e8f9' : '#fde047')) + ';font-weight:900" onclick="window.npStartAffiliateCheckout && window.npStartAffiliateCheckout(\'' + pkg.key + '\')">' +
          '⚡ Wybieram — <span data-aff-btn-price="' + pkg.key + '">' + esc(finalPriceStr) + '</span>' +
        '</button>' +
      '</div>' +
    '</div>';
  }

  window.npSwitchAffiliateTab = function(tabKey) {
    currentAffiliateTab = tabKey === 'warsztat' ? 'warsztat' : 'pro';
    if (typeof document === 'undefined' || !document.getElementById) return;
    const proGrid = document.getElementById('npTabGridPro');
    const warGrid = document.getElementById('npTabGridWarsztat');
    const proBtn = document.getElementById('npTabBtnPro');
    const warBtn = document.getElementById('npTabBtnWarsztat');
    const isPro = currentAffiliateTab === 'pro';
    if (proGrid) proGrid.style.display = isPro ? 'grid' : 'none';
    if (warGrid) warGrid.style.display = isPro ? 'none' : 'grid';
    if (proBtn) {
      proBtn.style.background = isPro ? 'linear-gradient(135deg,#06b6d4,#0284c7)' : '#0f172a';
      proBtn.style.color = isPro ? '#04121d' : '#94a3b8';
      proBtn.style.borderColor = isPro ? '#67e8f9' : '#334155';
      proBtn.style.boxShadow = isPro ? '0 0 16px rgba(6,182,212,0.38)' : 'none';
    }
    if (warBtn) {
      warBtn.style.background = !isPro ? 'linear-gradient(135deg,#f97316,#eab308)' : '#0f172a';
      warBtn.style.color = !isPro ? '#0f172a' : '#94a3b8';
      warBtn.style.borderColor = !isPro ? '#fde047' : '#334155';
      warBtn.style.boxShadow = !isPro ? '0 0 16px rgba(249,115,22,0.38)' : 'none';
    }
  };

  function buildAffiliatePackagesCardHtml(currentTier) {
    const hasCode = String(currentAffiliatePromoCode || '').trim().length >= 3;
    const isProTab = currentAffiliateTab !== 'warsztat';
    const proCardsHtml = AFFILIATE_PRO_PACKAGES
      .filter(pkg => pkg.planTier === 'pro')
      .map(pkg => renderAffiliatePackageCard(pkg, hasCode))
      .join('');
    const workshopCardsHtml = AFFILIATE_PRO_PACKAGES
      .filter(pkg => pkg.planTier === 'warsztat')
      .map(pkg => renderAffiliatePackageCard(pkg, hasCode))
      .join('');

    const bonusNum = cachedWalletState && cachedWalletState.bonusBalance !== undefined && cachedWalletState.bonusBalance !== null
      ? Number(cachedWalletState.bonusBalance)
      : 10.00;
    const cashNum = cachedWalletState && cachedWalletState.walletBalance !== undefined && cachedWalletState.walletBalance !== null
      ? Number(cachedWalletState.walletBalance)
      : 0.00;
    const totalProNum = Number((bonusNum + cashNum).toFixed(2));
    const proBalStr = totalProNum.toFixed(2).replace('.', ',');
    const bonusBalStr = bonusNum.toFixed(2).replace('.', ',');
    const cashBalStr = cashNum.toFixed(2).replace('.', ',');
    const blikPct = Math.min(100, Math.max(0, Math.round((cashNum / 50.00) * 100)));
    const canPayoutBlik = cashNum >= 50.00;
    const refCode = (cachedWalletState && cachedWalletState.refCode)
      || (typeof localStorage !== 'undefined' && localStorage.getItem('naprawnik_ref_code'))
      || 'NAP-START20';

    const walletBentoHtml =
      '<div class="card" style="border:2px solid #10b981;background:linear-gradient(145deg,#0f172a 0%,#1e293b 65%,rgba(16,185,129,0.12) 100%);margin-top:0;margin-bottom:14px;border-radius:18px;padding:15px;box-shadow:0 8px 24px rgba(0,0,0,0.55),0 0 20px rgba(16,185,129,0.18)">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">' +
          '<h2 style="margin:0;color:#10b981;font-size:17px">💼 Portfel / Zarabiaj (30% prowizji + 10 zł na start)</h2>' +
          '<span style="background:linear-gradient(90deg,#10b981,#eab308);color:#04120a;font-size:10.5px;font-weight:900;padding:3px 9px;border-radius:999px">🎁 +10 ZŁ NA START • WYPŁATY BLIK</span>' +
        '</div>' +
        '<p style="font-size:12px;line-height:1.5;color:#cbd5e1;margin:0 0 12px">Zasady programu afiliacyjnego: <b>10 zł bonusu na start</b>, <b>-20% zniżki dla znajomego z kodem</b>, oraz <b>do 132 zł prowizji (30%) z rocznego pakietu WARSZTAT VIP (549 zł) wypłacane na BLIK od 50 zł</b>.</p>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px;margin:10px 0">' +
          '<div class="entry" style="border:2px solid #10b981;background:linear-gradient(160deg,rgba(16,185,129,0.12) 0%,rgba(15,23,42,0.96) 100%);padding:14px;border-radius:14px;margin:0;box-shadow:inset 0 1px 0 rgba(255,255,255,0.1)">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px">' +
              '<span style="font-size:11px;font-weight:900;color:#10b981;text-transform:uppercase;letter-spacing:0.6px">💸 Gotówka do wypłaty BLIK</span>' +
              '<span style="font-size:10px;background:rgba(234,179,8,0.18);color:#eab308;border:1px solid #eab308;padding:2px 7px;border-radius:999px;font-weight:800">PROWIZJA 30%</span>' +
            '</div>' +
            '<div id="npWalletBalanceVal" style="font-size:28px;font-weight:900;color:#10b981;margin:8px 0 4px;text-shadow:0 0 12px rgba(16,185,129,0.35)">' + esc(cashBalStr) + ' zł</div>' +
            '<div style="background:#090d16;border:1px solid #334155;border-radius:999px;height:11px;overflow:hidden;margin:8px 0">' +
              '<div id="npWalletBlikProgressBar" style="width:' + blikPct + '%;height:100%;background:linear-gradient(90deg,#10b981,#eab308);transition:width 0.3s ease"></div>' +
            '</div>' +
            '<small id="npWalletBlikProgressText" style="display:block;color:#94a3b8;line-height:1.4;font-size:11px">Postęp do wypłaty BLIK: ' + esc(cashBalStr) + ' zł / 50,00 zł (' + blikPct + '%) — wypłacie podlega wyłącznie zarobiona prowizja 30% (min. 50,00 zł).</small>' +
            '<div style="margin-top:10px">' +
              '<input id="npBlikPhoneInput" type="tel" inputmode="numeric" maxlength="9" placeholder="9-cyfrowy nr telefonu do BLIK (np. 500600700)" ' + (canPayoutBlik ? '' : 'disabled') + ' style="margin-bottom:6px;opacity:' + (canPayoutBlik ? '1' : '0.55') + ';background:#090d16;border-color:#334155">' +
              '<button type="button" id="npBlikPayoutBtn" class="btn" ' + (canPayoutBlik ? '' : 'disabled') + ' style="margin:0;border-color:' + (canPayoutBlik ? '#10b981' : '#334155') + ';color:' + (canPayoutBlik ? '#10b981' : '#64748b') + ';font-weight:900;opacity:' + (canPayoutBlik ? '1' : '0.55') + ';cursor:' + (canPayoutBlik ? 'pointer' : 'not-allowed') + '" onclick="window.npRequestBlikPayout && window.npRequestBlikPayout()">📲 Wypłać na BLIK</button>' +
            '</div>' +
          '</div>' +
          '<div class="entry" style="border:2px solid #06b6d4;background:linear-gradient(160deg,rgba(6,182,212,0.12) 0%,rgba(15,23,42,0.96) 100%);padding:14px;border-radius:14px;margin:0;box-shadow:inset 0 1px 0 rgba(255,255,255,0.1);display:flex;flex-direction:column;justify-content:space-between">' +
            '<div>' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">' +
                '<span style="font-size:11px;font-weight:900;color:#06b6d4;text-transform:uppercase;letter-spacing:0.6px">🎁 Saldo na pakiety PRO</span>' +
                '<span style="font-size:10px;background:rgba(6,182,212,0.18);color:#67e8f9;border:1px solid #06b6d4;padding:2px 7px;border-radius:999px;font-weight:800">🎁 +10 zł bonusu na start</span>' +
              '</div>' +
              '<div id="npWalletProBalanceVal" style="font-size:28px;font-weight:900;color:#eab308;margin:8px 0 4px;text-shadow:0 0 12px rgba(234,179,8,0.3)">' + esc(proBalStr) + ' zł</div>' +
              '<div style="font-size:11.5px;color:#cbd5e1;margin-bottom:6px">Bonus startowy: <b id="npWalletBonusVal" style="color:#f8fafc">' + esc(bonusBalStr) + ' zł</b> + Prowizje: <b id="npWalletCashSubVal" style="color:#10b981">' + esc(cashBalStr) + ' zł</b></div>' +
              '<small style="display:block;color:#67e8f9;line-height:1.45;font-size:11px">Masz 10 zł bonusu na start! Uzbieraj 39 zł, aby odblokować Miesiąc PRO za darmo</small>' +
            '</div>' +
            '<button type="button" class="btn' + (isFreeAccessMode() ? ' free-mode-hide-paywall' : '') + '" style="border:1.5px solid #06b6d4;background:rgba(6,182,212,0.15);color:#67e8f9;font-weight:900;margin-top:10px;margin-bottom:0" onclick="window.npBuyProFromWallet && window.npBuyProFromWallet()">💎 Odblokuj PRO 30 dni z portfela (39 zł)</button>' +
          '</div>' +
        '</div>' +
        '<div class="entry" style="border:1.5px dashed #eab308;background:linear-gradient(90deg,rgba(234,179,8,0.10),rgba(6,182,212,0.08));padding:12px;border-radius:14px;margin-top:10px">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
            '<div>' +
              '<div style="font-size:10.5px;font-weight:900;color:#eab308;text-transform:uppercase;letter-spacing:0.6px">🎟️ Kupon Warsztatowy (Twój kod polecający)</div>' +
              '<div style="margin-top:3px"><b>Twój kod rabatowy (-20%):</b> <code id="npWalletRefCodeVal" style="color:#67e8f9;font-size:16px;font-weight:900;background:#090d16;padding:3px 9px;border-radius:6px;border:1px solid #06b6d4">' + esc(refCode) + '</code> <span id="npCopyRefCodeToast" style="display:none;color:#10b981;font-weight:900;margin-left:6px">Skopiowano!</span></div>' +
            '</div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
              '<button type="button" class="btn" id="npCopyRefCodeBtn" style="width:auto;margin:0;padding:8px 14px;border-color:#eab308;background:rgba(234,179,8,0.16);color:#fde047;font-weight:900" onclick="window.npCopyAffiliateRefCode && window.npCopyAffiliateRefCode()">📋 Kopiuj mój kod rabatowy (-20%) — +30% dla Ciebie</button>' +
              '<button type="button" class="btn" style="width:auto;margin:0;padding:8px 12px;border-color:#334155;color:#cbd5e1" onclick="window.npLoadWallet && window.npLoadWallet(true)">🔄 Odśwież</button>' +
            '</div>' +
          '</div>' +
          '<div style="margin-top:10px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.1)">' +
            '<div style="font-size:11px;color:#fb923c;font-weight:900;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.5px">📣 Promuj swój kod i zarabiaj BLIK (TikTok • YT Shorts • Wykop • Discord • Telegram • WhatsApp • Fora):</div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
              '<button type="button" class="btn" style="width:auto;margin:0;padding:6px 10px;font-size:11.5px;border-color:#f97316;color:#fb923c" onclick="window.npSharePromoChannel && window.npSharePromoChannel(\'tiktok\')">🎬 TikTok / YT Shorts (Skrypt + Opis)</button>' +
              '<button type="button" class="btn" style="width:auto;margin:0;padding:6px 10px;font-size:11.5px;border-color:#06b6d4;color:#67e8f9" onclick="window.npGenerateTikTokPromoCard && window.npGenerateTikTokPromoCard()">📱 Karta 9:16 TikTok/Shorts (PNG)</button>' +
              '<button type="button" class="btn" style="width:auto;margin:0;padding:6px 10px;font-size:11.5px;border-color:#38bdf8;color:#38bdf8" onclick="window.npSharePromoChannel && window.npSharePromoChannel(\'wykop\')">💬 Wykop (#motocykle)</button>' +
              '<button type="button" class="btn" style="width:auto;margin:0;padding:6px 10px;font-size:11.5px;border-color:#a855f7;color:#c084fc" onclick="window.npSharePromoChannel && window.npSharePromoChannel(\'discord\')">👾 Discord / Telegram</button>' +
              '<button type="button" class="btn" style="width:auto;margin:0;padding:6px 10px;font-size:11.5px;border-color:#eab308;color:#fde047" onclick="window.npSharePromoChannel && window.npSharePromoChannel(\'forum\')">🛠️ Reddit / Fora 2T/4T/ATV</button>' +
              '<button type="button" class="btn" style="width:auto;margin:0;padding:6px 10px;font-size:11.5px;border-color:#10b981;color:#34d399" onclick="window.npSharePromoChannel && window.npSharePromoChannel(\'whatsapp\')">📲 WhatsApp / SMS</button>' +
            '</div>' +
          '</div>' +
          '<div style="margin-top:10px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.1)">' +
            '<label for="npAffiliatePromoInput" style="font-size:11px;color:#67e8f9;font-weight:800;display:block;margin-bottom:4px">🏷️ Masz kod rabatowy od znajomego? Wpisz tutaj (-20% na wszystkie 6 pakietów):</label>' +
            '<input id="npAffiliatePromoInput" placeholder="Wpisz kod rabatowy (np. NAP-XXXXXX)" value="' + esc(currentAffiliatePromoCode) + '" oninput="window.npUpdateAffiliatePromoUI && window.npUpdateAffiliatePromoUI(this.value)" style="background:#090d16;border-color:#06b6d4;margin-bottom:4px">' +
            '<small id="npAffiliatePromoStatus" style="color:' + (hasCode ? '#10b981' : '#94a3b8') + ';display:block">' +
              (hasCode ? '✅ Aktywowano rabat -20%! Ceny PRO: 15,20 zł / 31,20 zł / 239,20 zł • WARSZTAT VIP: 31,20 zł / 55,20 zł / 439,20 zł.' : 'Wpisz kod polecający, aby obniżyć ceny wszystkich 6 pakietów o 20% (PRO: 19→15,20 zł, 39→31,20 zł, 299→239,20 zł | WARSZTAT VIP: 39→31,20 zł, 69→55,20 zł, 549→439,20 zł).') +
            '</small>' +
          '</div>' +
        '</div>' +
      '</div>';

    const pricingTabsHtml =
      '<div id="npFreeHidePricingTabs" class="card' + (isFreeAccessMode() ? ' free-mode-hide-paywall' : '') + '" style="border:2px solid #334155;background:linear-gradient(160deg,#0f172a 0%,#1e293b 100%);border-radius:18px;padding:15px;margin-bottom:12px">' +
        '<h2 style="margin:0 0 4px;color:#f8fafc">🚀 Wybierz Pakiet: PRO lub WARSZTAT VIP (7 / 30 / 365 dni)</h2>' +
        '<p style="font-size:12px;color:#94a3b8;margin:0 0 12px">Przełącz linię pakietów poniżej. Wszystkie ceny reagują na żywo na wpisany wyżej kod rabatowy (-20%).</p>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;margin-bottom:14px">' +
          '<button type="button" id="npTabBtnPro" onclick="window.npSwitchAffiliateTab && window.npSwitchAffiliateTab(\'pro\')" style="padding:11px 14px;border-radius:12px;font-size:13px;font-weight:900;cursor:pointer;border:2px solid ' + (isProTab ? '#67e8f9' : '#334155') + ';background:' + (isProTab ? 'linear-gradient(135deg,#06b6d4,#0284c7)' : '#0f172a') + ';color:' + (isProTab ? '#04121d' : '#94a3b8') + ';box-shadow:' + (isProTab ? '0 0 16px rgba(6,182,212,0.38)' : 'none') + ';transition:all 0.2s ease">💎 PAKIETY PRO (Dla Ciebie)</button>' +
          '<button type="button" id="npTabBtnWarsztat" onclick="window.npSwitchAffiliateTab && window.npSwitchAffiliateTab(\'warsztat\')" style="padding:11px 14px;border-radius:12px;font-size:13px;font-weight:900;cursor:pointer;border:2px solid ' + (!isProTab ? '#fde047' : '#334155') + ';background:' + (!isProTab ? 'linear-gradient(135deg,#f97316,#eab308)' : '#0f172a') + ';color:' + (!isProTab ? '#0f172a' : '#94a3b8') + ';box-shadow:' + (!isProTab ? '0 0 16px rgba(249,115,22,0.38)' : 'none') + ';transition:all 0.2s ease">🛠️ WARSZTAT VIP (Dla Mechaników)</button>' +
        '</div>' +
        '<div id="npTabGridPro" style="display:' + (isProTab ? 'grid' : 'none') + ';grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px">' +
          proCardsHtml +
        '</div>' +
        '<div id="npTabGridWarsztat" style="display:' + (!isProTab ? 'grid' : 'none') + ';grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px">' +
          workshopCardsHtml +
        '</div>' +
      '</div>';

    return '<div id="npAffiliateSection">' + walletBentoHtml + pricingTabsHtml + '</div>';
  }

  window.npCopyAffiliateRefCode = async function() {
    let code = (cachedWalletState && cachedWalletState.refCode)
      || (typeof document !== 'undefined' && document.getElementById && document.getElementById('npWalletRefCodeVal') ? document.getElementById('npWalletRefCodeVal').textContent.trim() : '')
      || (typeof localStorage !== 'undefined' && localStorage.getItem('naprawnik_ref_code'))
      || '';
    if ((!code || code === '—' || code === 'NAP-START20') && API) {
      const loaded = await window.npLoadWallet(false);
      if (loaded && loaded.refCode) code = loaded.refCode;
    }
    if (!code || code === '—') code = 'NAP-START20';
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(code);
      }
    } catch (_) {}
    const toastEl = typeof document !== 'undefined' && document.getElementById ? document.getElementById('npCopyRefCodeToast') : null;
    if (toastEl) {
      toastEl.textContent = 'Skopiowano!';
      toastEl.style.display = 'inline';
      setTimeout(() => { toastEl.style.display = 'none'; }, 2600);
    }
    const btnEl = typeof document !== 'undefined' && document.getElementById ? document.getElementById('npCopyRefCodeBtn') : null;
    if (btnEl) {
      const orig = btnEl.textContent;
      btnEl.textContent = '✅ Skopiowano! (' + code + ')';
      setTimeout(() => { btnEl.textContent = orig; }, 2200);
    }
    return code;
  };

  window.npUpdateAffiliatePromoUI = function(rawValue) {
    currentAffiliatePromoCode = String(rawValue || '').trim().toUpperCase();
    const hasCode = currentAffiliatePromoCode.length >= 3;
    if (typeof document === 'undefined' || !document.querySelectorAll) return;
    AFFILIATE_PRO_PACKAGES.forEach(pkg => {
      const priceText = calcAffiliateDiscountedZl(pkg.basePrice, currentAffiliatePromoCode);
      const priceEl = document.querySelector('[data-aff-price="' + pkg.key + '"]');
      if (priceEl) priceEl.textContent = priceText;
      const btnPriceEl = document.querySelector('[data-aff-btn-price="' + pkg.key + '"]');
      if (btnPriceEl) btnPriceEl.textContent = priceText;
      const oldPriceEl = document.querySelector('[data-aff-old-price="' + pkg.key + '"]');
      if (oldPriceEl) oldPriceEl.style.display = hasCode ? 'inline' : 'none';
      const pillEl = document.querySelector('[data-aff-discount-pill="' + pkg.key + '"]');
      if (pillEl) pillEl.style.display = hasCode ? 'inline-block' : 'none';
    });
    const statusEl = document.getElementById ? document.getElementById('npAffiliatePromoStatus') : null;
    if (statusEl) {
      statusEl.style.color = hasCode ? '#00f57a' : 'var(--dim)';
      statusEl.textContent = hasCode
        ? '✅ Aktywowano rabat -20%! Ceny PRO: 15,20 zł / 31,20 zł / 239,20 zł • WARSZTAT VIP: 31,20 zł / 55,20 zł / 439,20 zł.'
        : 'Wpisz kod polecający, aby obniżyć ceny wszystkich 6 pakietów o 20% (PRO: 19→15,20 zł, 39→31,20 zł, 299→239,20 zł | WARSZTAT VIP: 39→31,20 zł, 69→55,20 zł, 549→439,20 zł).';
    }
  };

  window.npStartAffiliateCheckout = async function(planKey, customPromoCode) {
    if (isFreeAccessMode()) {
      alert('Promocja: wszystkie funkcje PRO i WARSZTAT są obecnie odblokowane za darmo — zakup nie jest wymagany.');
      return;
    }
    if (!['pro_7d', 'pro_30d', 'pro_365d', 'workshop_7d', 'workshop_30d', 'workshop_365d', 'weekend', 'month', 'year', 'workshop'].includes(planKey)) return;
    if (!API) { alert('Płatności są wyłączone dla tej domeny. Otwórz oficjalną aplikację NAPRAWNIK.'); return; }
    if (checkoutInFlight) return;
    checkoutInFlight = true;
    try {
      const token = await accountEnsure();
      const inputEl = typeof document !== 'undefined' && document.getElementById ? document.getElementById('npAffiliatePromoInput') : null;
      const promoCode = String(customPromoCode !== undefined ? customPromoCode : (inputEl ? inputEl.value : currentAffiliatePromoCode) || '').trim().toUpperCase();
      const key = 'np-aff-' + Date.now() + '-' + Math.random().toString(36).slice(2, 12);
      const response = await fetch(API + '/api/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: 'Bearer ' + token, 'Idempotency-Key': key },
        body: JSON.stringify({ plan: planKey, promoCode }),
        credentials: 'omit',
        cache: 'no-store'
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const error = new Error(data.error || ('Błąd API płatności: HTTP ' + response.status));
        error.status = response.status;
        throw error;
      }
      if (!isSafeCheckoutUrl(data.url)) throw new Error('Stripe nie zwrócił bezpiecznego adresu Checkout.');
      savePreCheckoutState();
      await openHostedBillingUrl(data.url, 'affiliate-plan');
    } catch (error) {
      alert(friendlyError(error, 'rozpocząć zakupu pakietu PRO'));
    } finally {
      checkoutInFlight = false;
    }
  };

  function syncWalletDomFromState(data) {
    if (!data || typeof document === 'undefined' || !document.getElementById) return;
    const bonusNum = data.bonusBalance !== undefined && data.bonusBalance !== null ? Number(data.bonusBalance) : 10.00;
    const cashNum = Number(data.walletBalance || 0);
    const totalProNum = Number((bonusNum + cashNum).toFixed(2));
    const blikPct = Math.min(100, Math.max(0, Math.round((cashNum / 50.00) * 100)));
    const canPayoutBlik = cashNum >= 50.00;

    const proEl = document.getElementById('npWalletProBalanceVal');
    if (proEl) proEl.textContent = totalProNum.toFixed(2).replace('.', ',') + ' zł';
    const bonusEl = document.getElementById('npWalletBonusVal');
    if (bonusEl) bonusEl.textContent = bonusNum.toFixed(2).replace('.', ',') + ' zł';
    const cashSubEl = document.getElementById('npWalletCashSubVal');
    if (cashSubEl) cashSubEl.textContent = cashNum.toFixed(2).replace('.', ',') + ' zł';
    const balEl = document.getElementById('npWalletBalanceVal');
    if (balEl) balEl.textContent = cashNum.toFixed(2).replace('.', ',') + ' zł';
    const barEl = document.getElementById('npWalletBlikProgressBar');
    if (barEl) barEl.style.width = blikPct + '%';
    const barTxtEl = document.getElementById('npWalletBlikProgressText');
    if (barTxtEl) barTxtEl.textContent = 'Postęp do wypłaty BLIK: ' + cashNum.toFixed(2).replace('.', ',') + ' zł / 50,00 zł (' + blikPct + '%) — wypłacie podlega wyłącznie zarobiona prowizja 30% (min. 50,00 zł).';
    const phoneIn = document.getElementById('npBlikPhoneInput');
    if (phoneIn) {
      phoneIn.disabled = !canPayoutBlik;
      phoneIn.style.opacity = canPayoutBlik ? '1' : '0.55';
    }
    const blikBtn = document.getElementById('npBlikPayoutBtn');
    if (blikBtn) {
      blikBtn.disabled = !canPayoutBlik;
      blikBtn.style.opacity = canPayoutBlik ? '1' : '0.55';
      blikBtn.style.cursor = canPayoutBlik ? 'pointer' : 'not-allowed';
      blikBtn.style.borderColor = canPayoutBlik ? '#00f57a' : 'var(--border)';
      blikBtn.style.color = canPayoutBlik ? '#00f57a' : 'var(--dim)';
    }
    const refEl = document.getElementById('npWalletRefCodeVal');
    if (refEl && data.refCode) refEl.textContent = data.refCode;
  }

  window.npLoadWallet = async function(showAlert) {
    if (!API) { if (showAlert) alert('Portfel dostępny wyłącznie w oficjalnej aplikacji NAPRAWNIK.'); return null; }
    try {
      const token = await accountEnsure();
      const data = await api('/api/wallet', undefined, 'GET', token);
      cachedWalletState = data;
      if (data && data.refCode && typeof localStorage !== 'undefined') {
        try { localStorage.setItem('naprawnik_ref_code', data.refCode); } catch (_) {}
      }
      syncWalletDomFromState(data);
      if (showAlert) {
        const bonusNum = data.bonusBalance !== undefined ? Number(data.bonusBalance) : 10.00;
        const cashNum = Number(data.walletBalance || 0);
        alert(
          'Saldo na pakiety PRO: ' + (bonusNum + cashNum).toFixed(2).replace('.', ',') + ' zł (w tym ' + bonusNum.toFixed(2).replace('.', ',') + ' zł bonusu)\n' +
          'Gotówka do wypłaty BLIK: ' + cashNum.toFixed(2).replace('.', ',') + ' zł\n' +
          'Twój kod rabatowy (-20%): ' + (data.refCode || '—')
        );
      }
      return data;
    } catch (error) {
      if (showAlert) alert(friendlyError(error, 'pobrać stanu portfela'));
      return null;
    }
  };

  window.npBuyProFromWallet = async function() {
    if (isFreeAccessMode()) {
      alert('Promocja: wszystkie funkcje PRO i WARSZTAT są obecnie odblokowane za darmo — odblokowywanie z portfela nie jest wymagane.');
      return;
    }
    const proCost = 39.00;
    if (!API) { alert('Płatności są wyłączone dla tej domeny. Otwórz oficjalną aplikację NAPRAWNIK.'); return; }
    if (cachedWalletState) {
      const bonusNum = cachedWalletState.bonusBalance !== undefined ? Number(cachedWalletState.bonusBalance) : 10.00;
      const cashNum = Number(cachedWalletState.walletBalance || 0);
      if (Number((bonusNum + cashNum).toFixed(2)) < proCost) {
        alert('Za mało środków w portfelu (wymagane 39 zł)');
        return;
      }
    }
    try {
      const token = await accountEnsure();
      const data = await api('/api/buy-pro-wallet', {}, 'POST', token);
      cachedWalletState = {
        ...(cachedWalletState || {}),
        bonusBalance: data.bonusBalance !== undefined ? data.bonusBalance : 0,
        walletBalance: data.walletBalance !== undefined ? data.walletBalance : 0,
        totalProBalance: data.totalProBalance
      };
      await refresh(true);
      alert(data.message || 'Aktywowano NAPRAWNIK PRO (30 dni) ze środków w portfelu!');
      renderPlansBridge();
    } catch (error) {
      const msg = String(error && error.message || '');
      if (msg.includes('Za mało środków w portfelu')) {
        alert('Za mało środków w portfelu (wymagane 39 zł)');
      } else {
        alert(friendlyError(error, 'opłacić PRO z portfela') + (msg ? '\n' + msg : ''));
      }
    }
  };

  window.npRequestBlikPayout = async function(customPhone) {
    if (!API) { alert('Wypłaty BLIK dostępne wyłącznie w oficjalnej aplikacji NAPRAWNIK.'); return; }
    const cashNum = cachedWalletState ? Number(cachedWalletState.walletBalance || 0) : 0;
    if (cachedWalletState && cashNum < 50.00) {
      alert('Minimalna kwota wypłaty BLIK to 50,00 zł realnie zarobionej prowizji (bonus 10 zł na start służy wyłącznie do zakupu pakietu PRO).');
      return;
    }
    const phoneIn = typeof document !== 'undefined' && document.getElementById ? document.getElementById('npBlikPhoneInput') : null;
    const rawPhone = String(customPhone !== undefined ? customPhone : (phoneIn ? phoneIn.value : '') || '').replace(/\s+/g, '');
    if (!/^\d{9}$/.test(rawPhone)) {
      alert('Podaj prawidłowy 9-cyfrowy numer telefonu do wypłaty BLIK (np. 500600700).');
      return;
    }
    try {
      const token = await accountEnsure();
      const data = await api('/api/payout', { phone: rawPhone, method: 'blik' }, 'POST', token);
      cachedWalletState = {
        ...(cachedWalletState || {}),
        bonusBalance: data.bonusBalance !== undefined ? data.bonusBalance : (cachedWalletState && cachedWalletState.bonusBalance),
        walletBalance: data.walletBalance !== undefined ? data.walletBalance : 0,
        totalProBalance: data.totalProBalance
      };
      syncWalletDomFromState(cachedWalletState);
      alert(data.message || 'Zlecenie wypłaty BLIK zostało przyjęte do realizacji!');
    } catch (error) {
      alert((error && error.message) || friendlyError(error, 'zlecić wypłaty BLIK'));
    }
  };

  // Etap 4: Wiralowy Generator Kart Diagnozy na grupy FB w HTML5 Canvas
  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    let line = '';
    let currentY = y;
    let linesDrawn = 0;
    for (let n = 0; n < words.length; n++) {
      const testLine = line ? (line + ' ' + words[n]) : words[n];
      const metrics = ctx.measureText ? ctx.measureText(testLine) : { width: testLine.length * 14 };
      if (metrics.width > maxWidth && n > 0) {
        linesDrawn++;
        if (maxLines && linesDrawn >= maxLines) {
          ctx.fillText(line + '…', x, currentY);
          return currentY + lineHeight;
        }
        ctx.fillText(line, x, currentY);
        line = words[n];
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line) {
      ctx.fillText(line, x, currentY);
      currentY += lineHeight;
    }
    return currentY;
  }

  window.npGenerateDiagnosisShareCard = function(diagnosisData) {
    const data = typeof diagnosisData === 'string'
      ? { result: diagnosisData }
      : (diagnosisData || {});
    const symptomTitle = String(data.title || data.symptom || 'Diagnostyka warsztatowa jednośladu').trim();
    const faultResult = String(data.result || data.fault || 'Wykryto przyczynę usterki').trim();
    const detailText = String(data.detail || data.repair || 'Potwierdź parametry pomiarowe w Elektronicznym Laboratorium NAPRAWNIK.').trim();
    const userCode = String(
      data.refCode
      || (cachedWalletState && cachedWalletState.refCode)
      || (typeof localStorage !== 'undefined' && localStorage.getItem('naprawnik_ref_code'))
      || 'NAP-PRO20'
    ).trim();

    if (!cachedWalletState && API && typeof window.npLoadWallet === 'function') {
      window.npLoadWallet(false).catch(() => {});
    }

    if (typeof document === 'undefined' || !document.createElement) return null;
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext && canvas.getContext('2d');
    if (ctx) {
      // Tło ciemne warsztatowe (grafit / czerń)
      const bgGrad = ctx.createLinearGradient ? ctx.createLinearGradient(0, 0, 1080, 1080) : null;
      if (bgGrad) {
        bgGrad.addColorStop(0, '#090d16');
        bgGrad.addColorStop(0.55, '#111827');
        bgGrad.addColorStop(1, '#0b0f19');
        ctx.fillStyle = bgGrad;
      } else {
        ctx.fillStyle = '#0b0f19';
      }
      ctx.fillRect(0, 0, 1080, 1080);

      // Ramka zewnętrzna neonowy cyjan + pomarańcz
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 6;
      ctx.strokeRect(28, 28, 1024, 1024);
      ctx.strokeStyle = '#ff6b00';
      ctx.lineWidth = 3;
      ctx.strokeRect(42, 42, 996, 996);

      // Górny pasek nagłówka
      ctx.fillStyle = '#151f32';
      ctx.fillRect(45, 45, 990, 130);
      ctx.fillStyle = '#ff6b00';
      ctx.fillRect(45, 171, 990, 6);

      ctx.fillStyle = '#00e5ff';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('⚡ RAPORT WARSZTATOWY • SYSTEM EKSPERCKI', 80, 96);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 44px sans-serif';
      ctx.fillText('NAPRAWNIK - Diagnostyka Jednośladów', 80, 148);

      // Sekcja objawu / ścieżki
      ctx.fillStyle = '#111a2e';
      ctx.fillRect(72, 215, 936, 115);
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 2;
      ctx.strokeRect(72, 215, 936, 115);

      ctx.fillStyle = '#00e5ff';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('🔎 BADANY OBJAW / ŚCIEŻKA DIAGNOSTYCZNA:', 100, 255);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 28px sans-serif';
      wrapCanvasText(ctx, symptomTitle, 100, 298, 880, 36, 2);

      // Główny boks wykrytej usterki / wyniku diagnozy
      ctx.fillStyle = '#181410';
      ctx.fillRect(72, 360, 936, 430);
      ctx.strokeStyle = '#ff6b00';
      ctx.lineWidth = 4;
      ctx.strokeRect(72, 360, 936, 430);

      ctx.fillStyle = '#ff6b00';
      ctx.font = '900 26px sans-serif';
      ctx.fillText('⚠️ WYKRYTA USTERKA / WYNIK DIAGNOZY:', 104, 415);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 42px sans-serif';
      const afterFaultY = wrapCanvasText(ctx, faultResult, 104, 480, 872, 54, 4);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '26px sans-serif';
      wrapCanvasText(ctx, detailText, 104, Math.max(afterFaultY + 28, 630), 872, 36, 4);

      // Dolny pasek promocyjny z kodem rabatowym użytkownika (-20%)
      ctx.fillStyle = '#0d1f2d';
      ctx.fillRect(45, 830, 990, 205);
      ctx.fillStyle = '#00e5ff';
      ctx.fillRect(45, 830, 990, 6);

      const promoText = 'Zdiagnozuj swój skuter/motocykl w aplikacji NAPRAWNIK! Użyj mojego kodu: ' + userCode + ' i odbierz -20% na pakiet PRO!';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px sans-serif';
      wrapCanvasText(ctx, promoText, 80, 888, 920, 40, 3);

      ctx.fillStyle = '#00f57a';
      ctx.font = '900 32px sans-serif';
      ctx.fillText('🎟️ KOD RABATOWY -20%: ' + userCode + '   •   PRO od 15,20 zł', 80, 1002);
    }

    let dataUrl = '';
    try { dataUrl = canvas.toDataURL('image/png'); } catch (_) {}

    // Wyświetl modal podglądu i udostępniania w DOM
    if (document.body) {
      const existing = document.getElementById('npDiagnosisShareModal');
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      const modal = document.createElement('div');
      modal.id = 'npDiagnosisShareModal';
      modal.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(5,8,15,0.88);display:flex;align-items:center;justify-content:center;padding:16px;overflow-y:auto';
      modal.innerHTML =
        '<div class="card" style="max-width:480px;width:100%;border:2px solid var(--accent);background:#0e1420;margin:auto">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px">' +
            '<h2 style="margin:0;color:var(--accent)">📣 Karta Diagnozy na Grupę FB</h2>' +
            '<button type="button" class="btn" style="width:auto;margin:0;padding:4px 10px" onclick="var m=document.getElementById(\'npDiagnosisShareModal\');if(m)m.remove()">✕ Zamknij</button>' +
          '</div>' +
          '<p style="font-size:12px;color:var(--dim);line-height:1.45;margin-bottom:10px">Udostępnij wygenerowaną kartę diagnozy na grupie motocyklowej/skuterowej. Gdy ktoś kupi pakiet z Twoim kodem <b>' + esc(userCode) + '</b> (-20%), otrzymasz <b>30% prowizji</b> do portfela!</p>' +
          '<div id="npDiagnosisCanvasHost" style="text-align:center;margin-bottom:10px"></div>' +
          '<button type="button" class="btn" id="npShareDiagnosisNativeBtn" style="border-color:#00f57a;color:#00f57a;font-weight:bold">📲 Udostępnij na grupie / Messengerze (Web Share)</button>' +
          '<button type="button" class="btn" id="npDownloadDiagnosisPngBtn" style="border-color:var(--cyan);color:var(--cyan)">💾 Pobierz obrazek PNG (1080×1080)</button>' +
        '</div>';
      document.body.appendChild(modal);

      canvas.style.cssText = 'width:100%;max-width:380px;height:auto;border-radius:10px;border:1px solid var(--cyan);display:block;margin:0 auto';
      const host = document.getElementById('npDiagnosisCanvasHost');
      if (host && host.appendChild) host.appendChild(canvas);

      const triggerDownload = () => {
        const url = dataUrl || (canvas.toDataURL ? canvas.toDataURL('image/png') : '');
        if (!url) return;
        const a = document.createElement('a');
        a.href = url;
        a.download = 'naprawnik-diagnoza-' + userCode.toLowerCase() + '.png';
        document.body.appendChild(a);
        if (typeof a.click === 'function') a.click();
        a.remove();
      };

      const dlBtn = document.getElementById('npDownloadDiagnosisPngBtn');
      if (dlBtn) dlBtn.onclick = triggerDownload;

      const shareBtn = document.getElementById('npShareDiagnosisNativeBtn');
      if (shareBtn) {
        shareBtn.onclick = async () => {
          const shareCaption = 'NAPRAWNIK - Diagnostyka Jednośladów: ' + faultResult + '. Zdiagnozuj swój skuter/motocykl w aplikacji NAPRAWNIK! Użyj mojego kodu: ' + userCode + ' i odbierz -20% na pakiet PRO!';
          if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
            try {
              if (canvas.toBlob && typeof File === 'function') {
                const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
                if (blob) {
                  const file = new File([blob], 'naprawnik-diagnoza.png', { type: 'image/png' });
                  if (!navigator.canShare || navigator.canShare({ files: [file] })) {
                    await navigator.share({ title: 'NAPRAWNIK - Diagnostyka Jednośladów', text: shareCaption, files: [file] });
                    return;
                  }
                }
              }
              await navigator.share({ title: 'NAPRAWNIK - Diagnostyka Jednośladów', text: shareCaption });
              return;
            } catch (_) {}
          }
          triggerDownload();
        };
      }
    }

    return { canvas, dataUrl, refCode: userCode };
  };

  window.npSharePromoChannel = async function(channel) {
    const userCode = String(
      (cachedWalletState && cachedWalletState.refCode)
      || (typeof document !== 'undefined' && document.getElementById && document.getElementById('npWalletRefCodeVal') ? document.getElementById('npWalletRefCodeVal').textContent.trim() : '')
      || (typeof localStorage !== 'undefined' && localStorage.getItem('naprawnik_ref_code'))
      || 'NAP-START20'
    ).trim();
    const downloadUrl = 'https://naprawnik-download.pages.dev/';
    const pwaUrl = 'https://turbodiesel966-eng.github.io/Aktualizacja-17.10/';
    const templates = {
      tiktok: [
        '🎬 [SKRYPT TIKTOK / YOUTUBE SHORTS 9:16 — 20 s]',
        '0-3s (Hook): Skuter albo motocykl kręci, ale nie odpala? Przestań wymieniać moduł CDI i cewkę w ciemno!',
        '3-10s (Problem): Pokaż aplikację NAPRAWNIK v5.51 na telefonie — Baza ponad 480 modeli i wariantów (skutery 2T/4T, crossy, ATV i Maxi), 37 drzew objawowych, ścieżka TAK/NIE i pinouty CDI.',
        '10-16s (Rozwiązanie): W 30 sekund sprawdzasz fabryczne luzy zaworowe, momenty Nm, dysze i oporności statora — działa 100% offline w garażu!',
        '16-20s (CTA): Pobierz za darmo z linku w BIO! A z moim kodem ' + userCode + ' masz -20% na pakiety PRO i WARSZTAT VIP + 10 zł bonusu na start w Portfelu BLIK!',
        '',
        '📋 OPIS DO WKLEJENIA POD FILMEM (TIKTOK / YT SHORTS):',
        'Skuter 2T/4T, cross albo quad nie odpala lub traci moc? 🛠️ Sprawdź NAPRAWNIK v5.51 — Baza ponad 480 modeli i wariantów (skutery 2T/4T, crossy, ATV i Maxi), 229 rekordów OEM, 158+38 usterek, Elektroniczne Lab i kalkulatory (Squish, Gaźnik, CVT) 100% offline w APK! 📲 Pobierz: ' + downloadUrl + ' | Użyj kodu: ' + userCode + ' (-20% zniżki + 10 zł na start w Portfelu BLIK!). #skuter #motocykle #mechanika #2T #4T #warsztat #quady #atv #tuning #naprawnik'
      ].join('\n'),
      wykop: [
        '🛠️ **NAPRAWNIK v5.51 — Warsztatowy Kombajn i Encyklopedia Mechanika Motocyklowego (APK 100% Offline + PWA)**',
        '',
        'Mirki spod tagów motocyklowych i warsztatowych — wyszła wersja **v5.51** aplikacji **NAPRAWNIK** w nowym kafelkowym układzie Bento Grid 3D:',
        '• **Baza ponad 480 modeli i wariantów (skutery 2T/4T, crossy, ATV i Maxi)** — od 50cc (Minarelli, Piaggio, GY6, AM6, D50B0) po motocykle R2/R3/R4/V2/V4/Boxer i quady 4x4.',
        '• **229 rekordów OEM (2 284 parametry):** momenty dokręcania (Nm), luzy zaworowe, dysze, rolki CVT, paski, świece.',
        '• **Diagnostyka:** 37 drzew 2T/4T, 12 drzew Multi/ATV, 10 ścieżek TAK/NIE, 47 procedur w 8 działach A–H i 91 kodów OBD/EFI Blink.',
        '• **Narzędzia:** Elektroniczne Laboratorium, 10 pinoutów CDI/Reg, 7 schematów SVG z zoomem, Dekoder VIN (70 WMI), kalkulatory Squish/CR/Gaźnik/CVT i Druciarstwo Ultimate (47 patentów).',
        '• **Darmowy plan AMATOR** działa w 100% offline w garażu bez konta i bez reklam!',
        '• **Portfel BLIK:** 10 zł bonusu na start, a z kodem **' + userCode + '** macie **-20% zniżki** na pakiety PRO i WARSZTAT VIP (oraz 30% prowizji do 132 zł wypłacane na BLIK od 50 zł).',
        '',
        '📲 Pobierz APK / Zobacz galerię 9 ekranów: ' + downloadUrl,
        '🌐 Wersja Web (PWA): ' + pwaUrl,
        '',
        '#motocykle #skutery #mechanika #warsztat #motoryzacja #quady #atv #2t #zrobtosam #aplikacje'
      ].join('\n'),
      discord: [
        '🚀 **NAPRAWNIK v5.51 — Cyfrowy Mózg Warsztatu Motocyklowego (APK Offline + PWA)** 🛵🔧',
        'Szukasz momentów dokręcania (Nm), luzów zaworowych, pinoutów CDI, doboru dysz/rolek CVT albo schematu instalacji?',
        '✅ **Baza ponad 480 modeli i wariantów (skutery 2T/4T, crossy, ATV i Maxi)** + 229 rekordów OEM + 47 procedur A–H + kalkulatory 3D (Momenty Nm, Squish, Gaźnik, CVT) — za darmo w planie AMATOR (100% offline w APK!).',
        '🎁 **Portfel BLIK:** Odbierz **10 zł bonusu na start**, wpisz kod rabatowy **`' + userCode + '`** (**-20% zniżki** na PRO i WARSZTAT VIP) i zgarniaj **30% prowizji (do 132 zł) na BLIK**!',
        '👉 **Pobierz APK / Galeria v5.51:** ' + downloadUrl,
        '👉 **Uruchom w przeglądarce (PWA):** ' + pwaUrl
      ].join('\n'),
      forum: [
        'Tytuł: [Narzędzie Offline] NAPRAWNIK v5.51 — Baza 480+ modeli (2T/4T, Multi, ATV), Pinouty CDI, Momenty Nm i Diagnostyka',
        '',
        'Cześć! Podrzucam zaktualizowany do wersji v5.51 kombajn warsztatowy NAPRAWNIK (działa jako izolowany instalator Android APK 100% offline w garażu oraz w przeglądarce PWA):',
        '- Baza ponad 480 modeli i wariantów (skutery 2T/4T, crossy, ATV i Maxi) oraz 229 rekordów OEM (2 284 parametry serwisowe: luzy zaworowe, momenty Nm, dysze, rolki, paski, świece)',
        '- Elektroniczne Laboratorium pomiarowe + 12 procedur multimetrem + 10 interaktywnych pinoutów CDI/regulatorów + 7 schematów SVG z zoomem',
        '- 37 drzew objawowych 2T/4T, 10 ścieżek decyzyjnych TAK/NIE, 47 procedur w 8 działach A-H (R2/R3/R4/V2/V4/Boxer/ATV) oraz 91 kodów OBD/EFI Blink',
        '- Kalkulatory: Squish & CR, Stroiciel Gaźnika, Tuning CVT, Płytki zaworowe (Shim Calculator), Tabele Momentów Nm (1–4 cyl.) i Dekoder VIN (70 kodów WMI)',
        '',
        'Plan AMATOR jest całkowicie darmowy (bez rejestracji i bez reklam). Jeśli ktoś chce odblokować pakiety PRO lub WARSZTAT VIP (karty zleceń PDF, marża, 91 kodów OBD, pinouty PRO), na start w portfelu jest 10 zł bonusu, a kod ' + userCode + ' obniża cenę wszystkich pakietów o -20%.',
        '',
        'Link do pobrania APK (z sumą SHA-256 i galerią ekranów): ' + downloadUrl
      ].join('\n'),
      whatsapp: 'Cześć! Sprawdź aplikację warsztatową NAPRAWNIK v5.51 (Baza ponad 480 modeli i wariantów: skutery 2T/4T, crossy, ATV i Maxi — momenty Nm, luzy zaworowe, pinouty CDI, kalkulatory CVT/gaźnika, 100% offline na telefonie): ' + downloadUrl + ' 🛠️ Masz 10 zł na start w portfelu, a z moim kodem ' + userCode + ' dostaniesz -20% zniżki na pakiet PRO lub WARSZTAT VIP!'
    };
    const text = templates[channel] || templates.tiktok;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      }
    } catch (_) {}
    if (channel === 'whatsapp' && typeof window !== 'undefined' && typeof window.open === 'function') {
      try {
        window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener,noreferrer');
      } catch (_) {}
    }
    if (typeof alert === 'function') {
      alert('✅ Skopiowano gotowy materiał promocyjny (' + String(channel || 'tiktok').toUpperCase() + ') z Twoim kodem ' + userCode + ' (-20%)!\n\nWklej go teraz na TikToku, YouTube Shorts, Wykopie, Discordzie, Telegramie lub forum motocyklowym.');
    }
    return text;
  };

  window.npGenerateTikTokPromoCard = function() {
    const userCode = String(
      (cachedWalletState && cachedWalletState.refCode)
      || (typeof document !== 'undefined' && document.getElementById && document.getElementById('npWalletRefCodeVal') ? document.getElementById('npWalletRefCodeVal').textContent.trim() : '')
      || (typeof localStorage !== 'undefined' && localStorage.getItem('naprawnik_ref_code'))
      || 'NAP-START20'
    ).trim();
    if (typeof document === 'undefined' || !document.createElement) return null;
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext && canvas.getContext('2d');
    if (ctx) {
      const bg = ctx.createLinearGradient ? ctx.createLinearGradient(0, 0, 1080, 1920) : null;
      if (bg) {
        bg.addColorStop(0, '#060a14');
        bg.addColorStop(0.5, '#0f172a');
        bg.addColorStop(1, '#090d16');
        ctx.fillStyle = bg;
      } else {
        ctx.fillStyle = '#0f172a';
      }
      ctx.fillRect(0, 0, 1080, 1920);

      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 8;
      ctx.strokeRect(36, 36, 1008, 1848);
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 3;
      ctx.strokeRect(54, 54, 972, 1812);

      ctx.fillStyle = '#f97316';
      ctx.font = '900 34px sans-serif';
      ctx.fillText('⚡ NAPRAWNIK v5.51 • APK 100% OFFLINE & PWA', 90, 145);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 64px sans-serif';
      wrapCanvasText(ctx, 'CYFROWY MÓZG WARSZTATU MOTOCYKLOWEGO', 90, 240, 900, 76, 3);

      ctx.fillStyle = '#67e8f9';
      ctx.font = 'bold 34px sans-serif';
      wrapCanvasText(ctx, 'Baza ponad 480 modeli i wariantów (skutery 2T/4T, crossy, ATV i Maxi)', 90, 445, 900, 46, 2);

      const bullets = [
        '✅ 229 rekordów OEM (2 284 parametry: momenty Nm, luzy, dysze, CVT)',
        '✅ 37 drzew objawowych 2T/4T + 10 ścieżek TAK/NIE + 47 procedur A–H',
        '✅ Elektroniczne Lab, 10 pinoutów CDI/Reg i 7 schematów SVG',
        '✅ Kalkulatory 3D: Momenty Nm, Squish/CR, Gaźnik, Tuning CVT, VIN',
        '✅ Druciarstwo Ultimate (47 patentów) + Zlecenia Warsztatowe PDF'
      ];
      ctx.fillStyle = '#131d36';
      ctx.fillRect(80, 560, 920, 620);
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 3;
      ctx.strokeRect(80, 560, 920, 620);

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 31px sans-serif';
      let by = 640;
      for (let i = 0; i < bullets.length; i++) {
        by = wrapCanvasText(ctx, bullets[i], 115, by, 850, 44, 2) + 28;
      }

      ctx.fillStyle = '#11221c';
      ctx.fillRect(80, 1230, 920, 560);
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 5;
      ctx.strokeRect(80, 1230, 920, 560);

      ctx.fillStyle = '#fde047';
      ctx.font = '900 38px sans-serif';
      ctx.fillText('💰 PORTFEL BLIK + KOD RABATOWY -20%', 120, 1315);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 32px sans-serif';
      wrapCanvasText(ctx, '• 10 zł bonusu na start w aplikacji\n• -20% zniżki na pakiety PRO i WARSZTAT VIP z kodem:', 120, 1385, 840, 46, 3);

      ctx.fillStyle = '#090d16';
      ctx.fillRect(120, 1500, 840, 120);
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 4;
      ctx.strokeRect(120, 1500, 840, 120);

      ctx.fillStyle = '#10b981';
      ctx.font = '900 58px monospace';
      ctx.fillText('KOD: ' + userCode, 175, 1580);

      ctx.fillStyle = '#67e8f9';
      ctx.font = '900 32px sans-serif';
      ctx.fillText('📲 Pobierz: naprawnik-download.pages.dev', 120, 1715);
    }
    let dataUrl = '';
    try { dataUrl = canvas.toDataURL('image/png'); } catch (_) {}
    if (document.body && dataUrl) {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = 'naprawnik-tiktok-shorts-9x16-' + userCode.toLowerCase() + '.png';
      document.body.appendChild(a);
      if (typeof a.click === 'function') a.click();
      a.remove();
    }
    return { canvas, dataUrl, refCode: userCode };
  };

  function listHtml(tier) {
    try { return typeof planBullets === 'function' ? planBullets(tier) : ''; }
    catch (_) { return ''; }
  }
  function renderPlansBridge() {
    const license = typeof window.naprawnikGetVerifiedLicense === 'function'
      ? window.naprawnikGetVerifiedLicense()
      : null;
    const current = license ? license.tier : 'amator';
    const root = document.querySelector('#screen');
    if (!root) return;
    const card = tier => {
      const own = current === tier;
      const titles = { amator: '🛵 AMATOR', pro: '💎 PRO', warsztat: '🛠️ WARSZTAT' };
      let buttons = '';
      if (tier !== 'amator' && !own && ORDER[current] < ORDER[tier]) {
        if (current !== 'amator') {
          // Checkout refuses a second subscription; paid customers manage existing billing in Stripe.
          buttons = '<div class="btn" data-np-portal="1">Otwórz panel Stripe — zarządzaj subskrypcją</div>';
        } else {
          const prices = DISPLAY_PRICES[tier];
          const monthly = prices ? prices.month : 'Cena miesięczna';
          const yearly = prices ? prices.year : 'Cena roczna';
          buttons = '<div class="btn np-buy" data-plan="' + tier + '" data-interval="month">Wybieram ' + titles[tier].replace(/^\S+ /, '') + ' — ' + monthly + '</div>' +
            '<div class="btn np-buy" data-plan="' + tier + '" data-interval="year">Wybieram ' + titles[tier].replace(/^\S+ /, '') + ' — ' + yearly + '</div>';
        }
      }
      return '<div class="card" style="' + (own ? 'border-color:var(--hero)' : '') + '"><h2>' + titles[tier] + (own ? ' — Twój plan' : '') + '</h2><small style="color:var(--dim)">' + (tier === 'amator' ? 'Bezpłatny, bez konta' : 'Abonament przez Stripe; anulowanie w panelu subskrypcji') + '</small>' + listHtml(tier) + buttons + '</div>';
    };
    let activation;
    if (license && license.token && license.tier !== 'amator' && license.exp > Date.now()) {
      activation = '<div class="card"><h2>🔑 Dostęp aktywny</h2><p>Plan: <b>' + NAMES[license.tier] + '</b></p><p>Ważny do ' + esc(new Date(license.exp).toLocaleDateString('pl-PL')) + '.</p><textarea id="licKeyShow" readonly style="min-height:70px">' + esc(license.token) + '</textarea><div class="btn" data-np-copy="1">📋 Skopiuj klucz dostępu</div><div class="btn" data-np-download-key="1" style="border-color:#00f57a;color:#00f57a">💾 Pobierz klucz jako plik (.txt)</div><div class="btn" data-np-refresh="1">🔄 Sprawdź abonament</div><div class="btn" data-np-portal="1">⚙️ Zarządzaj subskrypcją / anuluj</div><div class="btn" data-np-logout="1">🚪 Wyloguj z tego urządzenia</div></div>';
    } else {
      activation = '<div class="card"><h2>🔑 Aktywacja / odzyskanie dostępu</h2><p style="font-size:12px;line-height:1.5">Po zakupie dostęp aktywuje się po potwierdzeniu Stripe. Na innym urządzeniu wklej klucz dostępu lub wczytaj zapisany plik <code>.txt</code>.</p><input id="licKeyIn" placeholder="Wklej klucz dostępu"><div class="btn" data-np-activate="1">✅ Aktywuj / sprawdź klucz</div><label class="btn" for="licKeyFileIn" style="display:block;border-color:#00e5ff;color:#00e5ff">📂 Wczytaj klucz z pliku (.txt)</label><input id="licKeyFileIn" type="file" accept=".txt,text/plain" onchange="window.licLoadKeyFile && window.licLoadKeyFile(event)" style="display:none"></div>';
    }
    const oneTimeOffers = [
      { tier: 'pro', days: 7, price: '7,00 zł', title: 'PRO' },
      { tier: 'warsztat', days: 7, price: '10,00 zł', title: 'WARSZTAT' }
    ].filter(offer => ORDER[current] < ORDER[offer.tier]);
    const oneTimePackages = '<div class="card" style="border-color:var(--accent)"><h2>⚡ Pakiety jednorazowe (7 dni)</h2>' +
      (oneTimeOffers.length
        ? '<p style="font-size:12px;line-height:1.5">Dostęp próbny na 7 dni. Jednorazowa płatność — bez automatycznego odnowienia. Każdy pakiet można kupić tylko 1 raz na konto.</p>' +
          oneTimeOffers.map(offer => {
            const packageKey = offer.tier + '_' + offer.days + 'd';
            const isUsed = userUsedOneTimePackages.includes(packageKey);
            if (isUsed) {
              return '<div class="entry"><b>' + esc(offer.title) + ' · ' + esc(String(offer.days)) + ' dni — ' + esc(offer.price) + '</b><div style="font-size:12px;color:var(--dim);margin-top:4px">⚠️ Ten pakiet jednorazowy został już wcześniej wykorzystany na tym koncie (limit: 1 raz). Dalszy dostęp dostępny w abonamencie miesięcznym lub rocznym.</div></div>';
            }
            return '<div class="entry"><b>' + esc(offer.title) + ' · ' + esc(String(offer.days)) + ' dni — ' + esc(offer.price) + '</b><button class="btn" type="button" data-one-time-tier="' + esc(offer.tier) + '" data-one-time-days="' + esc(String(offer.days)) + '">Kup ' + esc(offer.title) + ' na ' + esc(String(offer.days)) + ' dni (1 raz na konto)</button></div>';
          }).join('')
        : '<p style="font-size:12px;line-height:1.5">Masz już aktywny plan WARSZTAT. Pakiety równe lub niższe od aktywnego planu są ukryte, aby nie proponować zbędnego zakupu.</p>') + '</div>';
    const affiliatePackagesHtml = buildAffiliatePackagesCardHtml(current);
    let usageCard = '';
    const planUsage = license && license.planUsage;
    if (license && license.tier !== 'amator') {
      const u = (planUsage && planUsage.usage) || {};
      const lim = (planUsage && planUsage.limits) || {};
      const renewsAtStr = planUsage && planUsage.period && planUsage.period.renewsAt
        ? new Date(planUsage.period.renewsAt * 1000).toLocaleDateString('pl-PL')
        : 'końcem okresu rozliczeniowego';
      usageCard = '<div class="card" style="border-color:var(--hero)"><h2>📊 Wykorzystanie i limity Twojego planu</h2>' +
        '<div style="font-size:12px;color:var(--dim);margin-bottom:8px">Miesięczne limity odnawiają się: <b>' + esc(renewsAtStr) + '</b></div>' +
        '<div class="entry"><b>Własne pojazdy w kartotece:</b> <span>' + (typeof vehicles !== 'undefined' ? vehicles.length : 0) + ' / ' + (lim.vehicles !== undefined ? lim.vehicles : (license.tier === 'pro' ? 3 : 500)) + '</span></div>' +
        '<div class="entry"><b>Zapisane pomiary:</b> <span>' + (typeof measurements !== 'undefined' ? measurements.length : 0) + ' / ' + (lim.measurements !== undefined ? lim.measurements : (license.tier === 'pro' ? 150 : 5000)) + '</span></div>' +
        '<div class="entry"><b>Wyszukiwania części w tym miesiącu:</b> <span>' + (u.parts_searches || 0) + ' / ' + (lim.parts_searches || (license.tier === 'pro' ? 50 : 300)) + '</span></div>' +
        '<div class="entry"><b>Zdjęcia w tym miesiącu:</b> <span>' + (u.photos || 0) + ' / ' + (lim.photos || (license.tier === 'pro' ? 50 : 300)) + '</span></div>' +
        '<div class="entry"><b>Analizy zdjęć AI w tym miesiącu:</b> <span>' + (u.ai_analyses || 0) + ' / ' + (lim.ai_analyses || (license.tier === 'pro' ? 5 : 30)) + '</span></div>' +
        (license.tier === 'warsztat' ? '<div class="entry"><b>Nowe zlecenia w tym miesiącu:</b> <span>' + (u.new_orders || 0) + ' / ' + (lim.new_orders || 30) + '</span></div>' : '') +
        '</div>';
      activation = activation + usageCard;
    }
    const freePromoNotice = isFreeAccessMode()
      ? '<div class="card" style="border-color:#00f57a"><h2 style="color:#00f57a">🎁 Pełny dostęp aktywny</h2><p style="font-size:13px;font-weight:700;line-height:1.5">Promocja: wszystkie funkcje PRO i WARSZTAT są obecnie odblokowane za darmo</p></div>'
      : '';
    root.innerHTML = (typeof back === 'function' ? back() : '') +
      affiliatePackagesHtml +
      freePromoNotice +
      '<div class="' + (isFreeAccessMode() ? 'free-mode-hide-paywall' : '') + '">' +
      '<div class="card"><h2>💎 Plany NAPRAWNIK</h2><p style="font-size:12px;line-height:1.5">AMATOR to bezpłatna diagnostyka i pomiary (1 pojazd) oraz Baza ponad 480 modeli i wariantów (skutery 2T/4T, crossy, ATV i Maxi). PRO to 3 pojazdy, 150 pomiarów z automatyczną diagnozą, 50 dobierań części i zdjęć (analiza zdjęć AI jest chwilowo wyłączona — Chwilowo niedostępne / Wkrótce) oraz kopia w chmurze. WARSZTAT to kompleksowe narzędzie: zlecenia, PDF z podpisem klienta, do 500 pojazdów, 5000 pomiarów i 30 nowych zleceń/mc. Subskrypcją zarządzasz w portalu Stripe.</p></div>' +
      activation + card('amator') + card('pro') + card('warsztat') + oneTimePackages +
      '</div>' +
      '<div class="card"><small style="color:var(--dim)" class="' + (isFreeAccessMode() ? 'free-mode-hide-paywall' : '') + '">Dostęp PRO/WARSZTAT jest sprawdzany po stronie serwera, a płatność potwierdzana przez Stripe.</small><div class="btn" onclick="if(typeof nav===\'function\')nav(\'legal\')" style="margin-top:8px">📜 Regulamin i Polityka prywatności (RODO)</div></div>';
    if (!cachedWalletState && API && typeof window.npLoadWallet === 'function') {
      try { Promise.resolve(window.npLoadWallet(false)).catch(() => {}); } catch (_) {}
    }
  }
  window.renderPlans = renderPlansBridge;
  window.npOpenAffiliateWallet = function() {
    if (typeof nav === 'function') nav('plans');
    else renderPlansBridge();
    if (API && typeof window.npLoadWallet === 'function') {
      try { Promise.resolve(window.npLoadWallet(false)).catch(() => {}); } catch (_) {}
    }
  };
  window.npStartCheckout = checkout;
  window.npStartOneTimeCheckout = checkoutOneTime;
  window.licRefresh = refresh;
  window.licActivateInput = async function() {
    const input = document.querySelector('#licKeyIn');
    const token = (input && input.value || '').trim();
    if (!token) return;
    try {
      const data = await api('/api/me', undefined, 'GET', token);
      const tier = savePlan(data, token);
      alert(tier === 'amator' ? 'Klucz działa, ale konto nie ma aktywnego abonamentu.' : 'Dostęp ' + NAMES[tier] + ' został aktywowany.');
    } catch (error) {
      alert(friendlyError(error, 'zweryfikować klucz dostępu'));
    }
    renderPlansBridge();
  };
  window.licDeactivate = function() {
    if (!confirm('Wylogować dostęp z tego urządzenia? Abonament w Stripe nie zostanie anulowany.')) return;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem('naprawnik_license');
    clearVerifiedPlan();
    renderPlansBridge();
  };
  window.licCopy = function() {
    const input = document.querySelector('#licKeyShow');
    const value = input && input.value || '';
    if (navigator.clipboard && value) navigator.clipboard.writeText(value).then(() => alert('Skopiowano klucz dostępu. Zapisz go bezpiecznie.')).catch(() => alert('Skopiuj klucz ręcznie.'));
    else alert('Skopiuj klucz ręcznie.');
  };
  window.licDownloadKey = function() {
    const lic = typeof window.naprawnikGetVerifiedLicense === 'function' ? window.naprawnikGetVerifiedLicense() : null;
    const input = document.querySelector('#licKeyShow');
    const token = (input && input.value || lic && lic.token || tokenGet() || '').trim();
    if (!token) { alert('Brak aktywnego klucza do zapisania.'); return; }
    try {
      const content = [
        'NAPRAWNIK — Twój osobisty klucz dostępu do abonamentu',
        'Data zapisu: ' + new Date().toLocaleString('pl-PL'),
        'Plan: ' + (lic && NAMES[lic.tier] ? NAMES[lic.tier] : 'Konto NAPRAWNIK'),
        '',
        'KLUCZ DOSTĘPU (wklej go w zakładce Plany -> Aktywacja lub wczytaj ten plik):',
        token,
        '',
        'WAŻNE: Nie udostępniaj tego pliku osobom trzecim. Zachowaj go na dysku lub w chmurze, aby odzyskać dostęp po wymianie telefonu lub wyczyszczeniu przeglądarki.'
      ].join('\r\n');
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const fileName = 'NAPRAWNIK-klucz-dostepu-' + new Date().toISOString().slice(0, 10) + '.txt';
      if (typeof window !== 'undefined' && window.NaprawnikPlatform && typeof window.NaprawnikPlatform.exportFile === 'function') {
        window.NaprawnikPlatform.exportFile(blob, fileName, 'Klucz dostępu NAPRAWNIK');
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
      alert('💾 Zapisano plik z kluczem dostępu. Przechowuj go w bezpiecznym miejscu.');
    } catch (_) {
      alert('Nie udało się pobrać pliku. Skopiuj klucz ręcznie przyciskiem powyżej.');
    }
  };
  window.licLoadKeyFile = async function(event) {
    const file = event && event.target && event.target.files && event.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const match = String(text || '').match(/\b([a-fA-F0-9]{48,128}|[A-Za-z0-9_-]{32,128})\b/g);
      const candidate = match ? match[match.length - 1] : String(text || '').trim();
      const input = document.querySelector('#licKeyIn');
      if (input && candidate) {
        input.value = candidate.trim();
        await window.licActivateInput();
      } else {
        alert('Nie znaleziono poprawnego klucza dostępu w wybranym pliku.');
      }
    } catch (_) {
      alert('Nie udało się odczytać pliku z kluczem.');
    } finally {
      if (event && event.target) event.target.value = '';
    }
  };
  window.openBillingPortal = async function() {
    try {
      const token = await accountEnsure();
      const data = await api('/api/billing-portal', {}, 'POST', token);
      if (!data.url || !/^https:\/\/billing\.stripe\.com\//i.test(data.url)) throw new Error('Stripe nie zwrócił poprawnego panelu subskrypcji.');
      await openHostedBillingUrl(data.url, 'portal');
    } catch (error) {
      alert(friendlyError(error, 'otworzyć panelu subskrypcji'));
    }
  };

  function secureRandomId() {
    if (!window.crypto || typeof window.crypto.getRandomValues !== 'function') return '';
    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  }
  function trackVisit() {
    if (!API || localStorage.getItem('naprawnik_analytics_consent') !== 'yes') return;
    try {
      let visitorId = localStorage.getItem('naprawnik_visitor_id') || '';
      if (!visitorId) {
        visitorId = secureRandomId();
        if (!visitorId) return;
        localStorage.setItem('naprawnik_visitor_id', visitorId);
      }
      let sessionId = sessionStorage.getItem('naprawnik_session_id') || '';
      if (!sessionId) {
        sessionId = secureRandomId();
        if (!sessionId) return;
        sessionStorage.setItem('naprawnik_session_id', sessionId);
      }
      const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
      const token = tokenGet();
      if (token) headers.Authorization = 'Bearer ' + token;
      fetch(API + '/api/analytics/visit', {
        method: 'POST', headers,
        body: JSON.stringify({ visitorId, sessionId }),
        credentials: 'omit', cache: 'no-store', keepalive: true
      }).catch(() => {});
    } catch (_) { /* Analytics must never break normal app startup. */ }
  }

  window.npTrackModuleClick = function(moduleId, label) {
    try {
      if (!API) return;
      const cleanId = String(moduleId || '').trim().replace(/[^A-Za-z0-9_:/.-]/g, '_').slice(0, 80);
      const cleanLabel = String(label || cleanId || '').trim().slice(0, 140);
      if (!cleanId || !cleanLabel) return;
      const payload = JSON.stringify({ moduleId: cleanId, label: cleanLabel });
      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function' && typeof Blob === 'function') {
        try {
          const queued = navigator.sendBeacon(API + '/api/analytics/click', new Blob([payload], { type: 'text/plain;charset=UTF-8' }));
          if (queued) return;
        } catch (_) {}
      }
      if (typeof fetch === 'function') {
        fetch(API + '/api/analytics/click', {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
          body: payload,
          credentials: 'omit',
          cache: 'no-store',
          keepalive: true
        }).catch(() => {});
      }
    } catch (_) { /* Never block UI or throw offline. */ }
  };

  window.npSetAnalyticsConsent = function(enabled) {
    try {
      if (enabled) {
        localStorage.setItem('naprawnik_analytics_consent', 'yes');
        alert('Anonimowe statystyki zostały włączone. Zapisywane są losowe identyfikatory jako skróty; nie zapisujemy surowych adresów IP.');
        trackVisit();
      } else {
        localStorage.removeItem('naprawnik_analytics_consent');
        localStorage.removeItem('naprawnik_visitor_id');
        sessionStorage.removeItem('naprawnik_session_id');
        alert('Statystyki na tym urządzeniu zostały wyłączone. Wcześniej zapisane zagregowane wpisy mogą pozostać do końca retencji.');
      }
    } catch (_) { alert('Nie udało się zmienić ustawień statystyk w tej przeglądarce.'); }
  };

  function adminDate(seconds) {
    const value = Number(seconds || 0);
    return value > 0 ? new Date(value * 1000).toLocaleString('pl-PL') : '—';
  }
  function renderModuleClicksRowsHtml(moduleClicksData) {
    const serverItems = Array.isArray(moduleClicksData && moduleClicksData.modules) ? moduleClicksData.modules : [];
    let items = serverItems;
    let isLocalFallback = false;
    if (!items.length && typeof localStorage !== 'undefined') {
      try {
        const localMap = JSON.parse(localStorage.getItem('naprawnik_module_clicks_local') || '{}') || {};
        const localArr = Object.entries(localMap).map(([id, v]) => ({
          moduleId: id,
          label: (v && v.label) || id,
          clicks: Number(v && v.clicks || 0),
          lastClickedAt: Math.floor(Number(v && v.ts || 0) / 1000)
        })).filter(x => x.clicks > 0).sort((a, b) => b.clicks - a.clicks);
        if (localArr.length) { items = localArr; isLocalFallback = true; }
      } catch (_) {}
    }
    if (!items.length) {
      return '<div class="empty">Brak zarejestrowanych kliknięć w moduły. Kliknięcia pojawią się automatycznie podczas korzystania z aplikacji.</div>';
    }
    const maxClicks = Math.max(1, Number(items[0].clicks || 1));
    const total = items.reduce((s, x) => s + Number(x.clicks || 0), 0);
    return (isLocalFallback ? '<small style="display:block;color:#eab308;margin-bottom:6px">ℹ️ Podgląd lokalny z tego urządzenia (baza D1 na serwerze jeszcze nie ma wpisów lub trwa migracja).</small>' : '<small style="display:block;color:var(--dim);margin-bottom:6px">Łącznie zarejestrowanych kliknięć w moduły: <b style="color:var(--hero)">' + esc(String(moduleClicksData?.totalClicks || total)) + '</b></small>') +
      items.map((item, idx) => {
        const pct = Math.max(4, Math.min(100, Math.round((Number(item.clicks || 0) / maxClicks) * 100)));
        return '<div class="entry" style="padding:8px 0">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
            '<b>#' + (idx + 1) + ' · ' + esc(item.label || item.moduleId) + '</b>' +
            '<span style="color:var(--hero);font-weight:900;white-space:nowrap">' + esc(String(item.clicks || 0)) + ' klik.</span>' +
          '</div>' +
          '<div style="background:#090d16;border:1px solid #334155;border-radius:999px;height:7px;overflow:hidden;margin:5px 0">' +
            '<div style="width:' + pct + '%;height:100%;background:linear-gradient(90deg,#06b6d4,#f97316)"></div>' +
          '</div>' +
          '<small style="color:var(--dim)">ID: <code>' + esc(item.moduleId || '') + '</code> · Ostatnio: ' + esc(adminDate(item.lastClickedAt)) + '</small>' +
        '</div>';
      }).join('');
  }

  window.npRefreshModuleClicks = async function() {
    const host = document.getElementById('npAdminModuleClicksBody');
    if (host) host.innerHTML = '<div style="color:var(--cyan);font-size:12px;padding:8px 0">Odświeżam ranking kliknięć…</div>';
    try {
      const token = tokenGet();
      if (!token) throw new Error('Zaloguj się na konto administratora.');
      const res = await api('/api/admin/module-clicks?limit=50', undefined, 'GET', token);
      if (host) host.innerHTML = renderModuleClicksRowsHtml(res);
    } catch (error) {
      if (host) host.innerHTML = '<div class="alert">' + esc(friendlyError(error, 'pobrać rankingu kliknięć')) + '</div>' + renderModuleClicksRowsHtml({ modules: [] });
    }
  };

  async function fetchAdminData() {
    const token = tokenGet();
    if (!token) throw new Error('Brak klucza dostępu do konta. Otwórz Plany, aby zarejestrować konto, lub aktywuj panel kluczem administratora.');
    const [stats, promos, redemptions, aiBudget, moduleClicks, meData] = await Promise.all([
      api('/api/admin/stats', undefined, 'GET', token),
      api('/api/admin/promos', undefined, 'GET', token),
      api('/api/admin/promo-redemptions?limit=100', undefined, 'GET', token),
      api('/api/admin/photo-budget', undefined, 'GET', token).catch(() => null),
      api('/api/admin/module-clicks?limit=50', undefined, 'GET', token).catch(() => ({ modules: [], totalClicks: 0 })),
      api('/api/me', undefined, 'GET', token).catch(() => null)
    ]);
    savePlan(meData || { user: { tier: 'warsztat', role: 'admin' }, subscriptions: [] }, token);
    return {
      stats,
      promos: Array.isArray(promos.promos) ? promos.promos : [],
      redemptions: Array.isArray(redemptions.redemptions) ? redemptions.redemptions : [],
      aiBudget,
      moduleClicks: moduleClicks || { modules: [], totalClicks: 0 }
    };
  }
  function renderAdminPanel(stats, promos, redemptions, aiBudget, newCode, moduleClicks) {
    const root = document.querySelector('#screen');
    if (!root) return;
    const metric = (label, value, note) => '<div class="card"><b style="color:var(--cyan)">' + esc(label) + '</b><div style="font-size:24px;color:var(--hero);margin:8px 0">' + esc(value) + '</div><small style="color:var(--dim)">' + esc(note || '') + '</small></div>';
    const redemptionRows = redemptions.length ? redemptions.map(r => '<div class="entry"><b>' + esc(r.label || 'Kampania') + ' · ' + esc(String(r.code_hint || '••••')) + '</b><small>Pakiet: ' + esc(String(r.tier || '').toUpperCase()) + ' · konto ID: ' + esc(String(r.user_id || '').slice(0, 8)) + '<br>Aktywowano: ' + esc(adminDate(r.redeemed_at)) + '<br>Ważność dostępu do: ' + esc(adminDate(r.expires_at)) + '</small></div>').join('') : '<div class="empty">Brak zapisanych wykorzystań kodów.</div>';
    const aiBudgetCard = '<div class="card"><h2>🧮 Budżet analizy zdjęć AI</h2><div class="grid2">' +
      '<div><small>Limit miesięczny</small><div style="font-size:20px;color:var(--hero)">' + esc(Number(aiBudget?.budgetUsd || 0).toFixed(2)) + ' USD</div></div>' +
      '<div><small>Zużycie szacowane</small><div style="font-size:20px;color:var(--hero)">' + esc(Number(aiBudget?.actualEstimatedUsd || 0).toFixed(4)) + ' USD</div></div>' +
      '<div><small>Zarezerwowane</small><div style="font-size:16px">' + esc(Number(aiBudget?.reservedUsd || 0).toFixed(4)) + ' USD</div></div>' +
      '<div><small>Żądania w tym miesiącu</small><div style="font-size:16px">' + esc(String(aiBudget?.requests || 0)) + '</div></div>' +
      '</div><small style="color:var(--dim)">' + esc(aiBudget?.modelPricing || 'Limit budżetu działa po stronie serwera; analiza pozostaje domyślnie wyłączona.') + '</small></div>';
    const rows = promos.length ? promos.map(p => '<div class="entry"><b>' + esc(p.label || 'Kod promocyjny') + ' · ' + esc(String(p.code_hint || '••••')) + '</b><small>' + esc(String(p.tier || '').toUpperCase()) + ' · ' + esc(String(p.duration_days)) + ' dni · użycia: ' + esc(String(p.redemption_count)) + '/' + esc(String(p.max_redemptions)) + '<br>Ważny do: ' + esc(adminDate(p.expires_at)) + '<br>' + (Number(p.enabled) === 1 ? 'Aktywny' : 'Wyłączony') + '</small>' + (Number(p.enabled) === 1 ? '<button class="btn" type="button" onclick="window.npDisablePromo(\'' + esc(p.id) + '\')">Wyłącz kod</button>' : '') + '</div>').join('') : '<div class="empty">Nie utworzono jeszcze kodów promocyjnych.</div>';
    const currentPreviewTier = (verifiedLicenseState && verifiedLicenseState.isAdmin && adminTierOverride) ? adminTierOverride : 'warsztat';
    const ownerAccessCard = '<div class="card" style="border-color:#00f57a"><h2 style="color:#00f57a">👑 Uprawnienia Właściciela — Pełny Dostęp Odblokowany</h2>' +
      '<p style="font-size:12px;line-height:1.5">Jako <b>Właściciel / ADMIN</b> masz automatycznie odblokowane <b>wszystkie funkcje i abonamenty (AMATOR + PRO + WARSZTAT)</b> bez limitu pojazdów i bez konieczności wykupywania subskrypcji.</p>' +
      '<div class="entry">Aktywny tryb w aplikacji: <b id="npAdminActiveTierLabel" style="color:var(--hero)">' + esc(NAMES[currentPreviewTier] + (currentPreviewTier === 'warsztat' ? ' (Pełny dostęp właściciela — wszystko odblokowane)' : ' (Podgląd widoku planu ' + NAMES[currentPreviewTier] + ')')) + '</b></div>' +
      '<small style="color:var(--dim);display:block;margin:6px 0">Możesz też tymczasowo przełączyć widok planu, aby przetestować jak aplikacja wygląda oczami klienta:</small>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">' +
      '<button class="btn" type="button" style="flex:1;min-width:130px;margin:0;border-color:#00f57a;color:#00f57a" onclick="window.npSetAdminPreviewTier(\'warsztat\')">🛠️ Pełny WARSZTAT + PRO</button>' +
      '<button class="btn" type="button" style="flex:1;min-width:110px;margin:0" onclick="window.npSetAdminPreviewTier(\'pro\')">💎 Testuj widok PRO</button>' +
      '<button class="btn" type="button" style="flex:1;min-width:110px;margin:0" onclick="window.npSetAdminPreviewTier(\'amator\')">🛵 Testuj widok AMATOR</button>' +
      '</div></div>';
    const moduleClicksCard = '<div class="card" style="border-color:var(--cyan)"><h2>📊 Najczęściej klikane moduły (Ranking)</h2>' +
      '<p style="font-size:12px;color:var(--dim);line-height:1.5;margin-bottom:8px">Zestawienie modułów, narzędzi i zakładek klikanych przez użytkowników (posortowane malejąco wg liczby wejść).</p>' +
      '<div id="npAdminModuleClicksBody">' + renderModuleClicksRowsHtml(moduleClicks) + '</div>' +
      '<button class="btn" type="button" style="margin-top:8px;border-color:var(--cyan);color:var(--cyan)" onclick="window.npRefreshModuleClicks()">↻ Odśwież ranking kliknięć</button></div>';
    root.innerHTML = ownerAccessCard + '<div class="card"><h2>🛡️ Panel ADMINA</h2><p style="font-size:12px;line-height:1.5">Statystyki i kody są widoczne tylko po potwierdzeniu uprawnień przez serwer.</p><div class="grid2">' +
      metric('Zarejestrowane konta', stats.registeredAccounts, 'Dokładna liczba kont') +
      metric('Aktywne 24 godz.', stats.activeAccounts24h, 'Zalogowane konta z ruchem w tym okresie') +
      metric('Aktywne 7 dni', stats.activeAccounts7d, 'Unikalne konta zalogowane') +
      metric('Aktywne 30 dni', stats.activeAccounts30d, 'Unikalne konta zalogowane') +
      metric('Sesje 24 godz.', stats.sessions24h, 'Ponowne otwarcie karty może tworzyć nową sesję') +
      metric('Unikalne przeglądarki · 7 dni', stats.uniqueBrowsers7dEstimate, 'Szacunek, nie dokładna liczba osób') +
      '</div><p style="font-size:11px;line-height:1.5;color:var(--dim)">' + esc(stats.note || '') + '</p><button class="btn" onclick="window.npOpenAdminPanel()">↻ Odśwież statystyki</button></div>' +
      moduleClicksCard +
      '<div class="card"><h2>🔎 Diagnostyka bramki płatności</h2><p style="font-size:12px;color:var(--dim);line-height:1.5">Sprawdza połączenie serwera ze Stripe i cztery skonfigurowane ceny. To jest odczyt — nie tworzy Checkoutu ani nie pobiera pieniędzy.</p><button class="btn" type="button" onclick="window.npCheckStripeConfig()">Sprawdź Stripe bez płatności</button><div id="npAdminStripeDiag" style="font-size:12px;line-height:1.6;margin-top:10px"></div></div>' +
      '<div class="card"><h2>📱 Połącz telefon z kontem właściciela</h2><small style="color:var(--dim);line-height:1.5">Na tym urządzeniu wygeneruj jednorazowy kod, a następnie wpisz go na telefonie w panelu właściciela. Kod wygasa po 10 minutach i działa tylko raz.</small><button class="btn" onclick="window.npCreateAdminDeviceCode()">＋ Wygeneruj kod połączenia telefonu</button><div id="npAdminDeviceLink" style="font-size:12px;line-height:1.5"></div></div>' +
      '<div class="card"><h2>🎟️ Utwórz kod promocyjny</h2><label for="npPromoTier">Pakiet</label><select id="npPromoTier"><option value="pro">PRO</option><option value="warsztat">WARSZTAT</option></select><label for="npPromoDuration">Czas dostępu</label><select id="npPromoDuration"><option value="3">3 dni</option><option value="7">7 dni</option></select><div class="grid2"><div><label for="npPromoMax">Maks. użyć</label><input id="npPromoMax" type="number" min="1" max="10000" value="1"></div><div><label for="npPromoExpires">Ważność kodu (dni)</label><input id="npPromoExpires" type="number" min="1" max="365" value="14"></div></div><label for="npPromoLabel">Opis kampanii (opcjonalnie)</label><input id="npPromoLabel" maxlength="120" placeholder="np. testy znajomych / konkurs"><button class="btn" onclick="window.npCreatePromo()">＋ Generuj kod</button>' +
      (newCode ? '<div class="entry" style="border-color:var(--hero)"><b>Nowy kod — pokaż go odbiorcy tylko teraz</b><input id="npPromoCreatedCode" readonly value="' + esc(newCode) + '"><button class="btn" onclick="navigator.clipboard.writeText(document.getElementById(\'npPromoCreatedCode\').value).then(()=>alert(\'Skopiowano kod.\')).catch(()=>alert(\'Skopiuj kod ręcznie.\'))">Skopiuj kod</button></div>' : '') +
      '</div><div class="card"><h2>📋 Kody promocyjne</h2>' + rows + '</div>' +
      aiBudgetCard + '<div class="card"><h2>🧾 Historia wykorzystania kodów</h2><small style="color:var(--dim)">Maksymalnie 100 ostatnich wpisów. Pokazujemy skrócone ID konta, bez adresów e-mail. Historia jest przechowywana przez 12 miesięcy.</small>' + redemptionRows + '</div>' +
      '<div class="card"><button class="btn" onclick="if(typeof navBack===\'function\')navBack();else nav(\'settings\')">← Wróć do ustawień</button></div>';
  }
  window.npOpenAdminPanel = async function() {
    if (!API) { alert('Panel dostępny wyłącznie w oficjalnej aplikacji.'); return; }
    const token = tokenGet();
    if (token) {
      try {
        const data = await fetchAdminData();
        renderAdminPanel(data.stats, data.promos, data.redemptions, data.aiBudget, '', data.moduleClicks);
        return;
      } catch (error) {
        if (error.status !== 401 && error.status !== 403) {
          alert(friendlyError(error, 'otworzyć panelu ADMINA'));
          return;
        }
      }
    }
    const key = window.prompt('Aktywacja lub połączenie ADMINA. Na telefonie wpisz jednorazowy kod wygenerowany w działającym panelu właściciela na drugim urządzeniu. Kod działa 10 minut. Przy pierwszej aktywacji wpisz kod aktywacyjny administratora:');
    if (!key) return;
    try {
      const activationCode = key.trim();
      let data;
      if (/^NP-MOB-[A-F0-9]{24}$/i.test(activationCode)) {
        // Pair the existing owner account directly; do not create an unused anonymous account on the phone.
        data = await api('/api/admin/mobile-login', { code: activationCode }, 'POST', '');
      } else {
        const userToken = await accountEnsure();
        data = await api('/api/admin/bootstrap', { key: activationCode }, 'POST', userToken);
      }
      if (data.token) {
        localStorage.setItem(TOKEN_KEY, data.token);
        const ownerAccount = await api('/api/me', undefined, 'GET', data.token);
        savePlan(ownerAccount, data.token);
      }
      alert(data.message || 'Uprawnienia administratora aktywowane.');
      const panel = await fetchAdminData();
      renderAdminPanel(panel.stats, panel.promos, panel.redemptions, panel.aiBudget, '', panel.moduleClicks);
    } catch (error) {
      alert(friendlyError(error, 'aktywować lub połączyć panelu ADMINA') + (error.message ? '\n' + error.message : ''));
    }
  };
  window.npCreateAdminDeviceCode = async function() {
    const root = document.getElementById('npAdminDeviceLink');
    if (root) root.textContent = 'Generuję jednorazowy kod…';
    try {
      const token = tokenGet();
      if (!token) throw new Error('Zaloguj się na konto administratora.');
      const result = await api('/api/admin/device-link', {}, 'POST', token);
      const code = String(result.code || '');
      if (!/^NP-MOB-[A-F0-9]{24}$/.test(code)) throw new Error('Serwer nie zwrócił prawidłowego kodu połączenia.');
      if (root) root.innerHTML = '<div style="color:var(--hero);margin:8px 0">Kod ważny 10 minut · do użycia jeden raz</div>' +
        '<input id="npAdminDeviceCode" autocomplete="off" readonly value="' + esc(code) + '">' +
        '<button class="btn" onclick="navigator.clipboard.writeText(document.getElementById(&quot;npAdminDeviceCode&quot;).value).then(()=>alert(&quot;Skopiowano kod połączenia.&quot;)).catch(()=>alert(&quot;Skopiuj kod ręcznie.&quot;))">Skopiuj kod</button>';
    } catch (error) {
      if (root) root.textContent = friendlyError(error, 'wygenerować kodu połączenia') + (error.message ? ' ' + error.message : '');
    }
  };
  window.npCheckStripeConfig = async function() {
    const root = document.getElementById('npAdminStripeDiag');
    if (!root) return;
    root.textContent = 'Sprawdzam konfigurację po stronie serwera…';
    try {
      const token = tokenGet();
      if (!token) throw new Error('Zaloguj się na konto administratora.');
      const result = await api('/api/admin/stripe-diagnostics', undefined, 'GET', token);
      const reasonLabels = {
        ok: 'OK',
        missing_price_id: 'Brak identyfikatora ceny w konfiguracji',
        missing_secret: 'Brak sekretu Stripe',
        network_error: 'Serwer nie może połączyć się ze Stripe',
        stripe_key_rejected: 'Stripe odrzucił klucz API — sprawdź LIVE/TEST',
        stripe_api_error: 'Stripe zwrócił błąd API',
        price_inactive_or_mismatch: 'Cena nieaktywna lub inny identyfikator',
        livemode_mismatch: 'Niezgodny tryb LIVE/TEST',
        currency_mismatch: 'Niezgodna waluta (wymagane PLN)',
        interval_mismatch: 'Niezgodny okres rozliczenia', one_time_type_or_amount_mismatch: 'Niezgodny typ pakietu jednorazowego lub kwota',
        invalid_amount: 'Nieprawidłowa kwota'
      };
      const row = (label, ok, detail) => '<div style="padding:7px 0;border-bottom:1px solid var(--line)"><b>' + (ok ? '✅ ' : '❌ ') + esc(label) + '</b><div style="color:var(--dim)">' + esc(detail) + '</div></div>';
      const infoRow = (label, detail) => '<div style="padding:7px 0;border-bottom:1px solid var(--line)"><b>ℹ️ ' + esc(label) + '</b><div style="color:var(--dim)">' + esc(detail) + '</div></div>';
      const keyKindLabel = result.stripeSecretKind === 'standard' ? 'standardowy klucz tajny' : result.stripeSecretKind === 'restricted' ? 'klucz ograniczony (restricted)' : result.stripeSecretKind === 'missing' ? 'brak' : 'nierozpoznany';
      const keyModeLabel = result.stripeSecretMode ? result.stripeSecretMode.toUpperCase() : 'nie można rozpoznać trybu po prefiksie';
      let output = row('Worker włączony', result.productionEnabled === true, result.productionEnabled ? 'PRODUCTION_ENABLED = true' : 'PRODUCTION_ENABLED nie jest true') +
        row('Tryb środowiska Stripe', result.expectedMode === 'live', 'Oczekiwany tryb: ' + String(result.expectedMode || 'brak')) +
        row('Sekret Stripe istnieje', result.stripeSecretConfigured === true, result.stripeSecretConfigured ? 'Sekret jest skonfigurowany; jego treść nie jest wyświetlana.' : 'STRIPE_SECRET_KEY nie jest skonfigurowany') +
        infoRow('Typ klucza Stripe', 'Wykryto: ' + keyKindLabel + '. Wartość sekretu nie jest wyświetlana.') +
        row('Tryb klucza Stripe', result.stripeSecretModeMatchesExpected === true, 'Wykryty tryb: ' + keyModeLabel + ' · oczekiwany: ' + String(result.expectedMode || 'brak')) +
        row('Sekret bez białych znaków na końcach', result.stripeSecretHasOuterWhitespace !== true, result.stripeSecretHasOuterWhitespace ? 'Wykryto spację lub znak końca linii poza treścią klucza.' : 'Nie wykryto spacji ani znaku końca linii na początku lub końcu sekretu.') +
        row('Adresy powrotu Checkout', result.checkoutReturnUrlsValid === true, result.checkoutReturnUrlsValid ? 'HTTPS i zgodny adres aplikacji' : 'Adresy powrotu są nieprawidłowe lub niezgodne z adresem aplikacji') +
        row('Adres aplikacji', result.appBaseConfigured === true, result.appBaseConfigured ? 'APP_BASE_URL jest ustawiony' : 'Brak APP_BASE_URL');
      (Array.isArray(result.prices) ? result.prices : []).forEach(price => {
        const good = price.valid === true;
        let detail = reasonLabels[price.reason] || 'Wynik: ' + String(price.reason || 'nieznany');
        if (price.stripeHttpStatus) detail += ' · HTTP ' + price.stripeHttpStatus;
        if (price.stripeErrorCode) detail += ' · kod: ' + price.stripeErrorCode;
        if (price.stripeErrorType) detail += ' · typ: ' + price.stripeErrorType;
        if (price.stripeErrorHint) detail += ' · ' + price.stripeErrorHint;
        if (price.stripeRequestId) detail += ' · Request ID: ' + price.stripeRequestId;
        if (price.currency && price.interval) detail += ' · ' + price.currency.toUpperCase() + ' · ' + price.interval + (price.intervalCount > 1 ? ' × ' + price.intervalCount : ''); else if (price.currency && price.type === 'one_time') detail += ' · ' + price.currency.toUpperCase() + ' · one_time' + (Number.isFinite(Number(price.amount)) ? ' · ' + (Number(price.amount) / 100).toFixed(2).replace('.', ',') + ' zł' : '');
        output += row(price.label || price.key, good, detail);
      });
      output = row('Wynik całościowy', result.ready === true, result.ready ? 'Konfiguracja jest gotowa do uruchomienia płatności.' : 'Konfiguracja wymaga poprawki; niżej widać konkretny powód.') + output;
      root.innerHTML = output + '<div style="color:var(--dim);font-size:11px;margin-top:8px">Sprawdzono: ' + esc(result.checkedAt || '') + '. Wykonano wyłącznie żądania GET do API Stripe.</div>';
    } catch (error) {
      root.textContent = friendlyError(error, 'sprawdzić konfiguracji Stripe') + (error && error.status ? ' (HTTP ' + error.status + ')' : '');
    }
  };

  window.npCreatePromo = async function() {
    try {
      const tier = document.getElementById('npPromoTier')?.value;
      const durationDays = Number(document.getElementById('npPromoDuration')?.value);
      const maxRedemptions = Number(document.getElementById('npPromoMax')?.value);
      const expiresInDays = Number(document.getElementById('npPromoExpires')?.value);
      const label = document.getElementById('npPromoLabel')?.value || '';
      const token = tokenGet();
      if (!token) throw new Error('Zaloguj się na konto administratora.');
      const created = await api('/api/admin/promos', { tier, durationDays, maxRedemptions, expiresInDays, label }, 'POST', token);
      const panel = await fetchAdminData();
      renderAdminPanel(panel.stats, panel.promos, panel.redemptions, panel.aiBudget, created.code, panel.moduleClicks);
    } catch (error) {
      alert(friendlyError(error, 'utworzyć kodu promocyjnego') + (error.message ? '\n' + error.message : ''));
    }
  };
  window.npDisablePromo = async function(id) {
    if (!id || !confirm('Wyłączyć ten kod promocyjny? Dotychczas przyznane dostępy pozostaną ważne do końca okresu.')) return;
    try {
      const token = tokenGet();
      await api('/api/admin/promos/disable', { id }, 'POST', token);
      const panel = await fetchAdminData();
      renderAdminPanel(panel.stats, panel.promos, panel.redemptions, panel.aiBudget, '', panel.moduleClicks);
    } catch (error) {
      alert(friendlyError(error, 'wyłączyć kodu promocyjnego') + (error.message ? '\n' + error.message : ''));
    }
  };
  window.npRedeemPromo = async function() {
    const input = document.getElementById('npPromoCode');
    const code = input && input.value ? input.value.trim().toUpperCase() : '';
    if (!code) { alert('Wpisz kod promocyjny.'); return; }
    try {
      const token = await accountEnsure();
      const data = await api('/api/promo/redeem', { code }, 'POST', token);
      await refresh(true);
      alert(data.message || ('Aktywowano dostęp ' + String(data.tier || '').toUpperCase() + ' na ' + data.durationDays + ' dni.'));
      renderPlansBridge();
    } catch (error) {
      alert(friendlyError(error, 'aktywować kodu promocyjnego') + (error.message ? '\n' + error.message : ''));
    }
  };

  window.npCloudBackupSave = async function(payloadData) {
    try {
      const license = typeof window.naprawnikGetVerifiedLicense === 'function' ? window.naprawnikGetVerifiedLicense() : null;
      if (!license || license.verified !== true || !['pro', 'warsztat'].includes(license.tier) || !license.token) {
        alert('Synchronizacja kopii zapasowej w chmurze wymaga aktywnego planu PRO lub WARSZTAT.');
        return false;
      }
      const key = 'pro:workshop_backup';
      const currentRes = await api('/api/data?key=' + encodeURIComponent(key), undefined, 'GET', license.token);
      const currentItem = currentRes && currentRes.item ? currentRes.item : null;
      const revision = currentItem ? Number(currentItem.revision || 0) : 0;
      const updatedAt = Math.max(Date.now(), currentItem ? Number(currentItem.updated_at || 0) + 1 : 0);
      await api('/api/data', { key, value: payloadData, revision, updatedAt }, 'PUT', license.token);
      alert('☁️ Kopia zapasowa warsztatu została bezpiecznie zapisana na Twoim koncie w chmurze.');
      return true;
    } catch (error) {
      alert(friendlyError(error, 'zapisać kopii w chmurze') + (error.message ? '\n' + error.message : ''));
      return false;
    }
  };

  window.npCloudBackupRestore = async function() {
    try {
      const license = typeof window.naprawnikGetVerifiedLicense === 'function' ? window.naprawnikGetVerifiedLicense() : null;
      if (!license || license.verified !== true || !['pro', 'warsztat'].includes(license.tier) || !license.token) {
        alert('Pobranie kopii zapasowej z chmury wymaga aktywnego planu PRO lub WARSZTAT.');
        return null;
      }
      const key = 'pro:workshop_backup';
      const res = await api('/api/data?key=' + encodeURIComponent(key), undefined, 'GET', license.token);
      if (!res || !res.item || !res.item.json_value) {
        alert('Brak zapisanej kopii zapasowej w chmurze dla tego konta.');
        return null;
      }
      const parsed = typeof res.item.json_value === 'string' ? JSON.parse(res.item.json_value) : res.item.json_value;
      return { payload: parsed, updatedAt: res.item.updated_at, revision: res.item.revision };
    } catch (error) {
      alert(friendlyError(error, 'pobrać kopii z chmury') + (error.message ? '\n' + error.message : ''));
      return null;
    }
  };

  window.npPhotoDiagnosis = async function(formData, options) {
    if (isFreeAccessMode()) {
      throw new Error('Zewnętrzne API AI jest wyłączone (zero kosztów API). Skorzystaj z darmowego Lokalnego Asystenta Offline.');
    }
    const license = typeof window.naprawnikGetVerifiedLicense === 'function'
      ? window.naprawnikGetVerifiedLicense()
      : null;
    if (!license || license.verified !== true ||
        !['pro', 'warsztat'].includes(license.tier) ||
        !Number.isFinite(Number(license.exp)) || Number(license.exp) <= Date.now() ||
        typeof license.token !== 'string' || !license.token) {
      throw new Error('Do analizy zdjęć AI potrzebny jest aktywny abonament PRO lub WARSZTAT.');
    }
    if (!API) throw new Error('Płatności i analiza AI są wyłączone dla tej domeny. Otwórz oficjalną aplikację NAPRAWNIK.');
    if (!formData || typeof formData.append !== 'function') throw new Error('Nie udało się przygotować formularza zdjęć.');
    const response = await fetch(API + '/api/photo-diagnosis', {
      method: 'POST',
      headers: { Accept: 'application/json', Authorization: 'Bearer ' + license.token },
      body: formData,
      credentials: 'omit',
      cache: 'no-store',
      signal: options && options.signal
    });
    let data = {};
    try { data = await response.json(); } catch (_) {}
    if (!response.ok) {
      const error = new Error(data.error || ('Usługa analizy AI zwróciła HTTP ' + response.status));
      error.status = response.status;
      throw error;
    }
    return data;
  };
  document.addEventListener('click', async event => {
    const button = event.target.closest('[data-one-time-tier][data-one-time-days], [data-plan][data-interval], .np-buy, [data-np-copy], [data-np-download-key], [data-np-refresh], [data-np-portal], [data-np-logout], [data-np-activate], [data-billing-nav]');
    if (!button) return;
    if (button.hasAttribute('data-one-time-tier')) { await checkoutOneTime(button.dataset.oneTimeTier, Number(button.dataset.oneTimeDays)); return; }
    if (button.hasAttribute('data-billing-nav')) { if (typeof nav === 'function') nav('plans'); return; }
    if (button.dataset.plan && button.dataset.interval) { await checkout(button.dataset.plan, button.dataset.interval); return; }
    if (button.hasAttribute('data-np-copy')) { window.licCopy(); return; }
    if (button.hasAttribute('data-np-download-key')) { window.licDownloadKey(); return; }
    if (button.hasAttribute('data-np-refresh')) { await refresh(false); renderPlansBridge(); return; }
    if (button.hasAttribute('data-np-portal')) { await window.openBillingPortal(); return; }
    if (button.hasAttribute('data-np-logout')) { window.licDeactivate(); return; }
    if (button.hasAttribute('data-np-activate')) { await window.licActivateInput(); }
  });
  window.npBillingBoot = async function() {
    const query = new URLSearchParams(location.search);
    const returned = query.get('checkout') === 'success' || query.has('session_id') || query.get('billing') === 'success';
    const cancelled = query.get('checkout') === 'cancelled' || query.get('billing') === 'cancelled';
    const billing = query.has('billing');
    if (returned || cancelled || billing) history.replaceState(null, '', location.pathname);
    if (isFreeAccessMode() && !returned && !cancelled) {
      if (typeof updatePlanBadge === 'function') updatePlanBadge();
      return;
    }
    let preCheckout = null;
    if (returned) {
      try {
        const raw = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('naprawnik_pre_checkout_state') : null;
        if (raw) {
          preCheckout = JSON.parse(raw);
          sessionStorage.removeItem('naprawnik_pre_checkout_state');
        }
      } catch (_) {}
    }
    let tier = 'amator';
    const token = tokenGet();
    if (token) {
      const attempts = returned ? 8 : 1;
      for (let i = 0; i < attempts; i++) {
        tier = await refresh(true);
        const lic = typeof window.naprawnikGetVerifiedLicense === 'function' ? window.naprawnikGetVerifiedLicense() : null;
        const currentExp = lic && Number.isFinite(Number(lic.exp)) ? Number(lic.exp) : 0;
        const upgradedOrExtended = !preCheckout || preCheckout.tier === 'amator'
          ? tier !== 'amator'
          : (ORDER[tier] > ORDER[preCheckout.tier] || currentExp > Number(preCheckout.exp || 0));
        if (tier !== 'amator' && upgradedOrExtended) break;
        if (i + 1 < attempts) await delay(1500);
      }
    }
    if (returned) {
      if (API && typeof window.npLoadWallet === 'function') {
        try { await window.npLoadWallet(false); } catch (_) {}
      }
      if (tier !== 'amator') alert('Dziękujemy! Dostęp ' + NAMES[tier] + ' jest aktywny.');
      else alert('Płatność wróciła do aplikacji, ale potwierdzenie jeszcze nie dotarło. Za chwilę kliknij „Sprawdź abonament” w zakładce Plany.');
      renderPlansBridge();
    } else if (cancelled) {
      alert('Zakup został anulowany. Nie pobrano płatności.');
    }
  };
  // Replace the legacy, broken Netlify activation callbacks with the Cloudflare API path.
  window.licBoot = window.npBillingBoot;
  trackVisit();
  window.npBillingBoot();
})();
