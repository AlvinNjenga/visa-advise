import { PDFDocument } from 'pdf-lib';
import { extractionSchema, type ExtractedStatement } from './assessment-schema';

const MAX_BATCH_BYTES = 4 * 1024 * 1024;
const MAX_BATCH_PAGES = 1;
const SINGLE_REQUEST_PAGES = 3;

export interface StatementBatch {
  firstPage: number;
  pageCount: number;
  bytes: Uint8Array;
}

export class BatchError extends Error {}

export async function createStatementBatches(bytes: Uint8Array, pageCount: number): Promise<StatementBatch[]> {
  // Keep the existing single-request path for small statements.
  if (bytes.length <= MAX_BATCH_BYTES && pageCount <= SINGLE_REQUEST_PAGES) {
    return [{ firstPage: 1, pageCount, bytes }];
  }

  const source = await PDFDocument.load(bytes, { updateMetadata: false, throwOnInvalidObject: true });
  const batches: StatementBatch[] = [];

  async function copyBatch(start: number, count: number) {
    const pdf = await PDFDocument.create();
    const pages = await pdf.copyPages(source, Array.from({ length: count }, (_, offset) => start + offset));
    for (const page of pages) pdf.addPage(page);
    const result = await pdf.save();
    if (result.length > MAX_BATCH_BYTES) {
      if (count === 1) {
        throw new BatchError(`PDF page ${start + 1} exceeds the processing batch limit.`);
      }
      const firstCount = Math.floor(count / 2);
      await copyBatch(start, firstCount);
      await copyBatch(start + firstCount, count - firstCount);
      return;
    }
    batches.push({ firstPage: start + 1, pageCount: count, bytes: result });
  }

  for (let start = 0; start < pageCount; start += MAX_BATCH_PAGES) {
    await copyBatch(start, Math.min(MAX_BATCH_PAGES, pageCount - start));
  }
  return batches;
}

export interface BatchExtraction {
  batch: StatementBatch;
  data: ExtractedStatement;
}

export function validateBatchReferences(batch: StatementBatch, data: ExtractedStatement) {
  const references = [...data.periods, ...data.transactions];
  if (references.some(row => row.page < 1 || row.page > batch.pageCount)) {
    throw new BatchError(`Extraction for pages ${batch.firstPage}–${batch.firstPage + batch.pageCount - 1} returned references outside its PDF batch. Retry that batch.`);
  }
}

function comparableReference(reference: string) {
  return reference.replace(/[^a-z0-9]/gi, '').toUpperCase().slice(-4);
}

export function combineExtractedBatches(batches: BatchExtraction[]): ExtractedStatement {
  const first = batches[0].data;
  const last = batches[batches.length - 1].data;
  if (batches.some(({ data }) => data.currency !== first.currency)) {
    throw new BatchError('The extracted batches use different currencies. A single reconciled total cannot be calculated.');
  }
  if (batches.some(({ data }) =>
    data.accountHolder.trim().toLowerCase() !== first.accountHolder.trim().toLowerCase() ||
    comparableReference(data.accountReference) !== comparableReference(first.accountReference))) {
    throw new BatchError('Account details differ between extracted batches. Review the document before combining the balances.');
  }

  const combined: ExtractedStatement = {
    accountHolder: first.accountHolder,
    accountReference: first.accountReference,
    currency: first.currency,
    startDate: first.startDate,
    endDate: last.endDate,
    periods: batches.flatMap(({ batch, data }) => data.periods.map(period => ({
      ...period,
      page: batch.firstPage + period.page - 1,
    }))),
    transactions: batches.flatMap(({ batch, data }) => data.transactions.map(transaction => ({
      ...transaction,
      page: batch.firstPage + transaction.page - 1,
    }))),
    valueUncertainties: batches.flatMap(({ data }) => data.valueUncertainties),
  };

  const parsed = extractionSchema.safeParse(combined);
  if (!parsed.success) {
    throw new BatchError('The combined statement exceeds or fails the existing extraction schema. Review the extracted batches.');
  }
  return parsed.data;
}
