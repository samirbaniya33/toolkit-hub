import { useEffect, useRef, useState } from 'react';
import { alignPdfPages, describePdfPages, renderPdfComparison } from '../utils/pdfComparison';
import { getPdfOfflineAssets, startPdfLoad } from '../utils/pdfRendering';
import { canSaveOfflineTool, isOfflineToolSaved, saveOfflineTool } from '../utils/offlineTool';
import './PhotoEditor.css';
import './PdfVersionCompare.css';

const tool = 'pdf-version-compare';
const sideNames = { before: 'Original PDF', after: 'Revised PDF' };
const statusNames = { unchanged: 'Unchanged', changed: 'Changed', added: 'Added', removed: 'Removed' };

function stopComparison(run) {
  if (!run) return;
  run.controller.abort();
  for (const task of run.tasks) void task.destroy().catch(() => {});
}

async function openDocument(file, run) {
  const data = new Uint8Array(await file.arrayBuffer());
  const { signal } = run.controller;
  signal.throwIfAborted();
  const task = await startPdfLoad(data);
  if (signal.aborted) {
    void task.destroy().catch(() => {});
    signal.throwIfAborted();
  }
  run.tasks.push(task);
  return task.promise;
}

function copyCanvas(target, rendered) {
  target.width = rendered.width;
  target.height = rendered.height;
  target.getContext('2d').drawImage(rendered, 0, 0);
}

function ComparisonPreview({ row, beforePdf, afterPdf, showHighlights }) {
  const beforeRef = useRef(null);
  const afterRef = useRef(null);
  const beforeOverlay = useRef(null);
  const afterOverlay = useRef(null);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    const request = new AbortController();
    renderPdfComparison(beforePdf, afterPdf, row, request.signal).then(({ before, after, overlay }) => {
      if (request.signal.aborted) return;
      if (before) copyCanvas(beforeRef.current, before);
      if (after) copyCanvas(afterRef.current, after);
      if (overlay) {
        copyCanvas(beforeOverlay.current, overlay);
        copyCanvas(afterOverlay.current, overlay);
      }
      setStatus('ready');
    }).catch(() => {
      if (!request.signal.aborted) setStatus('error');
    });
    return () => request.abort();
  }, [row, beforePdf, afterPdf]);

  return (
    <>
      {status === 'loading' && <p role="status">Rendering pages…</p>}
      {status === 'error' && <p role="alert">These pages could not be displayed.</p>}
      <div className="pdf-compare-previews" hidden={status !== 'ready'}>
        {[
          ['before', beforeRef, beforeOverlay],
          ['after', afterRef, afterOverlay],
        ].map(([side, pageRef, overlayRef]) => (
          <section className="pdf-compare-preview" key={side} aria-label={sideNames[side]}>
            <h4>{sideNames[side]}{row[side] ? ` · Page ${row[side]}` : ''}</h4>
            {row[side] ? (
              <div className="pdf-compare-page">
                <canvas ref={pageRef} role="img" aria-label={`${sideNames[side]} page ${row[side]}`} />
                {row.status === 'changed' && <canvas ref={overlayRef} className="pdf-compare-overlay"
                  hidden={!showHighlights} aria-hidden="true" />}
              </div>
            ) : <p className="pdf-compare-empty">{side === 'before' ? 'This page was added in the revised PDF.' : 'This page was removed from the revised PDF.'}</p>}
          </section>
        ))}
      </div>
    </>
  );
}

function rowLabel(row) {
  const pages = row.before && row.after
    ? `Original ${row.before} → Revised ${row.after}`
    : row.before ? `Original ${row.before}` : `Revised ${row.after}`;
  return `${statusNames[row.status]} · ${pages}`;
}

