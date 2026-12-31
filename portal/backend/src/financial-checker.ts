import { PDFDocument } from 'pdf-lib';
import type { Session } from './auth';
import { MAX_STATEMENT_BYTES, MAX_STATEMENT_MB, MAX_STATEMENT_PAGES, VISITOR_VISA_ROUTE, hasPdfSignature, validateStatementFile, type StatementReceipt } from '../../shared/financial-checker';

interface UploadedStatement {
  receipt: StatementReceipt;
  bytes: Uint8Array;
}

// Each local session holds at most its latest validated PDF. Revoking the
// session makes its in-memory upload inaccessible and eligible for collection.
const uploads = new WeakMap<Session, UploadedStatement>();

export class UploadError extends Error {
  constructor(message: string, readonly status = 400) {
    super(message);
  }
}

export function getUploadedStatement(session: Session) {
  return uploads.get(session);
}

export function removeUploadedStatement(session: Session) {
  uploads.delete(session);
}

async function readBoundedBody(request: Request) {
  const declaredSize = request.headers.get('Content-Length');
  if (declaredSize && Number(declaredSize) > MAX_STATEMENT_BYTES) {
    throw new UploadError(`The PDF must be ${MAX_STATEMENT_MB} MB or smaller.`, 413);
  }
  if (!request.body) throw new UploadError('This file is empty.');

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_STATEMENT_BYTES) {
        await reader.cancel();
        throw new UploadError(`The PDF must be ${MAX_STATEMENT_MB} MB or smaller.`, 413);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

export async function uploadStatement(request: Request, session: Session): Promise<StatementReceipt> {
  if (request.headers.get('X-Visa-Route') !== VISITOR_VISA_ROUTE) {
    throw new UploadError('Select the UK Standard Visitor visa route.');
  }

  let name: string;
  try {
    name = decodeURIComponent(request.headers.get('X-Document-Name') ?? '');
  } catch {
    throw new UploadError('The document name is invalid.');
  }
  const type = request.headers.get('Content-Type')?.split(';')[0].trim() ?? '';
  if (type !== 'application/pdf') throw new UploadError('Choose a PDF bank statement.', 415);

  // Validate headers before buffering and enforce the actual size while streaming.
  const filenameError = validateStatementFile(name, 1, type);
  if (filenameError) throw new UploadError(filenameError, 415);
  const bytes = await readBoundedBody(request);
  const sizeError = validateStatementFile(name, bytes.length, type);
  if (sizeError) throw new UploadError(sizeError);

  const tail = new TextDecoder().decode(bytes.subarray(Math.max(0, bytes.length - 1024)));
  if (!hasPdfSignature(bytes.subarray(0, 16)) || !/%%EOF\s*$/.test(tail)) {
    throw new UploadError('The file is not a complete PDF document.');
  }

  let pages: number;
  try {
    const pdf = await PDFDocument.load(bytes, { updateMetadata: false, throwOnInvalidObject: true });
    pages = pdf.getPageCount();
  } catch {
    throw new UploadError('The PDF is damaged, encrypted or unreadable.');
  }
  if (pages === 0) throw new UploadError('The PDF contains no pages.');
  if (pages > MAX_STATEMENT_PAGES) throw new UploadError(`The PDF must contain no more than ${MAX_STATEMENT_PAGES} pages.`);

  const receipt: StatementReceipt = {
    id: crypto.randomUUID(),
    name,
    size: bytes.length,
    pages,
    visaRoute: VISITOR_VISA_ROUTE,
    receivedAt: new Date().toISOString(),
  };
  uploads.set(session, { receipt, bytes });
  return receipt;
}
