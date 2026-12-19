function setLang(lang) {
    if (lang !== 'en' && lang !== 'tr') return;
    document.body.className = 'lang-' + lang;
    document.documentElement.lang = lang;
    try { localStorage.setItem('portfolio-language', lang); } catch (e) {}
    updateThemeButton();
    document.querySelectorAll('.lang-btn').forEach(b => b.setAttribute('aria-pressed', String(b.textContent === lang.toUpperCase())));
    document.querySelectorAll('.lang-btn').forEach(b => {
      b.classList.toggle('active', b.textContent === lang.toUpperCase());
    });
  }
  function toggleMenu() {
    const open = document.querySelector('nav').classList.toggle('menu-open');
    document.querySelector('.menu-toggle').setAttribute('aria-expanded', String(open));
  }
  function closeMenu() {
    document.querySelector('nav').classList.remove('menu-open');
    document.querySelector('.menu-toggle').setAttribute('aria-expanded', 'false');
  }
  document.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  function updateThemeButton() {
    const dark = document.documentElement.dataset.theme === 'dark';
    const tr = document.documentElement.lang === 'tr';
    const button = document.querySelector('.theme-toggle');
    button.setAttribute('aria-label', tr ? (dark ? 'Aydınlık moda geç' : 'Karanlık moda geç') : (dark ? 'Switch to light mode' : 'Switch to dark mode'));
    button.title = button.getAttribute('aria-label');
    button.querySelector('span').textContent = dark ? '☀' : '☾';
  }
  function toggleTheme() {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    savedTheme = next;
    try { localStorage.setItem('portfolio-theme', next); } catch (e) {}
    updateThemeButton();
  }
  systemTheme.addEventListener('change', e => {
    if (savedTheme === 'light' || savedTheme === 'dark') return;
    document.documentElement.dataset.theme = e.matches ? 'dark' : 'light';
    updateThemeButton();
  });
  let savedLanguage;
  try { savedLanguage = localStorage.getItem('portfolio-language'); } catch (e) {}
  setLang(savedLanguage === 'tr' ? 'tr' : 'en');
  document.querySelectorAll('.copyright-year').forEach(element => {
    element.textContent = Math.max(2026, new Date().getFullYear());
  });

  const analyticsId = 'G-Y1R0YYR7GD';
  const consentLifetime = 180 * 24 * 60 * 60 * 1000;
  let analyticsLoaded = false;
  let consentChoice = null;
  function readConsent() {
    try {
      const value = JSON.parse(localStorage.getItem('portfolio-consent'));
      if (value && value.version === 1 && typeof value.analytics === 'boolean' &&
          Number.isFinite(value.timestamp) && value.timestamp <= Date.now() && Date.now() - value.timestamp < consentLifetime) return value;
    } catch (e) {}
    return null;
  }
  function startAnalytics() {
    window['ga-disable-' + analyticsId] = false;
    if (analyticsLoaded) return;
    analyticsLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function() { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', analyticsId, {
      cookie_expires: 180 * 24 * 60 * 60,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + analyticsId;
    document.head.appendChild(script);
  }
  function clearAnalyticsCookies() {
    const host = location.hostname;
    const domains = ['', ...host.split('.').map((_, i) => host.split('.').slice(i).join('.'))];
    document.cookie.split(';').forEach(cookie => {
      const name = cookie.split('=')[0].trim();
      if (!/^_ga(?:_|$)/.test(name)) return;
      domains.forEach(domain => {
        document.cookie = name + '=; Max-Age=0; path=/' + (domain ? '; domain=' + domain : '') + '; SameSite=Lax';
      });
    });
  }
  function saveConsent(analytics) {
    consentChoice = {version: 1, analytics, timestamp: Date.now()};
    try { localStorage.setItem('portfolio-consent', JSON.stringify(consentChoice)); } catch (e) {}
    window['ga-disable-' + analyticsId] = !analytics;
    const reloadRequired = !analytics && analyticsLoaded;
    if (analytics) startAnalytics(); else clearAnalyticsCookies();
    document.getElementById('consent-banner').hidden = true;
    document.getElementById('privacy-dialog').close();
    if (reloadRequired) location.reload();
  }
  function openPrivacy() {
    document.getElementById('analytics-choice').checked = consentChoice?.analytics === true;
    document.getElementById('privacy-dialog').showModal();
  }
  consentChoice = readConsent();
  window['ga-disable-' + analyticsId] = consentChoice?.analytics !== true;
  if (consentChoice?.analytics === true) startAnalytics();
  else clearAnalyticsCookies();
  document.getElementById('consent-banner').hidden = consentChoice !== null;
