import { money, type FinancialExtraction, type Finding, type Period, type Transaction } from '../../shared/assessment';
import type { ExtractedStatement } from './assessment-schema';

function minor(value: string) {
  const negative = value.startsWith('-');
  const [major, fraction] = value.replace('-', '').split('.');
  const result = Number(major) * 100 + Number(fraction);
  return negative ? -result : result;
}

function addMonths(start: string, end: string) {
  return (Number(end.slice(0, 4)) - Number(start.slice(0, 4))) * 12
    + Number(end.slice(5, 7)) - Number(start.slice(5, 7)) + 1;
}

function nextDay(date: string) {
  const next = new Date(date + 'T00:00:00Z');
  next.setUTCDate(next.getUTCDate() + 1);
  return next.toISOString().slice(0, 10);
}

function classifyTransaction(transaction: ExtractedStatement['transactions'][number]): Transaction['category'] {
  // Explicit descriptions and transfer direction take precedence over an inferred category.
  if (transaction.valueUncertain) return 'Uncertain';
  if (minor(transaction.credit) > 0) {
    return /\bsalary\b/i.test(transaction.description) ? 'Salary' : 'Other income';
  }
  const description = transaction.description;
  if (/\bhousehold\b/i.test(description)) return 'Household';
  if (/\brent\b/i.test(description)) return 'Housing';
  if (/\bgrocer(?:y|ies)\b/i.test(description)) return 'Groceries';
  if (/\btransport\b/i.test(description)) return 'Transport';
  if (/\belectricity\b|\bwater\b|\butilities\b/i.test(description)) return 'Utilities';
  if (/\binsurance\b/i.test(description)) return 'Insurance';
  if (/\b(?:account fee|bank fee|bank charge)\b/i.test(description)) return 'Fees';
  if (/\bpersonal spending\b/i.test(description)) return 'Personal spending';
  if (transaction.category === 'Salary' || transaction.category === 'Other income') return 'Uncertain';
  return transaction.category;
}

