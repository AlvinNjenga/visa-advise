import type { StatementReceipt } from './financial-checker';

export const categories = ['Salary', 'Other income', 'Housing', 'Utilities', 'Groceries', 'Transport', 'Household', 'Insurance', 'Fees', 'Personal spending', 'Other', 'Uncertain'] as const;
export type Category = typeof categories[number];

export interface Transaction {
  date: string;
  description: string;
  debitMinor: number;
  creditMinor: number;
  balanceMinor: number;
  page: number;
  category: Category;
  uncertain: boolean;
}

export interface Period {
  startDate: string;
  endDate: string;
  page: number;
  openingMinor: number;
  creditsMinor: number;
  debitsMinor: number;
  closingMinor: number;
}

export interface Finding {
  id: string;
  severity: 'info' | 'review' | 'error';
  title: string;
  detail: string;
  pages: number[];
}

export interface FinancialSummary {
  openingMinor: number;
  creditsMinor: number;
  debitsMinor: number;
  netMinor: number;
  closingMinor: number;
  salaryMinor: number;
  averageMonthlySalaryMinor: number;
  averageMonthlyExpenditureMinor: number;
  transactionCount: number;
  months: number;
}

export interface FinancialExtraction {
  accountHolder: string;
  accountReference: string;
  currency: string;
  startDate: string;
  endDate: string;
  periods: Period[];
  transactions: Transaction[];
  summary: FinancialSummary;
  findings: Finding[];
  reconciled: boolean;
}

export interface AIUsage {
  stage: 'extraction' | 'report';
  model: string;
  generationId: string;
  sourcePages?: [number, number];
  usage: { promptTokens: number; completionTokens: number; totalTokens: number; cost: number };
}

export interface ReportNarrative {
  executiveSummary: string;
  incomeAnalysis: string;
  expenditureAnalysis: string;
  findings: { id: string; explanation: string }[];
  nextSteps: string[];
}

export type AssessmentStatus = 'extracting' | 'ready_for_report' | 'reporting' | 'needs_review' | 'completed' | 'failed';

export interface Assessment {
  document: StatementReceipt;
  status: AssessmentStatus;
  extraction?: FinancialExtraction;
  narrative?: ReportNarrative;
  calls: AIUsage[];
  attempts: { extraction: number; report: number };
  batchProgress?: { total: number; completed: number; currentPages?: [number, number] };
  failedStage?: 'extraction' | 'report';
  error?: string;
  completedAt?: string;
}

export function money(minor: number, currency: string) {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency', currency, currencyDisplay: 'code',
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(minor / 100);
}
