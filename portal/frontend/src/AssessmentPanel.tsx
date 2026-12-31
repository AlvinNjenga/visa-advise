import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, ClipboardCheck, Printer } from 'lucide-react';
import { money, type Assessment, type FinancialExtraction } from '../../shared/assessment';
import type { StatementReceipt } from '../../shared/financial-checker';

const path = '/api/financial-checker/assessment';
type Stage = 'extraction' | 'report';

function isRunning(assessment: Assessment | null) {
  return assessment?.status === 'extracting' || assessment?.status === 'reporting';
}

function Totals({ data }: { data: FinancialExtraction }) {
  const { summary, currency } = data;
  const format = (minor: number) => money(minor, currency);
  const metrics = [
    ['Opening balance', format(summary.openingMinor)],
    ['Total deposits', format(summary.creditsMinor)],
    ['Total expenditure', format(summary.debitsMinor)],
    ['Net cash flow', format(summary.netMinor)],
    ['Closing balance', format(summary.closingMinor)],
    ['Salary income', format(summary.salaryMinor)],
    ['Average monthly salary', format(summary.averageMonthlySalaryMinor)],
    ['Average monthly expenditure', format(summary.averageMonthlyExpenditureMinor)],
    ['Transactions', summary.transactionCount.toString()],
  ];
  return <div className="financial-metrics">
    {metrics.map(([label, value]) => <div className="financial-metric" key={label}><span>{label}</span><strong>{value}</strong></div>)}
  </div>;
}

function MonthlyChart({ data }: { data: FinancialExtraction }) {
  const peak = Math.max(1, ...data.periods.map(period => Math.max(period.creditsMinor, period.debitsMinor)));
  return <div className="monthly-chart">
    <div className="chart-legend"><span><i className="income-bar" /> Deposits</span><span><i className="expense-bar" /> Expenditure</span></div>
    {data.periods.map(period => <div className="chart-period" key={period.page}>
      <strong>{new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(period.startDate + 'T00:00:00Z'))}</strong>
      <div className="chart-row"><div className="bar-track"><div className="income-bar" style={{ width: `${period.creditsMinor / peak * 100}%` }} /></div><span>{money(period.creditsMinor, data.currency)}</span></div>
      <div className="chart-row"><div className="bar-track"><div className="expense-bar" style={{ width: `${period.debitsMinor / peak * 100}%` }} /></div><span>{money(period.debitsMinor, data.currency)}</span></div>
    </div>)}
  </div>;
}

function Transactions({ data }: { data: FinancialExtraction }) {
  return <div className="report-table-wrap"><table className="report-table">
    <thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Debit</th><th>Credit</th><th>Balance</th><th>Page</th></tr></thead>
    <tbody>{data.transactions.map((row, index) => <tr key={index}><td>{row.date}</td><td>{row.description}</td><td>{row.category}</td><td>{money(row.debitMinor, data.currency)}</td><td>{money(row.creditMinor, data.currency)}</td><td>{money(row.balanceMinor, data.currency)}</td><td>{row.page}</td></tr>)}</tbody>
  </table></div>;
}

function Findings({ assessment }: { assessment: Assessment }) {
  return <div className="report-findings">
    {assessment.extraction?.findings.map(finding => <article key={finding.id} className={`report-finding ${finding.severity}`}>
      <span className="finding-label">{finding.severity === 'review' ? 'Review' : finding.severity === 'error' ? 'Discrepancy' : 'Information'}</span>
      <h3>{finding.title}</h3><p>{finding.detail}</p>
      {assessment.narrative && <p>{assessment.narrative.findings.find(item => item.id === finding.id)?.explanation}</p>}
      <small>{finding.pages.length ? `Source: PDF page${finding.pages.length > 1 ? 's' : ''} ${finding.pages.join(', ')}` : 'Assessment scope'}</small>
    </article>)}
  </div>;
}

function Report({ assessment }: { assessment: Assessment }) {
  const data = assessment.extraction!;
  const narrative = assessment.narrative!;
  return <article className="financial-report" id="financial-report">
    <div className="report-title">
      <div><p className="eyebrow">Visa Advise Me · Financial Checker</p><h2>Financial evidence report</h2><p>{data.accountHolder} · {data.accountReference} · {data.startDate} to {data.endDate}</p></div>
      <button className="outline-button print-button" onClick={() => window.print()}><Printer size={16} /> Print report</button>
    </div>
    <div className="report-status"><CheckCircle2 size={17} /> Reconciled · Human review requested</div>
    <p className="report-note">Internal test report. This report assesses statement evidence and does not establish visa eligibility or approval.</p>
    <h3 className="report-section-title">Executive summary</h3><p>{narrative.executiveSummary}</p>
    <h3 className="report-section-title">Financial overview</h3><Totals data={data} />
    <h3 className="report-section-title">Income and expenditure</h3><p><strong>Income.</strong> {narrative.incomeAnalysis}</p><p><strong>Expenditure.</strong> {narrative.expenditureAnalysis}</p>
    <MonthlyChart data={data} />
    <h3 className="report-section-title">Findings and evidence</h3><Findings assessment={assessment} />
    <h3 className="report-section-title">Review items</h3><ul className="review-list">{narrative.nextSteps.map((step, index) => <li key={index}>{step}</li>)}</ul>
    <h3 className="report-section-title">Categorised transactions</h3><Transactions data={data} />
    <h3 className="report-section-title">AI processing record</h3>
    <div className="report-table-wrap"><table className="report-table">
      <thead><tr><th>Stage</th><th>Model</th><th>Tokens</th><th>Cost</th></tr></thead>
      <tbody>{assessment.calls.map(call => <tr key={call.generationId}><td>{call.stage}</td><td>{call.model}</td><td>{call.usage.totalTokens}</td><td>${call.usage.cost.toFixed(2)}</td></tr>)}</tbody>
    </table></div>
    <p className="report-source">Source: {assessment.document.name} · {assessment.document.pages} pages · Generated {new Date(assessment.completedAt!).toLocaleString()}.</p>
  </article>;
}

