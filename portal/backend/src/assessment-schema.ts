import { z } from 'zod';
import { categories } from '../../shared/assessment';

const amount = z.string().regex(/^-?\d{1,10}\.\d{2}$/);
const date = z.iso.date();
const page = z.number().int().min(1).max(20);

export const extractionSchema = z.strictObject({
  accountHolder: z.string().min(1).max(200),
  accountReference: z.string().min(1).max(100),
  currency: z.string().regex(/^[A-Z]{3}$/),
  startDate: date,
  endDate: date,
  periods: z.array(z.strictObject({
    startDate: date,
    endDate: date,
    page,
    opening: amount,
    credits: amount,
    debits: amount,
    closing: amount,
  })).min(1).max(20),
  transactions: z.array(z.strictObject({
    date,
    description: z.string().min(1).max(300),
    debit: amount,
    credit: amount,
    balance: amount,
    page,
    category: z.enum(categories),
    valueUncertain: z.boolean().describe("True only when a printed date, description, amount, balance or source page cannot be read reliably. Category uncertainty alone is not a value uncertainty."),
  })).min(1).max(2000),
  valueUncertainties: z.array(z.string().min(1).max(300)).max(30).describe("Only actual missing or unreadable statement fields; exclude categorisation ambiguity."),
});

export type ExtractedStatement = z.infer<typeof extractionSchema>;

// All financial figures and evidence references come from the verified
// calculation. AI supplies only the interpretation of those approved findings.
const narrativeText = z.string().min(1).max(900).refine(value => !/[\d$£€]/.test(value), 'Use qualitative explanations only');

export const reportSchema = z.strictObject({
  executiveSummary: narrativeText,
  incomeAnalysis: narrativeText,
  expenditureAnalysis: narrativeText,
  findings: z.array(z.strictObject({
    id: z.string().min(1).max(80),
    explanation: narrativeText,
  })).min(1).max(50),
  nextSteps: z.array(narrativeText).min(1).max(5),
});

export function structuredOutput(name: string, schema: z.ZodType) {
  const { $schema, ...definition } = z.toJSONSchema(schema, { target: 'draft-7', unrepresentable: 'any' });
  return { type: 'json_schema' as const, json_schema: { name, strict: true, schema: definition } };
}
