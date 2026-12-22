import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequestPost } from '../functions/api/contact.js';

const endpoint = 'https://estelaparetas.es/api/contact';
const env = { CF_EMAIL_API_TOKEN: 'test-key', CF_ACCOUNT_ID: 'test-account', CONTACT_FROM_EMAIL: 'contacto@estelaparetas.es' };

function submission(fields) {
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) form.set(key, value);
  return new Request(endpoint, { method: 'POST', body: form, headers: { Origin: 'https://estelaparetas.es' } });
}

test('sends validated contact details to the configured mailbox', async () => {
  const originalFetch = globalThis.fetch;
  let outbound;
  globalThis.fetch = async (_url, options) => {
    outbound = JSON.parse(options.body);
    return Response.json({ success: true, result: { message_id: 'test-message', delivered: ['info@estelaparetas.es'] } });
  };
  try {
    const response = await onRequestPost({
      request: submission({ name: 'Ana', email: 'ana@example.com', message: 'Hola' }), env,
    });
    assert.equal(response.status, 200);
    assert.equal(outbound.to, 'info@estelaparetas.es');
    assert.match(outbound.text, /ana@example.com/);
    assert.match(outbound.text, /Hola/);
  } finally { globalThis.fetch = originalFetch; }
});

test('rejects invalid addresses and missing mail configuration', async () => {
  const invalid = await onRequestPost({ request: submission({ email: 'bad' }), env });
  assert.equal(invalid.status, 400);
  const unconfigured = await onRequestPost({ request: submission({ email: 'ana@example.com' }), env: {} });
  assert.equal(unconfigured.status, 503);
});
