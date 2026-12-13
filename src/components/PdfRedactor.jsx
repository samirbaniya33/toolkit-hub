import { useEffect, useRef, useState } from 'react';
import { downloadFile } from '../utils/converters';
import { canSaveOfflineTool, isOfflineToolSaved, saveOfflineTool } from '../utils/offlineTool';
import { getPdfOfflineAssets, renderPdfPage, startPdfLoad } from '../utils/pdfRendering';
import { buildRedactedPdf } from '../utils/pdfRedaction';
import './PhotoEditor.css';
import './PdfRedactor.css';

const tool = 'pdf-redactor';
const minBoxSize = 0.005;
const dimensions = [['left', 'Left'], ['top', 'Top'], ['width', 'Width'], ['height', 'Height']];

function stopLoading(request) {
  void request?.task?.destroy().catch(() => {});
}

function pointOnPage(event, stage) {
  const bounds = stage.getBoundingClientRect();
  return {
    x: Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)),
    y: Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height)),
  };
}

function rectangle(start, end) {
  return {
    left: Math.min(start.x, end.x),
    top: Math.min(start.y, end.y),
    width: Math.abs(end.x - start.x),
    height: Math.abs(end.y - start.y),
  };
}

function boxStyle({ left, top, width, height }) {
  return { left: `${left * 100}%`, top: `${top * 100}%`, width: `${width * 100}%`, height: `${height * 100}%` };
}

