import assert from 'node:assert/strict';
import { test } from 'node:test';
import { measureCampPurchase, stageCampPurchase } from '../assets/purchase-measurement.mjs';
import { campProxy } from '../netlify/functions/camp-bookings.mjs';

const id = 'ab996a70-a933-4f52-97aa-589750ba739a';
const token = id + '.' + 'a'.repeat(64);
const preferenceKey = 'psp-ad-measurement-v1';
const checkoutKey = 'psp-camp-checkout';
const payload = {amount: 13250, currency: 'AUD', transactionId: 'camp_' + 'b'.repeat(32)};

function storage(entries) {
  const map = new Map(entries);
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => map.set(key, value),
    removeItem: (key) => map.delete(key),
  };
}

function fixture() {
  const calls = [];
  const browser = {
    location: {hostname:'peakstateplaybook.com',pathname:'/camps/purchase-measurement/'},
    sessionStorage: storage([[checkoutKey,id]]),
    localStorage: storage([[preferenceKey,'allow']]),
    navigator: {},
    pspLoadPurchaseTag: () => browser.localStorage.getItem(preferenceKey) === 'allow',
    setTimeout, clearTimeout,
    gtag(...args) {
      calls.push(args);
      args[2].event_callback();
    },
  };
  return {calls, browser};
}

async function booking(status, testMode = false, amount = 13250, signedToken = token) {
  const url = 'https://peakstateplaybook.com/.netlify/functions/camp-bookings';
  const req = new Request(url, {
    method:'POST',
    headers:{origin:new URL(url).origin},
    body:JSON.stringify({action:'status',token:signedToken}),
  });
  const settings = {PSP_HUB_SERVICE_TOKEN:'test',PSP_PURCHASE_INGESTION_TOKEN:'test'};
  const fetchHub = async () => Response.json({
    ok:true, booking:{status,testMode,quote:{total:amount},email:'fixture@example.invalid'},
  });
  return (await campProxy(req, settings, fetchHub)).json();
}

test('only a live, server-verified paid booking with a positive integral amount yields measurement data', async () => {
  const first = (await booking('paid')).purchaseMeasurement;
  assert.equal(first.amount, 13250);
  assert.equal(first.currency, 'AUD');
  assert.match(first.transactionId, /^camp_[a-f0-9]{32}$/);
  assert.deepEqual(Object.keys(first).sort(), ['amount','currency','transactionId']);
  assert.deepEqual((await booking('paid')).purchaseMeasurement, first);
  for (const status of ['held','processing','reserved','failed','cancelled','expired','refunded']) {
    assert.equal((await booking(status)).purchaseMeasurement, undefined);
  }
  for (const scenario of [await booking('paid',true),await booking('paid',false,0),await booking('paid',false,1.25),await booking('paid',false,13250,'invalid')]) {
    assert.equal(scenario.purchaseMeasurement, undefined);
  }
});

test('sends the actual AUD value and opaque ID once, with no booking or customer data', async () => {
  const {browser,calls} = fixture();
  assert.equal(stageCampPurchase(token,{...payload,email:'fixture@example.invalid'},browser),true);
  assert.equal(await measureCampPurchase(browser),true);
  assert.equal(await measureCampPurchase(browser),false);
  browser.sessionStorage.setItem(checkoutKey,id);
  assert.equal(stageCampPurchase(token,payload,browser),false);
  assert.equal(calls.length,1);
  const [command,event,args] = calls[0];
  assert.equal(command,'event');
  assert.equal(event,'conversion');
  assert.equal(args.send_to,'AW-18613521220/AjwtCK2Tk8UdEMSWz6tF');
  assert.equal(args.value,132.5);
  assert.equal(args.currency,'AUD');
  assert.equal(args.transaction_id,payload.transactionId);
  assert.doesNotMatch(JSON.stringify(args), /fixture@example|ab996a70/);
});

test('prior bookings, preview hosts, denied consent and consent withdrawn between pages stay silent', async () => {
  const {browser,calls} = fixture();
  browser.sessionStorage.removeItem(checkoutKey);
  assert.equal(stageCampPurchase(token,payload,browser),false);
  browser.sessionStorage.setItem(checkoutKey,id);
  browser.location.hostname = 'preview.netlify.app';
  assert.equal(stageCampPurchase(token,payload,browser),false);
  browser.location.hostname = 'peakstateplaybook.com';
  browser.localStorage.setItem(preferenceKey,'deny');
  assert.equal(stageCampPurchase(token,payload,browser),false);
  browser.localStorage.setItem(preferenceKey,'allow');
  assert.equal(stageCampPurchase(token,payload,browser),true);
  browser.localStorage.setItem(preferenceKey,'deny');
  assert.equal(await measureCampPurchase(browser),false);
  assert.deepEqual(calls,[]);
});