export function calculateFinancials(data: ExtractedStatement, pageCount: number): FinancialExtraction {
  const periods: Period[] = data.periods.map(period => ({
    startDate: period.startDate, endDate: period.endDate, page: period.page,
    openingMinor: minor(period.opening), creditsMinor: minor(period.credits),
    debitsMinor: minor(period.debits), closingMinor: minor(period.closing),
  }));
  const transactions: Transaction[] = data.transactions.map(transaction => ({
    date: transaction.date, description: transaction.description, page: transaction.page,
    debitMinor: minor(transaction.debit), creditMinor: minor(transaction.credit),
    balanceMinor: minor(transaction.balance), category: classifyTransaction(transaction), uncertain: transaction.valueUncertain,
  }));
  const findings: Finding[] = [];
  function finding(id: string, severity: Finding['severity'], title: string, detail: string, pages: number[]) {
    findings.push({ id, severity, title, detail, pages: [...new Set(pages)].sort((a, b) => a - b) });
  }

  const allPages = periods.map(period => period.page);
  const firstPeriod = periods[0];
  const lastPeriod = periods[periods.length - 1];
  const months = addMonths(data.startDate, data.endDate);
  if (months <= 0 || firstPeriod.startDate !== data.startDate || lastPeriod.endDate !== data.endDate) {
    finding('statement-period', 'error', 'Statement period inconsistent', 'The extracted statement date range does not match the page summaries.', allPages);
  }
  if (periods.length !== pageCount || new Set(allPages).size !== pageCount || allPages.some(page => page > pageCount)) {
    finding('page-coverage', 'error', 'Page coverage incomplete', 'The extracted page summaries do not cover every uploaded page exactly once.', []);
  }

  let balance = firstPeriod.openingMinor;
  let credits = 0;
  let debits = 0;
  let salaries = 0;
  const seen = new Set<string>();
  const suspiciousPages = new Set<number>();
  const duplicates = new Set<number>();
  const invalidPages = new Set<number>();
  const gapPages = new Set<number>();
  const salaryMonths = new Set<string>();
  const salaryPages = new Set<number>();

  periods.forEach((period, index) => {
    const previous = periods[index - 1];
    if (period.startDate > period.endDate || period.page !== index + 1 || (previous && nextDay(previous.endDate) !== period.startDate)) {
      gapPages.add(period.page);
    }
    if (period.openingMinor !== balance || period.creditsMinor < 0 || period.debitsMinor < 0) {
      suspiciousPages.add(period.page);
    }
    let pageCredits = 0;
    let pageDebits = 0;
    let previousDate = period.startDate;
    const rows = transactions.filter(transaction => transaction.page === period.page);
    if (!rows.length) invalidPages.add(period.page);
    for (const row of rows) {
      if (row.date < period.startDate || row.date > period.endDate || row.date < previousDate ||
          row.creditMinor < 0 || row.debitMinor < 0 || (row.creditMinor > 0) === (row.debitMinor > 0)) {
        invalidPages.add(row.page);
      }
      previousDate = row.date;
      const key = JSON.stringify([row.date, row.description, row.creditMinor, row.debitMinor, row.balanceMinor]);
      if (seen.has(key)) duplicates.add(row.page);
      seen.add(key);
      pageCredits += row.creditMinor;
      pageDebits += row.debitMinor;
      balance += row.creditMinor - row.debitMinor;
      if (balance !== row.balanceMinor) suspiciousPages.add(row.page);
      if (row.category === 'Salary' && row.creditMinor > 0 && !row.uncertain) {
        salaries += row.creditMinor;
        salaryMonths.add(row.date.slice(0, 7));
        salaryPages.add(row.page);
      }
    }
    if (pageCredits !== period.creditsMinor || pageDebits !== period.debitsMinor || balance !== period.closingMinor) {
      suspiciousPages.add(period.page);
    }
    credits += pageCredits;
    debits += pageDebits;
  });

  for (const row of transactions) if (!allPages.includes(row.page)) invalidPages.add(row.page);
  if (gapPages.size) finding('period-gaps', 'error', 'Statement period gap or overlap', 'Review the sequence of monthly statement periods.', [...gapPages]);
  if (invalidPages.size) finding('invalid-transactions', 'error', 'Transaction details inconsistent', 'Review transaction dates, amounts and page references.', [...invalidPages]);
  if (duplicates.size) finding('duplicate-transactions', 'error', 'Possible duplicate transactions', 'Identical extracted rows need to be checked against the statement.', [...duplicates]);
  if (suspiciousPages.size) finding('balances', 'error', 'Balance reconciliation failed', 'One or more running balances or printed period totals do not match the extracted movements.', [...suspiciousPages]);
  if (data.valueUncertainties.length || transactions.some(row => row.uncertain)) {
    finding('uncertain-extraction', 'error', 'Extraction needs review', 'The extraction includes uncertain statement values. Confirm the source rows before generating a report.', transactions.filter(row => row.uncertain).map(row => row.page));
  }
  const uncertainCategories = transactions.filter(row => row.category === 'Uncertain' && !row.uncertain);
  if (uncertainCategories.length) {
    finding('uncertain-categories', 'review', 'Transaction categories need review', 'The statement values reconcile, but some transaction purposes cannot be categorised reliably from their descriptions.', uncertainCategories.map(row => row.page));
  }

  const summary = {
    openingMinor: firstPeriod.openingMinor,
    creditsMinor: credits,
    debitsMinor: debits,
    netMinor: credits - debits,
    closingMinor: balance,
    salaryMinor: salaries,
    averageMonthlySalaryMinor: months > 0 ? Math.round(salaries / months) : 0,
    averageMonthlyExpenditureMinor: months > 0 ? Math.round(debits / months) : 0,
    transactionCount: transactions.length,
    months,
  };
  const reconciled = !findings.some(item => item.severity === 'error');

  if (reconciled) {
    finding('reconciliation', 'info', 'Balances reconcile', 'The running balances and each printed statement period reconcile with the extracted credits and debits.', allPages);
    if (salaryMonths.size >= 2) {
      finding('regular-salary', 'info', 'Recurring salary deposits', `Identified salary credits in ${salaryMonths.size} statement months, totalling ${money(salaries, data.currency)}.`, [...salaryPages]);
    }
    // A relative review signal only: non-salary credits exceeding the largest
    // identified salary payment. This is not a visa eligibility threshold.
    const largestSalary = Math.max(0, ...transactions.filter(row => row.category === 'Salary').map(row => row.creditMinor));
    for (const [index, row] of transactions.entries()) {
      if (row.creditMinor > largestSalary && largestSalary > 0 && row.category !== 'Salary') {
        finding(`large-credit-${index + 1}`, 'review', 'Large non-salary credit', `${row.date}: ${money(row.creditMinor, data.currency)} — ${row.description}. Review its source and purpose with supporting evidence if relevant.`, [row.page]);
      }
    }
    finding('evidence-scope', 'review', 'Evidence limitations', 'The statement alone does not establish the purpose of every transfer, the planned trip budget, the availability of other relevant evidence, or the document’s provenance.', []);
  }

  return {
    accountHolder: data.accountHolder, accountReference: data.accountReference,
    currency: data.currency, startDate: data.startDate, endDate: data.endDate,
    periods, transactions, summary, findings, reconciled,
  };
}
