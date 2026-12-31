import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PDFDocument } from 'pdf-lib';

const base = 'http://127.0.0.1:5173';
const path = '/api/financial-checker/upload';
const fixture = await readFile(new URL('../frontend/public/fixtures/synthetic-bank-statement.pdf', import.meta.url));
const fixtureName = 'synthetic-bank-statement.pdf';

function send(body, cookie, overrides = {}) {
  return fetch(base + path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/pdf',
      'X-Document-Name': encodeURIComponent(fixtureName),
      'X-Visa-Route': 'uk-standard-visitor',
      Origin: base,
      ...(cookie ? { Cookie: cookie } : {}),
      ...overrides,
    },
    body,
  });
}

async function login() {
  const response = await fetch(base + '/api/auth/sign-in', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: base },
    body: JSON.stringify({ email: process.env.DEMO_EMAIL, password: process.env.DEMO_PASSWORD }),
  });
  assert.equal(response.status, 200);
  return response.headers.get('set-cookie').split(';')[0];
}

async function signOut(cookie) {
  return fetch(base + '/api/auth/sign-out', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: base, Cookie: cookie },
    body: '{}',
  });
}

async function rejection(response, status, description) {
  assert.equal(response.status, status, description);
  assert.ok((await response.json()).error);
  console.log(`Passed: ${description} (HTTP ${status})`);
}

async function current(cookie) {
  const response = await fetch(base + path, { headers: { Cookie: cookie } });
  assert.equal(response.status, 200);
  return (await response.json()).document;
}

await rejection(await send(fixture), 401, 'Unauthenticated upload rejected');
const session = await login();
const secondSession = await login();

try {
  await rejection(await send(fixture, session, { 'X-Visa-Route': 'unknown' }), 400, 'Unsupported visa route rejected');
  await rejection(await send(fixture, session, { Origin: 'https://example.test' }), 403, 'Cross-origin upload rejected');
  await rejection(await send(fixture, session, { 'Content-Type': 'image/png' }), 415, 'Unsupported MIME type rejected');
  await rejection(await send(fixture, session, { 'X-Document-Name': 'statement.txt' }), 415, 'Unsupported extension rejected');
  await rejection(await send(new Uint8Array(), session), 400, 'Empty file rejected');
  await rejection(await send(Buffer.from('This is not a PDF'), session), 400, 'Invalid PDF signature rejected');
  await rejection(await send(fixture.subarray(0, fixture.length - 20), session), 400, 'Truncated PDF rejected');
  await rejection(await send(new Uint8Array(20 * 1024 * 1024 + 1), session), 413, 'Oversized document rejected');

  const tooManyPages = await PDFDocument.create();
  for (let page = 0; page < 51; page++) tooManyPages.addPage();
  await rejection(await send(await tooManyPages.save(), session), 400, 'PDF over page limit rejected');

  const maximumPages = await PDFDocument.create();
  for (let page = 0; page < 50; page++) maximumPages.addPage();
  const maximumAccepted = await send(await maximumPages.save(), session, { 'X-Document-Name': 'maximum-pages.pdf' });
  assert.equal(maximumAccepted.status, 201);
  assert.equal((await maximumAccepted.json()).document.pages, 50);
  console.log('Passed: a 50-page PDF accepted at the page limit');

  const accepted = await send(fixture, session);
  assert.equal(accepted.status, 201, JSON.stringify(await accepted.clone().json()));
  const { document } = await accepted.json();
  assert.equal(document.name, fixtureName);
  assert.equal(document.size, fixture.length);
  assert.equal(document.pages, 3);
  assert.ok(document.id);
  assert.deepEqual(await current(session), document);
  assert.equal(await current(secondSession), null);
  console.log('Passed: synthetic three-page PDF uploaded, validated and retained only for its session');

  await rejection(await send(Buffer.from('invalid replacement'), session), 400, 'Invalid replacement rejected');
  assert.deepEqual(await current(session), document);
  const replacement = await send(fixture, session, { 'X-Document-Name': 'replacement.pdf' });
  assert.equal(replacement.status, 201);
  const replaced = (await replacement.json()).document;
  assert.notEqual(replaced.id, document.id);
  assert.equal(replaced.name, 'replacement.pdf');
  assert.deepEqual(await current(session), replaced);
  console.log('Passed: replacement updated existing upload');

  const removed = await fetch(base + path, {
    method: 'DELETE',
    headers: { Cookie: session, 'Content-Type': 'application/json', Origin: base },
  });
  assert.equal(removed.status, 200);
  assert.equal(await current(session), null);
  console.log('Passed: uploaded document removed');
  assert.equal((await send(fixture, session)).status, 201);
  assert.equal((await signOut(session)).status, 200);
  await rejection(await fetch(base + path, { headers: { Cookie: session } }), 401, 'Signed-out session cannot access upload');
} finally {
  await signOut(session);
  await signOut(secondSession);
}
