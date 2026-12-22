import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../public/scripts/consent.js', import.meta.url), 'utf8');

test('GA4 loads only after analytics consent', () => {
  const handlers = {};
  const scripts = [];
  const buttons = {
    '[data-accept-analytics]': { addEventListener: (_event, handler) => { handlers.accept = handler; } },
    '[data-reject-analytics]': { addEventListener: (_event, handler) => { handlers.reject = handler; } },
  };
  const panel = {
    dataset: { ga4Id: 'G-4M090W7NNX' }, hidden: true,
    querySelector: selector => buttons[selector],
  };
  const saved = new Map();
  const document = {
    cookie: '', head: { append: script => scripts.push(script) },
    createElement: () => ({}),
    getElementById: () => panel,
    querySelectorAll: () => [],
  };
  const context = {
    document, window: {}, location: { reload() {} },
    localStorage: {
      getItem: key => saved.get(key) || null,
      setItem: (key, value) => saved.set(key, value),
    },
  };
  runInNewContext(source, context);
  assert.equal(panel.hidden, false);
  assert.equal(scripts.length, 0);
  handlers.accept();
  assert.equal(panel.hidden, true);
  assert.equal(scripts.length, 1);
  assert.match(scripts[0].src, /G-4M090W7NNX/);
});
