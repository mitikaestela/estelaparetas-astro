const consentPanel = document.getElementById('cookie-consent');
if (consentPanel) {
  const measurementId = consentPanel.dataset.ga4Id;
  const storageKey = 'estela-analytics-consent-v1';
  const maxAge = 180 * 24 * 60 * 60 * 1000;
  const readChoice = () => {
    try { return JSON.parse(localStorage.getItem(storageKey)); } catch { return null; }
  };
  const saveChoice = choice => {
    try { localStorage.setItem(storageKey, JSON.stringify({ choice, at: Date.now() })); } catch { /* Consent still applies for this visit. */ }
  };
  const clearAnalyticsCookies = () => {
    for (const part of document.cookie.split(';')) {
      const name = part.split('=')[0].trim();
      if (!name.startsWith('_ga')) continue;
      document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax`;
      document.cookie = `${name}=; Max-Age=0; Path=/; Domain=.estelaparetas.es; SameSite=Lax`;
    }
  };
  let loaded = false;
  const loadAnalytics = () => {
    if (loaded || !/^G-[A-Z0-9]+$/.test(measurementId)) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied' });
    window.gtag('js', new Date());
    window.gtag('config', measurementId);
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.append(script);
  };
  const saved = readChoice();
  if (saved && Date.now() - saved.at < maxAge) {
    if (saved.choice === 'accepted') loadAnalytics();
  } else {
    clearAnalyticsCookies();
    consentPanel.hidden = false;
  }
  consentPanel.querySelector('[data-accept-analytics]')?.addEventListener('click', () => {
    saveChoice('accepted'); consentPanel.hidden = true; loadAnalytics();
  });
  consentPanel.querySelector('[data-reject-analytics]')?.addEventListener('click', () => {
    saveChoice('rejected'); consentPanel.hidden = true; clearAnalyticsCookies();
    if (loaded) location.reload();
  });
  document.querySelectorAll('[data-cookie-settings]').forEach(button => button.addEventListener('click', () => {
    consentPanel.hidden = false;
    consentPanel.querySelector('[data-reject-analytics]')?.focus();
  }));
}
