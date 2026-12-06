import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { publicFiles } from '../scripts/build-static.mjs';

const source = readFileSync(new URL('../assets/google-ads.js', import.meta.url), 'utf8');

function visit({ saved, hostname = 'peakstateplaybook.com' } = {}) {
  const scripts = [];
  let choose;
  let reopen;
  const panel = {
    setAttribute() {},
    addEventListener(_, callback) { choose = (choice) => callback({ target: { dataset: { choice } } }); },
    remove() { this.isConnected = false; },
    querySelector() { return { focus() {} }; },
  };
  const window = {};
  const app = {
    window,
    location: { hostname, reload() { app.reloaded = true; } },
    localStorage: { getItem() { return saved; }, setItem(_, value) { saved = value; } },
    document: {
      createElement: (type) => type === 'script' ? {} : panel,
      querySelector: () => ({ addEventListener(_, callback) { reopen = callback; }, focus() {} }),
      head: { append(script) { scripts.push(script.src); } },
      body: { append(element) { element.isConnected = true; } },
    },
  };
  runInNewContext(source, app);
  return { scripts, window, panel, choose: (choice) => choose(choice), reopen: () => reopen(), app };
}

test('the shared head is installed on every public page and excluded from private confirmations and errors', () => {
  for (const path of publicFiles.filter((file) => file.endsWith('.html'))) {
    const head = readFileSync(new URL('../' + path, import.meta.url), 'utf8').split('</head>')[0];
    if (path === 'camps/purchase-measurement/index.html') assert.match(head, /data-purchase-measurement/);
    const copies = head.match(/\/assets\/google-ads\.js/g)?.length ?? 0;
    assert.equal(copies, ['camps/confirmation/index.html', '404.html'].includes(path) ? 0 : 1, path);
  }
});

test('fresh and declined visits send nothing until advertising cookies are allowed', () => {
  const fresh = visit();
  assert.deepEqual(fresh.scripts, []);
  assert.equal(fresh.window.dataLayer, undefined);
  fresh.choose('deny');
  assert.deepEqual(fresh.scripts, []);
  fresh.reopen();
  fresh.choose('allow');
  assert.deepEqual(fresh.scripts, ['https://www.googletagmanager.com/gtag/js?id=AW-18613521220']);
  const [defaults, update, init, config] = fresh.window.dataLayer;
  assert.equal(defaults[2].ad_storage, 'denied');
  assert.equal(defaults[2].ad_personalization, 'denied');
  assert.equal(update[2].ad_storage, 'granted');
  assert.equal(init[0], 'js');
  assert.equal(config[1], 'AW-18613521220');
  assert.deepEqual(visit({ saved: 'deny' }).scripts, []);
});

test('existing consent loads once and withdrawal takes effect on the next page load', () => {
  const visitor = visit({ saved: 'allow' });
  runInNewContext(source, visitor.app);
  assert.equal(visitor.scripts.length, 1);
  visitor.reopen();
  visitor.choose('deny');
  assert.equal(visitor.window.dataLayer.at(-1)[2].ad_storage, 'denied');
  assert.equal(visitor.app.reloaded, true);
});

test('preview hosts never load the production tag', () => {
  assert.deepEqual(visit({ saved: 'allow', hostname: 'example.netlify.app' }).scripts, []);
});
