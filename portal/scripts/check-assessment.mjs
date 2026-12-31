import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { renderReview } from './render-review.mjs';

const base = 'http://127.0.0.1:5173';
const uploadPath = '/api/financial-checker/upload';
const assessmentPath = '/api/financial-checker/assessment';
const fixture = await readFile(new URL('../frontend/public/fixtures/synthetic-bank-statement.pdf', import.meta.url));
const expected = JSON.parse(await readFile(new URL('../fixtures/synthetic-bank-statement.expected.json', import.meta.url), 'utf8'));
const output = new URL('../output/', import.meta.url);
const maxAttempts = Number(process.env.ASSESSMENT_RATE_LIMIT_ATTEMPTS ?? 5);
assert.ok(Number.isInteger(maxAttempts) && maxAttempts >= 1 && maxAttempts <= 5);
await mkdir(output, { recursive: true });

const login = await fetch(base + '/api/auth/sign-in', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Origin: base },
  body: JSON.stringify({ email: process.env.DEMO_EMAIL, password: process.env.DEMO_PASSWORD }),
});
assert.equal(login.status, 200);
const cookie = login.headers.get('set-cookie').split(';')[0];

const post = (path, body) => fetch(base + path, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Origin: base, Cookie: cookie },
  body: JSON.stringify(body),
});

async function runStage(documentId, stage) {
  // The test may retry rate limits, whereas the portal itself exposes manual retry.
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const response = await post(assessmentPath, { documentId, stage });
    const data = await response.json();
    if (data.assessment) {
      await writeFile(new URL('assessment.latest.json', output), JSON.stringify(data.assessment, null, 2) + '\n');
    }
    if (response.ok) return data.assessment;
    console.log(`${stage}: HTTP ${response.status}, ${data.error}`);
    if (response.status !== 429 || attempt === maxAttempts) throw new Error(`${stage}: HTTP ${response.status}: ${data.error}`);
    const retryAfter = Number(response.headers.get('Retry-After') ?? 30);
    const seconds = Number.isFinite(retryAfter) ? Math.max(30, retryAfter) : 30;
    if (seconds > 60) throw new Error(`Provider requests a cooldown of ${seconds}s; retry later.`);
    console.log(`Retrying ${stage} after ${seconds}s`);
    await delay(seconds * 1000);
  }
}

try {
  const unauthorized = await fetch(base + assessmentPath, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  assert.equal(unauthorized.status, 401);
  const upload = await fetch(base + uploadPath, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/pdf', 'X-Document-Name': 'synthetic-bank-statement.pdf',
      'X-Visa-Route': 'uk-standard-visitor', Origin: base, Cookie: cookie,
    },
    body: fixture,
  });
  assert.equal(upload.status, 201);
  const { document } = await upload.json();
  assert.equal(document.pages, 3);
  console.log('Validated upload:', document.name, document.pages, 'pages');

  const extraction = await runStage(document.id, 'extraction');
  console.log('Extraction status:', extraction.status);
  console.log('Extraction usage:', JSON.stringify(extraction.calls));
  assert.equal(extraction.status, 'ready_for_report', JSON.stringify(extraction.extraction?.findings));
  const actual = extraction.extraction;
  const summary = actual.summary;
  assert.equal(actual.currency, expected.currency);
  assert.equal(actual.startDate, expected.statementStart);
  assert.equal(actual.endDate, expected.statementEnd);
  assert.equal(summary.transactionCount, expected.transactions.length);
  assert.equal(summary.openingMinor, expected.openingBalanceKes * 100);
  assert.equal(summary.creditsMinor, expected.totalCreditsKes * 100);
  assert.equal(summary.debitsMinor, expected.totalDebitsKes * 100);
  assert.equal(summary.netMinor, (expected.totalCreditsKes - expected.totalDebitsKes) * 100);
  assert.equal(summary.closingMinor, expected.closingBalanceKes * 100);
  assert.equal(summary.salaryMinor, expected.salaryTotalKes * 100);
  assert.equal(summary.averageMonthlySalaryMinor, 8500000);
  assert.equal(summary.averageMonthlyExpenditureMinor, 4906667);
  for (const [index, row] of expected.transactions.entries()) {
    const extracted = actual.transactions[index];
    assert.equal(extracted.date, row.date, `Transaction ${index + 1} date`);
    assert.equal(extracted.description.replace(/\s+/g, ' ').trim(), row.description.replace(/\s+/g, ' ').trim(), `Transaction ${index + 1} description`);
    assert.equal(extracted.debitMinor, row.debitKes * 100);
    assert.equal(extracted.creditMinor, row.creditKes * 100);
    assert.equal(extracted.balanceMinor, row.balanceKes * 100);
    assert.equal(extracted.page, Number(row.date.slice(5, 7)) - 8);
    if (row.description.includes('household')) assert.equal(extracted.category, 'Household');
    if (row.description.startsWith('Incoming transfer')) assert.equal(extracted.category, 'Other income');
  }
  const large = actual.findings.find(finding => finding.title === 'Large non-salary credit');
  assert.ok(large && large.detail.includes(expected.largeDeposit.date) && large.detail.includes('120,000.00'));
  assert.equal(extraction.calls.at(-1).usage.cost, 0);
  console.log('All 26 extracted rows, page references, totals, salary and large incoming transfer match the expected fixture.');

  const report = await runStage(document.id, 'report');
  assert.equal(report.status, 'completed');
  assert.deepEqual(report.extraction, actual);
  assert.equal(report.calls.at(-1).stage, 'report');
  assert.equal(report.calls.at(-1).usage.cost, 0);
  assert.equal(report.calls.reduce((cost, call) => cost + call.usage.cost, 0), 0);
  console.log('Report usage:', JSON.stringify(report.calls.at(-1)));
  console.log('Report narrative:', JSON.stringify(report.narrative, null, 2));
  const persisted = await fetch(base + assessmentPath, { headers: { Cookie: cookie } });
  assert.deepEqual((await persisted.json()).assessment, report);
  const repeated = await post(assessmentPath, { documentId: document.id, stage: 'report' });
  assert.deepEqual((await repeated.json()).assessment, report);
  console.log('Completed report is retained and repeated report requests do not repeat inference.');

  await writeFile(new URL('synthetic-financial-report.json', output), JSON.stringify(report, null, 2) + '\n');
  await writeFile(new URL('synthetic-financial-report.html', output), renderReview(report));
  console.log('Report saved to output/synthetic-financial-report.html');
} finally {
  await post('/api/auth/sign-out', {});
}
