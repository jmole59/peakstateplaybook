(() => {
  if (location.hostname !== 'peakstateplaybook.com' || window.pspGoogleAdsInitialized) return;
  window.pspGoogleAdsInitialized = true;

  const tagId = 'AW-18613521220';
  const preferenceKey = 'psp-ad-measurement-v1';
  let preference;
  try {
    preference = localStorage.getItem(preferenceKey);
  } catch {
    // A browser that blocks storage starts with advertising measurement disabled.
  }
  let loaded = false;
  const measurementPage = document.currentScript?.hasAttribute('data-purchase-measurement') === true;

  function loadTag() {
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
    });
    window.gtag('consent', 'update', { ad_storage: 'granted' });
    window.gtag('js', new Date());
    window.gtag('config', tagId, {
      allow_ad_personalization_signals: false,
      allow_enhanced_conversions: false,
      ...(measurementPage ? { send_page_view: false, page_referrer: '' } : {}),
    });

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + tagId;
    document.head.append(script);
  }

  if (measurementPage) {
    window.pspLoadPurchaseTag = () => {
      if (localStorage.getItem(preferenceKey) !== 'allow') return false;
      loadTag();
      return true;
    };
    return;
  }
  if (preference === 'allow') loadTag();

  const panel = document.createElement('section');
  panel.className = 'psp-cookie-panel';
  panel.setAttribute('aria-label', 'Advertising cookie preferences');
  panel.innerHTML = '<p>Allow optional advertising cookies to help us measure our Google Ads. Read our <a href="/privacy/#advertising-cookies">privacy policy</a>.</p><div><button type="button" data-choice="deny">Decline</button><button type="button" data-choice="allow">Allow</button></div>';

  const manage = document.querySelector('[data-ad-cookie-settings]');
  manage?.addEventListener('click', () => {
    if (!panel.isConnected) document.body.append(panel);
    panel.querySelector('button').focus();
  });

  panel.addEventListener('click', (event) => {
    const choice = event.target.dataset.choice;
    if (!choice) return;
    preference = choice;
    let saved = false;
    try {
      localStorage.setItem(preferenceKey, preference);
      saved = true;
    } catch {
      // Apply the choice for this page even if it cannot be saved.
    }
    panel.remove();
    manage?.focus();
    if (choice === 'allow') loadTag();
    if (choice === 'deny' && loaded) {
      window.gtag('consent', 'update', { ad_storage: 'denied' });
      if (saved) location.reload();
    }
  });

  if (preference !== 'allow' && preference !== 'deny') document.body.append(panel);
})();
