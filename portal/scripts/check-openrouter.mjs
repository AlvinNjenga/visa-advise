import assert from 'node:assert/strict';

const base = 'http://127.0.0.1:5173';
const api = (path, options) => fetch(base + path, options);
const post = (path, body, cookie) => api(path, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Origin: base, ...(cookie ? { Cookie: cookie } : {}) },
  body: JSON.stringify(body),
});

const stages = process.argv.slice(2);
if (stages.some(stage => stage !== 'extraction' && stage !== 'report')) {
  throw new Error('Use extraction or report as the optional stage argument.');
}

assert.equal((await post('/api/openrouter/check', { stage: 'extraction' })).status, 401);
console.log('Unauthenticated model access denied');

const login = await post('/api/auth/sign-in', {
  email: process.env.DEMO_EMAIL,
  password: process.env.DEMO_PASSWORD,
});
assert.equal(login.status, 200, 'Could not sign in to the local demo account');
const cookie = login.headers.get('set-cookie')?.split(';')[0];
assert.ok(cookie, 'No session cookie returned');

try {
  assert.equal((await post('/api/openrouter/check', { stage: 'invalid' }, cookie)).status, 400);
  console.log('Invalid stage rejected');

  for (const stage of stages.length ? stages : ['extraction', 'report']) {
    const response = await post('/api/openrouter/check', { stage }, cookie);
    const result = await response.json();
    if (!response.ok) throw new Error(`${stage}: HTTP ${response.status}: ${result.error}`);
    assert.equal(result.status, 'ok');
    assert.equal(result.stage, stage);
    assert.ok(result.model.endsWith(':free'));
    assert.equal(result.usage.cost, 0);
    console.log(JSON.stringify(result, null, 2));
  }
} finally {
  await post('/api/auth/sign-out', {}, cookie);
}
