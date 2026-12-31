import { useEffect, useRef, useState, type DragEvent, type FormEvent } from 'react';
import { CheckCircle2, FileText, Download, UploadCloud, X, AlertCircle } from 'lucide-react';
import { MAX_STATEMENT_MB, MAX_STATEMENT_PAGES, VISITOR_VISA_ROUTE, hasPdfSignature, validateStatementFile, type StatementReceipt } from '../../shared/financial-checker';

import { AssessmentPanel } from './AssessmentPanel';

const uploadPath = '/api/financial-checker/upload';
const samplePath = '/fixtures/synthetic-bank-statement.pdf';
const sampleName = 'synthetic-bank-statement.pdf';

async function getReceipt(response: Response): Promise<StatementReceipt | null> {
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error ?? 'Unable to complete the request. Please try again.');
  return data.document;
}

function formatSize(size: number) {
  return size < 1024 * 1024 ? `${Math.max(1, Math.round(size / 1024))} KB` : `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

export function FinancialChecker() {
  const [route, setRoute] = useState('');
  const [selected, setSelected] = useState<File | null>(null);
  const [receipt, setReceipt] = useState<StatementReceipt | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState<'upload' | 'remove' | null>(null);
  const [loading, setLoading] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);
  const [assessmentBusy, setAssessmentBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const selectionVersion = useRef(0);

  useEffect(() => {
    const controller = new AbortController();
    async function restore() {
      try {
        const existing = await getReceipt(await fetch(uploadPath, { signal: controller.signal, cache: 'no-store' }));
        if (controller.signal.aborted) return;
        setReceipt(existing);
        if (existing) setRoute(existing.visaRoute);
      } catch (failure) {
        if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : 'Unable to retrieve the current upload.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void restore();
    return () => controller.abort();
  }, []);

  async function selectFile(file?: File) {
    if (!file || busy || loading || assessmentBusy) return;
    const version = ++selectionVersion.current;
    setError('');
    setNotice('');
    setSelected(null);
    const validation = validateStatementFile(file.name, file.size, file.type);
    if (validation) {
      setError(validation);
      return;
    }
    try {
      const header = new Uint8Array(await file.slice(0, 16).arrayBuffer());
      if (version !== selectionVersion.current) return;
      if (!hasPdfSignature(header)) {
        setError('The file does not have a valid PDF signature.');
        return;
      }
      setSelected(file);
    } catch {
      if (version === selectionVersion.current) setError('Unable to read this file.');
    }
  }

  async function useSample() {
    if (busy || loading || loadingSample || assessmentBusy) return;
    setLoadingSample(true);
    setError('');
    try {
      const response = await fetch(samplePath);
      if (!response.ok) throw new Error('Unable to load the sample statement.');
      const blob = await response.blob();
      await selectFile(new File([blob], sampleName, { type: 'application/pdf' }));
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to load the sample statement.');
    } finally {
      setLoadingSample(false);
    }
  }

  function drop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    if (busy || loading || assessmentBusy) return;
    if (event.dataTransfer.files.length !== 1) {
      removeSelected();
      setError('Choose one PDF bank statement at a time.');
      return;
    }
    void selectFile(event.dataTransfer.files[0]);
  }

  function removeSelected() {
    selectionVersion.current++;
    setSelected(null);
    setError('');
    if (input.current) input.current.value = '';
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || route !== VISITOR_VISA_ROUTE || busy || assessmentBusy) return;
    setBusy('upload');
    setError('');
    setNotice('');
    try {
      const response = await fetch(uploadPath, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/pdf',
          'X-Document-Name': encodeURIComponent(selected.name),
          'X-Visa-Route': route,
        },
        body: selected,
      });
      const document = await getReceipt(response);
      setReceipt(document);
      removeSelected();
      setNotice('Bank statement uploaded and validated successfully.');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Upload failed. Please try again.');
    } finally {
      setBusy(null);
    }
  }

  async function removeUploaded() {
    setBusy('remove');
    setError('');
    setNotice('');
    try {
      const response = await fetch(uploadPath, { method: 'DELETE', headers: { 'Content-Type': 'application/json' } });
      await getReceipt(response);
      setReceipt(null);
      setNotice('Uploaded statement removed.');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to remove the document.');
    } finally {
      setBusy(null);
    }
  }

  return <>
    <div className="page-heading">
      <p className="eyebrow">Financial services</p>
      <h1>Financial Checker</h1>
      <p>Upload your bank statement so it can be prepared for a financial evidence assessment.</p>
    </div>
    <div className="checker-layout">
      <form className="upload-panel" onSubmit={submit}>
        <div className="panel-heading"><h2>Bank statement</h2><p>Choose the visa route and upload one PDF document.</p></div>
        <label className="field-label" htmlFor="visa-route">Visa route</label>
        <select id="visa-route" value={route} disabled={!!busy || loading || loadingSample || assessmentBusy} required onChange={event => setRoute(event.target.value)}>
          <option value="">Select a visa route</option>
          <option value={VISITOR_VISA_ROUTE}>UK Standard Visitor visa</option>
        </select>
        <label className="field-label" htmlFor="statement-file">Bank statement PDF</label>
        <div className={`dropzone${dragging ? ' dragging' : ''}`} onDragOver={event => { event.preventDefault(); if (!busy && !loading) setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={drop}>
          <UploadCloud size={35} strokeWidth={1.5} />
          <strong>Drag and drop your statement</strong>
          <p>or browse your files</p>
          <input id="statement-file" ref={input} type="file" accept=".pdf,application/pdf" disabled={!!busy || loading || loadingSample || assessmentBusy} onChange={event => { void selectFile(event.target.files?.[0]); event.target.value = ''; }} className="file-input" aria-label="Bank statement PDF" />
          <button type="button" className="outline-button" disabled={!!busy || loading || loadingSample || assessmentBusy} onClick={() => input.current?.click()}>{selected || receipt ? 'Choose another PDF' : 'Browse files'}</button>
          <small>PDF only · Maximum {MAX_STATEMENT_MB} MB · Up to {MAX_STATEMENT_PAGES} pages</small>
        </div>
        {selected && <div className="document-row">
          <FileText size={23} /><div><strong>{selected.name}</strong><small>{formatSize(selected.size)} · Ready to upload</small></div>
          <button type="button" className="icon-button" disabled={!!busy || assessmentBusy} onClick={removeSelected} aria-label="Remove selected file"><X size={19} /></button>
        </div>}
        {error && <div className="form-error upload-feedback" role="alert"><AlertCircle size={18} /><span>{error}</span></div>}
        {notice && <div className="success-message" role="status"><CheckCircle2 size={18} /><span>{notice}</span></div>}
        <button className="button upload-button" type="submit" disabled={!!busy || loading || loadingSample || assessmentBusy || !selected || !route}>{busy === 'upload' ? 'Uploading statement…' : busy === 'remove' ? 'Removing statement…' : loading ? 'Checking existing upload…' : receipt ? 'Replace uploaded statement' : 'Upload statement'} <UploadCloud size={17} /></button>
        {receipt && <div className="uploaded-document">
          <h3><CheckCircle2 size={18} /> Uploaded and validated</h3>
          <div className="document-row"><FileText size={23} /><div><strong>{receipt.name}</strong><small>{formatSize(receipt.size)} · {receipt.pages} {receipt.pages === 1 ? 'page' : 'pages'} · Ready for processing</small></div>
            <button type="button" className="icon-button" disabled={!!busy || assessmentBusy} onClick={removeUploaded} aria-label="Remove uploaded document"><X size={19} /></button>
          </div>
        </div>}
      </form>
      <aside className="upload-help">
        <h2>Test with a sample</h2>
        <p>Use the fictional three-month Kenyan bank statement provided for local testing.</p>
        <a className="sample-download" href={samplePath} download><FileText size={24} /><span><strong>Synthetic bank statement</strong><small>PDF · 3 pages · KES</small></span><Download size={17} /></a>
        <button className="outline-button sample-use" type="button" disabled={!!busy || loading || loadingSample || assessmentBusy} onClick={useSample}>{loadingSample ? "Loading sample…" : "Use sample statement"}</button>
        <div className="prototype-note"><AlertCircle size={18} /><p>Local prototype. Use fictional statements only. Uploads remain available until sign-out, session expiry or a Worker restart.</p></div>
      </aside>
    </div>
    {receipt && <AssessmentPanel key={receipt.id} receipt={receipt} disabled={!!busy || loadingSample || !!selected} onBusyChange={setAssessmentBusy} />}
  </>;
}
