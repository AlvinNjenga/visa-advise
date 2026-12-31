export const MAX_STATEMENT_MB = 20;
export const MAX_STATEMENT_BYTES = MAX_STATEMENT_MB * 1024 * 1024;
export const MAX_STATEMENT_PAGES = 50;
export const VISITOR_VISA_ROUTE = 'uk-standard-visitor';

export interface StatementReceipt {
  id: string;
  name: string;
  size: number;
  pages: number;
  visaRoute: typeof VISITOR_VISA_ROUTE;
  receivedAt: string;
}

export function validateStatementFile(name: string, size: number, type: string) {
  if (!name || name.length > 255 || /[\\/\x00-\x1f\x7f]/.test(name) || !/\.pdf$/i.test(name)) {
    return 'Choose a PDF bank statement.';
  }
  if (type && type !== 'application/pdf') return 'Choose a PDF bank statement.';
  if (!size) return 'This file is empty.';
  if (size > MAX_STATEMENT_BYTES) return `The PDF must be ${MAX_STATEMENT_MB} MB or smaller.`;
  return null;
}

export function hasPdfSignature(header: Uint8Array) {
  return /^%PDF-(?:1\.[0-7]|2\.0)(?:\r|\n)/.test(new TextDecoder().decode(header));
}