export function AssessmentPanel({ receipt, disabled, onBusyChange }: {
  receipt: StatementReceipt; disabled: boolean; onBusyChange: (busy: boolean) => void;
}) {
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [stage, setStage] = useState<Stage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const busy = !!stage || isRunning(assessment);

  useEffect(() => {
    onBusyChange(busy);
    return () => onBusyChange(false);
  }, [busy, onBusyChange]);

  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      try {
        const response = await fetch(path, { signal: controller.signal, cache: 'no-store' });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? 'Unable to load the assessment.');
        if (!controller.signal.aborted) {
          setAssessment(data.assessment?.document.id === receipt.id ? data.assessment : null);
        }
      } catch (failure) {
        if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : 'Unable to load the assessment.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void refresh();
    return () => controller.abort();
  }, [receipt.id]);

  useEffect(() => {
    if (!stage && !isRunning(assessment)) return;
    const controller = new AbortController();
    const timer = window.setInterval(async () => {
      try {
        const response = await fetch(path, { signal: controller.signal, cache: 'no-store' });
        const data = await response.json();
        if (!controller.signal.aborted && response.ok && data.assessment?.document.id === receipt.id) setAssessment(data.assessment);
      } catch {
        // The running request may settle even if a status refresh fails.
      }
    }, 1500);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, [assessment?.status, receipt.id, stage]);

  async function runStage(next: Stage) {
    setStage(next);
    const response = await fetch(path, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ documentId: receipt.id, stage: next }),
    });
    const data = await response.json().catch(() => null);
    if (data?.assessment?.document.id === receipt.id) setAssessment(data.assessment);
    if (!response.ok || !data?.assessment) {
      throw new Error(data?.error ?? 'Unable to complete this assessment stage. Try again later.');
    }
    return data.assessment as Assessment;
  }

  async function run() {
    if (busy || disabled) return;
    setError('');
    try {
      const existing = assessment?.extraction?.reconciled ? assessment : await runStage('extraction');
      if (existing.status === 'ready_for_report' || existing.status === 'failed' && existing.extraction?.reconciled) {
        await runStage('report');
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Assessment failed.');
    } finally {
      setStage(null);
    }
  }

  const activeStage = stage ?? (assessment?.status === 'extracting' ? 'extraction' : assessment?.status === 'reporting' ? 'report' : null);
  return <section className="assessment-panel">
    <div className="assessment-controls">
      <div><h2>Financial assessment</h2><p>Extract, reconcile and interpret your validated statement for human review.</p></div>
      {assessment?.status !== 'completed' && <button className="button" disabled={disabled || busy || loading} onClick={run}>
        {busy ? 'Processing…' : assessment?.extraction?.reconciled ? 'Generate report' : assessment?.status === 'needs_review' || assessment?.status === 'failed' ? 'Retry extraction' : 'Run Financial Check'} <ClipboardCheck size={17} />
      </button>}
    </div>
    <ol className="assessment-steps" aria-label="Processing stages">
      <li className={assessment?.extraction ? 'done' : activeStage === 'extraction' ? 'active' : ''}><span>1</span> Extract PDF</li>
      <li className={assessment?.extraction?.reconciled ? 'done' : assessment?.status === 'needs_review' ? 'review' : ''}><span>2</span> Reconcile totals</li>
      <li className={assessment?.status === 'completed' ? 'done' : activeStage === 'report' ? 'active' : ''}><span>3</span> Generate report</li>
    </ol>
    {activeStage && <p role="status" className="processing-message">{activeStage === 'extraction' ? 'Extracting transactions and validating financial totals…' : 'Generating the evidence report from verified calculations…'}</p>}
    {assessment?.batchProgress && assessment.batchProgress.total > 1 && <p className="processing-message" role="status">PDF batches: {assessment.batchProgress.completed} of {assessment.batchProgress.total} extracted{assessment.batchProgress.currentPages && activeStage === 'extraction' ? ` · Processing pages ${assessment.batchProgress.currentPages.join('–')}` : ''}.</p>}
    {(error || assessment?.error) && <div className="form-error upload-feedback" role="alert"><AlertCircle size={18} /><span>{error || assessment?.error}</span></div>}
    {assessment?.status === 'needs_review' && <><div className="form-error upload-feedback" role="alert"><AlertCircle size={18} /><span>Review flagged extraction issues before generating a report.</span></div><Findings assessment={assessment} /><Transactions data={assessment.extraction!} /></>}
    {assessment?.extraction?.reconciled && assessment.status !== 'completed' && <Totals data={assessment.extraction} />}
    {assessment?.status === 'completed' && <Report assessment={assessment} />}
  </section>;
}
