const destination = 'AW-18613521220/AjwtCK2Tk8UdEMSWz6tF';
const pendingKey = 'psp-camp-purchase-measurement';
const checkoutKey = 'psp-camp-checkout';
const preferenceKey = 'psp-ad-measurement-v1';
const productionHost = 'peakstateplaybook.com';
const relayPath = '/camps/purchase-measurement/';
const sentKey = (id) => 'psp-ads-purchase:' + id;

function validPurchase(purchase) {
  return purchase?.currency === 'AUD'
    && Number.isSafeInteger(purchase.amount) && purchase.amount > 0
    && /^camp_[a-f0-9]{32}$/.test(purchase.transactionId);
}

export function stageCampPurchase(token, purchase, browser = window) {
  if (browser.location.hostname !== productionHost || !validPurchase(purchase)) return false;
  try {
    const checkoutId = browser.sessionStorage.getItem(checkoutKey);
    if (!checkoutId || checkoutId !== token.split('.')[0]) return false;
    if (browser.localStorage.getItem(preferenceKey) !== 'allow'
        || browser.localStorage.getItem(sentKey(purchase.transactionId))) return false;
    browser.sessionStorage.setItem(pendingKey, JSON.stringify({
      amount: purchase.amount, currency: purchase.currency, transactionId: purchase.transactionId,
    }));
    browser.sessionStorage.removeItem(checkoutKey);
    return true;
  } catch {
    return false;
  }
}

export async function measureCampPurchase(browser = window) {
  const {location, sessionStorage, localStorage, navigator} = browser;
  if (location.hostname !== productionHost || location.pathname !== relayPath
      || location.search || location.hash) return false;

  let purchase;
  try {
    purchase = JSON.parse(sessionStorage.getItem(pendingKey));
    sessionStorage.removeItem(pendingKey);
  } catch {
    return false;
  }
  if (!validPurchase(purchase)) return false;

  async function send() {
    const key = sentKey(purchase.transactionId);
    if (localStorage.getItem(key) || !browser.pspLoadPurchaseTag?.()) return false;
    localStorage.setItem(key, '1');
    await new Promise((done) => {
      const timeout = browser.setTimeout(done, 1200);
      browser.gtag('event', 'conversion', {
        send_to: destination,
        value: purchase.amount / 100,
        currency: 'AUD',
        transaction_id: purchase.transactionId,
        page_referrer: '',
        event_callback: () => { browser.clearTimeout(timeout); done(); },
        event_timeout: 1000,
      });
    });
    return true;
  }
  try {
    return await (navigator.locks ? navigator.locks.request(sentKey(purchase.transactionId), send) : send());
  } catch {
    return false;
  }
}

if (typeof window !== 'undefined' && window.location.pathname === relayPath) {
  const returning = (() => {
    try { return history.state?.returnToCamp === true || Boolean(sessionStorage.getItem(pendingKey)); } catch { return false; }
  })();
  if (returning) {
    history.replaceState({returnToCamp:true}, '', location.pathname);
    // Independent of the tag callback, a blocked Google request must never hold up the booking.
    let returned = false;
    const returnToBooking = () => {
      if (returned) return;
      returned = true;
      window.clearTimeout(fallback);
      history.back();
    };
    const fallback = window.setTimeout(returnToBooking, 1800);
    document.querySelector('a').addEventListener('click', (event) => {
      event.preventDefault();
      returnToBooking();
    });
    measureCampPurchase().finally(returnToBooking);
  }
}