export default function PdfRedactor() {
  const inputRef = useRef(null);
  const canvasRef = useRef(null);
  const loadingRef = useRef(null);
  const exportRef = useRef(null);
  const dragRef = useRef(null);
  const nextBox = useRef(0);
  const [session, setSession] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [preview, setPreview] = useState(null);
  const [boxesByPage, setBoxesByPage] = useState({});
  const [selectedBoxId, setSelectedBoxId] = useState(null);
  const [drawing, setDrawing] = useState(false);
  const [draft, setDraft] = useState(null);
  const [working, setWorking] = useState('');
  const [error, setError] = useState('');
  const [offline, setOffline] = useState('ready');
  const boxes = boxesByPage[pageNumber] ?? [];
  const selectedBox = boxes.find((box) => box.id === selectedBoxId);
  const boxCount = Object.values(boxesByPage).reduce((count, pageBoxes) => count + pageBoxes.length, 0);
  const previewReady = preview?.session === session && preview.page === pageNumber;

  useEffect(() => {
    let active = true;
    if (canSaveOfflineTool) {
      getPdfOfflineAssets().then((urls) => isOfflineToolSaved(tool, urls)).then((saved) => {
        if (active && saved) setOffline('saved');
      }).catch(() => {});
    }
    return () => {
      active = false;
      const request = loadingRef.current;
      loadingRef.current = null;
      stopLoading(request);
      exportRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!session) return;
    let active = true;
    let rendering;

    session.pdf.getPage(pageNumber).then((page) => {
      if (!active) return;
      rendering = renderPdfPage(page, 1400);
      return rendering.task.promise;
    }).then(() => {
      if (!active || !rendering || !canvasRef.current) return;
      const canvas = canvasRef.current;
      canvas.width = rendering.canvas.width;
      canvas.height = rendering.canvas.height;
      canvas.getContext('2d').drawImage(rendering.canvas, 0, 0);
      setPreview({ page: pageNumber, session, width: Math.min(rendering.width * 1.5, 1100) });
    }).catch(() => {
      if (active) setError(`Page ${pageNumber} could not be rendered.`);
    });

    return () => {
      active = false;
      rendering?.task.cancel();
    };
  }, [session, pageNumber]);

  function clearDrawing() {
    dragRef.current = null;
    setDraft(null);
    setDrawing(false);
  }

  function goToPage(next) {
    setError('');
    clearDrawing();
    setSelectedBoxId(null);
    setPageNumber(next);
  }

  async function openPdf(event) {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    stopLoading(loadingRef.current);
    const request = {};
    loadingRef.current = request;
    setSession(null);
    setPreview(null);
    setBoxesByPage({});
    goToPage(1);
    setWorking('Opening PDF…');

    try {
      const data = new Uint8Array(await file.arrayBuffer());
      if (loadingRef.current !== request) return;
      request.task = await startPdfLoad(data);
      if (loadingRef.current !== request) {
        stopLoading(request);
        return;
      }
      const pdf = await request.task.promise;
      if (loadingRef.current === request) setSession({ pdf, name: file.name });
    } catch (reason) {
      if (loadingRef.current === request) {
        setError(reason?.name === 'PasswordException'
          ? 'This PDF is password protected. Open an unlocked copy to redact it.'
          : 'This PDF could not be opened. Try another PDF.');
      }
    } finally {
      if (loadingRef.current === request) setWorking('');
    }
  }

  function addBox(box) {
    const entry = { ...box, id: ++nextBox.current };
    setBoxesByPage((current) => ({ ...current, [pageNumber]: [...(current[pageNumber] ?? []), entry] }));
    setSelectedBoxId(entry.id);
  }

  function beginBox(event) {
    if (!drawing || working || event.button !== 0 || dragRef.current) return;
    const start = pointOnPage(event, event.currentTarget);
    dragRef.current = { pointer: event.pointerId, start };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDraft(rectangle(start, start));
  }

  function dragBox(event) {
    const drag = dragRef.current;
    if (drag?.pointer === event.pointerId) setDraft(rectangle(drag.start, pointOnPage(event, event.currentTarget)));
  }

  function finishBox(event) {
    const drag = dragRef.current;
    if (drag?.pointer !== event.pointerId) return;
    const box = rectangle(drag.start, pointOnPage(event, event.currentTarget));
    dragRef.current = null;
    setDraft(null);
    if (box.width >= minBoxSize && box.height >= minBoxSize) {
      addBox(box);
      setDrawing(false);
    }
  }

  function changeBox(dimension, percentage) {
    if (!Number.isFinite(percentage)) return;
    const value = percentage / 100;
    const limits = {
      left: [0, 1 - selectedBox.width],
      top: [0, 1 - selectedBox.height],
      width: [minBoxSize, 1 - selectedBox.left],
      height: [minBoxSize, 1 - selectedBox.top],
    };
    const [min, max] = limits[dimension];
    const adjusted = { ...selectedBox, [dimension]: Math.max(min, Math.min(max, value)) };
    setBoxesByPage((current) => ({
      ...current,
      [pageNumber]: current[pageNumber].map((box) => box.id === adjusted.id ? adjusted : box),
    }));
  }

  function removeBox() {
    setBoxesByPage((current) => ({
      ...current, [pageNumber]: current[pageNumber].filter((box) => box.id !== selectedBoxId),
    }));
    setSelectedBoxId(null);
  }

  async function exportPdf() {
    if (!boxCount || exportRef.current) return;
    const request = new AbortController();
    exportRef.current = request;
    setError('');
    clearDrawing();
    try {
      const pdf = await buildRedactedPdf(session.pdf, boxesByPage, (number) => {
        if (!request.signal.aborted) setWorking(`Exporting page ${number} of ${session.pdf.numPages}…`);
      }, request.signal);
      if (!request.signal.aborted) downloadFile(pdf, 'redacted-document.pdf');
    } catch {
      if (!request.signal.aborted) setError('The redacted PDF could not be created. Your marked areas are still available.');
    } finally {
      if (exportRef.current === request) {
        exportRef.current = null;
        if (!request.signal.aborted) setWorking('');
      }
    }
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

  return (
    <div className="photo-editor pdf-redactor">
      <header className="editor-header">
        <h2>PDF Redactor</h2>
        <p>Cover sensitive areas and export a new, image-based PDF. Your document stays on this device.</p>
      </header>

      <div className="redactor-actions">
        <button type="button" className="btn-apply" onClick={() => inputRef.current.click()}
          disabled={Boolean(working)}>Open PDF</button>
        <input ref={inputRef} type="file" accept=".pdf,application/pdf" hidden aria-label="Choose PDF" onChange={openPdf} />
        {session && <span className="redactor-filename">{session.name}</span>}
      </div>
      {working && <p role="status">{working}</p>}
      {error && <p className="redactor-error" role="alert">{error}</p>}

      {session && (
        <section className="redactor-workspace" aria-label="PDF redaction editor">
          <div className="redactor-actions">
            <button type="button" className="btn-secondary" disabled={pageNumber === 1 || Boolean(working)}
              onClick={() => goToPage(pageNumber - 1)}>Previous page</button>
            <span aria-live="polite">Page {pageNumber} of {session.pdf.numPages}</span>
            <button type="button" className="btn-secondary" disabled={pageNumber === session.pdf.numPages || Boolean(working)}
              onClick={() => goToPage(pageNumber + 1)}>Next page</button>
          </div>
          <div className="redactor-actions">
            <button type="button" className="btn-apply" aria-pressed={drawing} disabled={!previewReady || Boolean(working)}
              onClick={() => drawing ? clearDrawing() : setDrawing(true)}>{drawing ? 'Cancel drawing' : 'Draw box'}</button>
            <button type="button" className="btn-secondary" disabled={!previewReady || Boolean(working)}
              onClick={() => {
                clearDrawing();
                addBox({ left: 0.35, top: 0.45, width: 0.3, height: 0.1 });
              }}>Add box by position</button>
          </div>
          {drawing && <p role="status">Drag across the entire area to cover.</p>}
          {!previewReady && !error && <p role="status">Rendering page…</p>}
          <div className={`redactor-page${drawing ? ' is-drawing' : ''}`} hidden={!previewReady}
            style={{ width: preview?.width }}
            onPointerDown={beginBox} onPointerMove={dragBox} onPointerUp={finishBox}
            onLostPointerCapture={() => {
              dragRef.current = null;
              setDraft(null);
            }}>
            <canvas ref={canvasRef} role="img" aria-label={`PDF page ${pageNumber} with marked redactions`} />
            {boxes.map((box) => <div key={box.id} aria-hidden="true"
              className={`redactor-box${box.id === selectedBoxId ? ' is-selected' : ''}`} style={boxStyle(box)} />)}
            {draft && <div className="redactor-box is-selected" aria-hidden="true" style={boxStyle(draft)} />}
          </div>

          {!!boxes.length && (
            <div className="redactor-box-controls">
              <div className="redactor-actions">
                <label htmlFor="redactor-box">Marked area</label>
                <select id="redactor-box" value={selectedBoxId ?? ''} disabled={Boolean(working)}
                  onChange={(event) => setSelectedBoxId(Number(event.target.value) || null)}>
                  <option value="">Choose an area</option>
                  {boxes.map((box, index) => <option key={box.id} value={box.id}>Area {index + 1}</option>)}
                </select>
                {selectedBox && <button type="button" className="btn-secondary" disabled={Boolean(working)}
                  onClick={removeBox}>Remove area</button>}
              </div>
              {selectedBox && (
                <fieldset disabled={Boolean(working)}>
                  <legend>Position and size (% of page)</legend>
                  {dimensions.map(([key, label]) => (
                    <label key={key}>{label}
                      <input type="number" min="0" max="100" step="0.1"
                        value={Number((selectedBox[key] * 100).toFixed(1))}
                        onChange={(event) => changeBox(key, event.target.valueAsNumber)} />
                    </label>
                  ))}
                </fieldset>
              )}
            </div>
          )}
          <p>{boxCount} marked {boxCount === 1 ? 'area' : 'areas'} in the document. Review all pages before sharing the new copy.</p>
          <button type="button" className="btn-download" disabled={!boxCount || !previewReady || Boolean(working) || drawing}
            onClick={exportPdf}>Download redacted PDF</button>
        </section>
      )}

      {canSaveOfflineTool && (
        <div className="redactor-offline">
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