export default function PdfVersionCompare() {
  const beforeInput = useRef(null);
  const afterInput = useRef(null);
  const runRef = useRef(null);
  const [files, setFiles] = useState({});
  const [results, setResults] = useState(null);
  const [selection, setSelection] = useState(0);
  const [changesOnly, setChangesOnly] = useState(false);
  const [showHighlights, setShowHighlights] = useState(true);
  const [working, setWorking] = useState('');
  const [error, setError] = useState('');
  const [offline, setOffline] = useState('ready');

  useEffect(() => {
    let active = true;
    if (canSaveOfflineTool) {
      getPdfOfflineAssets().then((urls) => isOfflineToolSaved(tool, urls)).then((saved) => {
        if (saved && active) setOffline('saved');
      }).catch(() => {});
    }
    return () => {
      active = false;
      const run = runRef.current;
      runRef.current = null;
      stopComparison(run);
    };
  }, []);

  function chooseFile(side, event) {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    stopComparison(runRef.current);
    runRef.current = null;
    setFiles((current) => ({ ...current, [side]: file }));
    setResults(null);
    setError('');
  }

  async function compare() {
    if (!files.before || !files.after || working) return;
    stopComparison(runRef.current);
    const run = { controller: new AbortController(), tasks: [] };
    runRef.current = run;
    const { signal } = run.controller;
    setResults(null);
    setError('');
    setWorking('Opening PDFs…');

    try {
      const [beforePdf, afterPdf] = await Promise.all([openDocument(files.before, run), openDocument(files.after, run)]);
      const before = await describePdfPages(beforePdf, signal, (number) => {
        setWorking(`Reading original · page ${number} of ${beforePdf.numPages}`);
      });
      const after = await describePdfPages(afterPdf, signal, (number) => {
        setWorking(`Reading revised · page ${number} of ${afterPdf.numPages}`);
      });
      setWorking('Matching pages…');
      const rows = await alignPdfPages(before, after, signal);
      if (runRef.current !== run || signal.aborted) return;
      const firstChange = rows.findIndex(({ status }) => status !== 'unchanged');
      setSelection(Math.max(0, firstChange));
      setChangesOnly(firstChange >= 0);
      setResults({ rows, beforePdf, afterPdf });
    } catch (reason) {
      if (runRef.current === run && !signal.aborted) {
        setError(reason?.name === 'PasswordException'
          ? 'A PDF is password protected. Choose unlocked copies to compare.'
          : 'The PDFs could not be compared. Check that both files are readable PDFs.');
        stopComparison(run);
        runRef.current = null;
        setWorking('');
      }
    } finally {
      if (runRef.current === run) setWorking('');
    }
  }

  function cancel() {
    stopComparison(runRef.current);
    runRef.current = null;
    setWorking('');
  }

  async function saveOffline() {
    setOffline('saving');
    try {
      await saveOfflineTool(tool, await getPdfOfflineAssets());
      setOffline('saved');
    } catch {
      setOffline('error');
    }
  }

  const rows = results?.rows ?? [];
  const counts = { changed: 0, added: 0, removed: 0, unchanged: 0 };
  const availableRows = [];
  for (const [index, row] of rows.entries()) {
    counts[row.status]++;
    if (!changesOnly || row.status !== 'unchanged') availableRows.push(index);
  }
  const selected = availableRows.includes(selection) ? selection : availableRows[0];
  const navigationIndex = availableRows.indexOf(selected);

  return (
    <div className="photo-editor pdf-version-compare">
      <header className="editor-header">
        <h2>PDF Version Compare</h2>
        <p>Compare two PDFs side by side to find visible changes, including on scanned pages.</p>
      </header>
      <div className="pdf-compare-files">
        {[
          ['before', beforeInput],
          ['after', afterInput],
        ].map(([side, input]) => (
          <div key={side} className="pdf-compare-file">
            <button type="button" className="btn-secondary" disabled={Boolean(working)}
              onClick={() => input.current.click()}>Choose {sideNames[side].toLowerCase()}</button>
            <input ref={input} type="file" hidden accept=".pdf,application/pdf" aria-label={sideNames[side]}
              onChange={(event) => chooseFile(side, event)} />
            {files[side] && <span>{files[side].name}</span>}
          </div>
        ))}
      </div>
      <div className="pdf-compare-actions">
        <button type="button" className="btn-apply" disabled={!files.before || !files.after || Boolean(working)}
          onClick={compare}>Compare PDFs</button>
        {working && <button type="button" className="btn-secondary" onClick={cancel}>Cancel comparison</button>}
      </div>
      {working && <p role="status">{working}</p>}
      {error && <p className="pdf-compare-error" role="alert">{error}</p>}

      {results && (
        <section className="pdf-compare-results" aria-labelledby="pdf-compare-results-title">
          <h3 id="pdf-compare-results-title">Comparison results</h3>
          <p className="pdf-compare-summary">
            {counts.changed} changed · {counts.added} added · {counts.removed} removed · {counts.unchanged} unchanged
          </p>
          <div className="pdf-compare-actions">
            <label><input type="checkbox" checked={changesOnly}
              disabled={counts.unchanged === rows.length} onChange={(event) => setChangesOnly(event.target.checked)} /> Changes only</label>
            <label><input type="checkbox" checked={showHighlights}
              onChange={(event) => setShowHighlights(event.target.checked)} /> Highlight changes</label>
          </div>
          <div className="pdf-compare-actions">
            <button type="button" className="btn-secondary" disabled={navigationIndex <= 0}
              onClick={() => setSelection(availableRows[navigationIndex - 1])}>Previous</button>
            <label htmlFor="pdf-compare-row">Page pair</label>
            <select id="pdf-compare-row" value={selected ?? ''} onChange={(event) => setSelection(Number(event.target.value))}>
              {availableRows.map((index) => <option key={index} value={index}>{rowLabel(rows[index])}</option>)}
            </select>
            <button type="button" className="btn-secondary" disabled={navigationIndex >= availableRows.length - 1}
              onClick={() => setSelection(availableRows[navigationIndex + 1])}>Next</button>
          </div>
          {selected != null && (
            <ComparisonPreview key={selected} row={rows[selected]} beforePdf={results.beforePdf}
              afterPdf={results.afterPdf} showHighlights={showHighlights} />
          )}
        </section>
      )}

      {canSaveOfflineTool && (
        <div className="pdf-compare-offline">
          <button type="button" className="btn-secondary" onClick={saveOffline}
            disabled={offline === 'saving' || offline === 'saved'}>
            {offline === 'saved' ? 'Saved offline' : offline === 'saving' ? 'Saving…' : 'Save for offline use'}
          </button>
          {offline === 'error' && <p role="alert">Offline saving failed. Reconnect and try again.</p>}
        </div>
      )}
    </div>
  );
}
