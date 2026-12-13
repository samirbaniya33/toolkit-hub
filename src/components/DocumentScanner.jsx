import { useEffect, useRef, useState } from 'react';
import { buildScanPdf, captureScanImage, emptyCrop, importScanImage, renderScanPage } from '../utils/documentScan';
import { recognizeScanPages } from '../utils/documentOcr';
import { ocrOfflineAssets } from '../utils/documentOcrAssets';
import { canSaveOfflineTool, isOfflineToolSaved, saveOfflineTool } from '../utils/offlineTool';
import { downloadFile } from '../utils/converters';
import ScanStraightener from './ScanStraightener';
import './PhotoEditor.css';
import './DocumentScanner.css';

const tool = 'document-scanner';
const cropEdges = ['top', 'right', 'bottom', 'left'];

function stopCameraSession(session) {
  session?.stream?.getTracks().forEach((track) => track.stop());
}

export default function DocumentScanner() {
  const [camera, setCamera] = useState('off');
  const [frameReady, setFrameReady] = useState(false);
  const [pages, setPages] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [straightening, setStraightening] = useState(false);
  const [working, setWorking] = useState('');
  const [error, setError] = useState('');
  const [previewError, setPreviewError] = useState(false);
  const [offline, setOffline] = useState('ready');
  const [copyStatus, setCopyStatus] = useState(null);
  const videoRef = useRef(null);
  const cameraRef = useRef(null);
  const ocrRef = useRef(null);
  const previewRef = useRef(null);
  const fileRef = useRef(null);
  const nextPageId = useRef(0);
  const mounted = useRef(false);
  const canUseCamera = Boolean(navigator.mediaDevices?.getUserMedia);
  const pageIndex = pages.findIndex((page) => page.id === selectedId);
  const selectedPage = pages[pageIndex];
  const searchablePages = pages.filter((page) => page.ocr?.text.trim() && !page.ocr.stale).length;
  const pendingOcr = pages.filter((page) => !page.ocr || page.ocr.stale);

  useEffect(() => {
    mounted.current = true;
    if (canSaveOfflineTool) {
      isOfflineToolSaved(tool, ocrOfflineAssets).then((saved) => {
        if (saved && mounted.current) setOffline('saved');
      }).catch(() => {});
    }
    return () => {
      mounted.current = false;
      const session = cameraRef.current;
      cameraRef.current = null;
      stopCameraSession(session);
      ocrRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!selectedPage) return;
    let active = true;
    renderScanPage(selectedPage, 960).then((rendered) => {
      const preview = previewRef.current;
      if (!active || !preview) return;
      preview.width = rendered.width;
      preview.height = rendered.height;
      preview.getContext('2d').drawImage(rendered, 0, 0);
      setPreviewError(false);
    }).catch(() => {
      if (active) setPreviewError(true);
    });
    return () => { active = false; };
  }, [selectedPage]);

  function closeCamera() {
    const session = cameraRef.current;
    cameraRef.current = null;
    stopCameraSession(session);
    if (videoRef.current) videoRef.current.srcObject = null;
    setCamera('off');
    setFrameReady(false);
  }

  async function openCamera() {
    if (!canUseCamera || cameraRef.current) return;
    const session = {};
    cameraRef.current = session;
    setError('');
    setCamera('requesting');

    try {
      session.stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1440 } },
      });
      if (cameraRef.current !== session) {
        stopCameraSession(session);
        return;
      }

      const [track] = session.stream.getVideoTracks();
      if (!track || track.readyState !== 'live') throw new Error('Camera unavailable');
      track.addEventListener('ended', () => {
        if (cameraRef.current !== session) return;
        closeCamera();
        setError('The camera was disconnected. Reopen it or add a photo.');
      }, { once: true });

      const video = videoRef.current;
      video.srcObject = session.stream;
      setCamera('on');
      await video.play();
      if (cameraRef.current === session) setFrameReady(true);
    } catch (cameraError) {
      if (cameraRef.current !== session) return;
      closeCamera();
      setError(cameraError.name === 'NotAllowedError'
        ? 'Camera access is blocked. Allow it in your browser or add a photo.'
        : 'The camera could not start. Check that it is connected, or add a photo.');
    }
  }

  function addPages(blobs) {
    if (!mounted.current || !blobs.length) return;
    const newPages = blobs.map((blob) => ({
      id: ++nextPageId.current, blob, crop: emptyCrop, rotation: 0, mode: 'color',
    }));
    setPages((current) => [...current, ...newPages]);
    setSelectedId(newPages.at(-1).id);
    setStraightening(false);
  }

  async function capturePage() {
    const video = videoRef.current;
    if (!frameReady || !video.videoWidth || working) return;
    setWorking('Capturing page…');
    setError('');
    try {
      addPages([await captureScanImage(video, video.videoWidth, video.videoHeight)]);
    } catch {
      if (mounted.current) setError('The photo could not be captured. Try again.');
    } finally {
      if (mounted.current) setWorking('');
    }
  }

  async function addPhotos(event) {
    const files = Array.from(event.target.files);
    event.target.value = '';
    if (!files.length || working) return;
    setWorking('Opening photos…');
    setError('');
    const blobs = [];
    let failed = 0;

    for (const file of files) {
      if (!mounted.current) return;
      try {
        blobs.push(await importScanImage(file));
      } catch {
        failed++;
      }
    }

    if (!mounted.current) return;
    addPages(blobs);
    if (failed) setError(`${failed} ${failed === 1 ? 'photo could' : 'photos could'} not be opened. Try JPEG or PNG.`);
    setWorking('');
  }

  function updatePage(changes) {
    setPages((current) => current.map((page) => {
      if (page.id !== selectedId) return page;
      const ocr = page.ocr && { ...page.ocr, stale: true };
      return { ...page, ocr, ...changes };
    }));
  }

  async function recognizeText(targetPages) {
    if (working || !targetPages.length) return;
    const request = new AbortController();
    ocrRef.current = request;
    setWorking('Loading English text recognition…');
    setError('');
    setCopyStatus(null);

    try {
      await recognizeScanPages(targetPages, {
        signal: request.signal,
        onProgress: (index, progress) => {
          if (!mounted.current || request.signal.aborted) return;
          const pageNumber = pages.findIndex(({ id }) => id === targetPages[index].id) + 1;
          setWorking(`Reading page ${pageNumber} · ${Math.round(progress * 100)}%`);
        },
        onPage: (id, ocr) => {
          if (!mounted.current || request.signal.aborted) return;
          setPages((current) => current.map((page) => page.id === id ? { ...page, ocr } : page));
        },
      });
    } catch (ocrError) {
      if (mounted.current && !request.signal.aborted) {
        console.warn('Scanner OCR could not complete.', ocrError);
        setError('Text recognition could not finish. Reconnect if the scanner has not been saved for offline use, then try again.');
      }
    } finally {
      if (ocrRef.current === request) {
        ocrRef.current = null;
        if (mounted.current) setWorking('');
      }
    }
  }

  async function copyText() {
    const id = selectedId;
    try {
      await navigator.clipboard.writeText(selectedPage.ocr.text);
      if (mounted.current) setCopyStatus({ id, message: 'Text copied.' });
    } catch {
      if (mounted.current) setCopyStatus({ id, message: 'Select the text and copy it with your browser.' });
    }
  }

  function movePage(offset) {
    const next = pageIndex + offset;
    if (next < 0 || next >= pages.length) return;
    const reordered = [...pages];
    [reordered[pageIndex], reordered[next]] = [reordered[next], reordered[pageIndex]];
    setPages(reordered);
  }

  function removePage() {
    const remaining = pages.filter((page) => page.id !== selectedId);
    setPages(remaining);
    setSelectedId(remaining[Math.min(pageIndex, remaining.length - 1)]?.id ?? null);
  }

  async function downloadPdf(searchable = false) {
    if (!pages.length || working) return;
    setWorking('Creating PDF…');
    setError('');
    try {
      const pdf = await buildScanPdf(pages, { searchable });
      if (mounted.current) downloadFile(pdf, searchable ? 'scanned-document-searchable.pdf' : 'scanned-document.pdf');
    } catch {
      if (mounted.current) setError('The PDF could not be created. Your pages are still available.');
    } finally {
      if (mounted.current) setWorking('');
    }
  }

  async function saveOffline() {
    setOffline('saving');
    try {
      await saveOfflineTool(tool, ocrOfflineAssets);
      if (mounted.current) setOffline('saved');
    } catch {
      if (mounted.current) setOffline('error');
    }
  }

  return (
    <div className="photo-editor document-scanner">
      <header className="editor-header">
        <h2>Document Scanner</h2>
        <p>Photograph receipts, notes or paperwork and save the pages as one PDF. Images stay in your browser.</p>
      </header>

      <div className="scanner-actions">
        {camera === 'off' ? (
          <button type="button" className="btn-apply" onClick={openCamera} disabled={!canUseCamera}>Open camera</button>
        ) : (
          <>
            <button type="button" className="btn-apply" onClick={capturePage} disabled={!frameReady || Boolean(working)}>Capture page</button>
            <button type="button" className="btn-secondary" onClick={closeCamera}>
              {camera === 'requesting' ? 'Cancel' : 'Close camera'}
            </button>
          </>
        )}
        <button type="button" className="btn-secondary" onClick={() => fileRef.current.click()} disabled={Boolean(working)}>Add photos</button>
        <input ref={fileRef} type="file" accept="image/*" multiple hidden aria-label="Add photos" onChange={addPhotos} />
      </div>
      <video ref={videoRef} className="scanner-camera" autoPlay playsInline muted
        hidden={camera !== 'on'} aria-label="Live camera preview" />
      {!canUseCamera && <p role="status">Live camera access requires HTTPS or localhost. You can still add photos.</p>}
      {camera === 'requesting' && <p role="status">Waiting for camera permission…</p>}
      {working && <p role="status">{working}</p>}
      {working && ocrRef.current && (
        <button type="button" className="btn-secondary" onClick={() => ocrRef.current?.abort()}>Cancel recognition</button>
      )}
      {error && <p className="scanner-error" role="alert">{error}</p>}

      {selectedPage && (
        <section className="scanner-pages" aria-label="Scanned pages">
          <div className="scanner-actions">
            <label htmlFor="scanner-page">Page</label>
            <select id="scanner-page" value={selectedId} onChange={(event) => setSelectedId(Number(event.target.value))}
              disabled={Boolean(working) || straightening}>
              {pages.map(({ id }, index) => <option key={id} value={id}>{index + 1} of {pages.length}</option>)}
            </select>
            <button type="button" className="btn-secondary" disabled={pageIndex === 0 || Boolean(working) || straightening}
              onClick={() => movePage(-1)}>Move earlier</button>
            <button type="button" className="btn-secondary" disabled={pageIndex === pages.length - 1 || Boolean(working) || straightening}
              onClick={() => movePage(1)}>Move later</button>
            <button type="button" className="btn-secondary" onClick={removePage} disabled={Boolean(working) || straightening}>Remove page</button>
          </div>
          {straightening && (
            <ScanStraightener key={selectedId} blob={selectedPage.blob} corners={selectedPage.corners}
              onApply={(corners) => {
                updatePage({ corners });
                setStraightening(false);
              }}
              onCancel={() => setStraightening(false)} />
          )}
          <div className="scanner-edit" hidden={straightening}>
            <div className="canvas-container">
              <canvas ref={previewRef} role="img" aria-label={`Preview of page ${pageIndex + 1}`} hidden={previewError} />
              {previewError && <p role="status">This page preview could not be rendered.</p>}
            </div>
            <fieldset className="scanner-settings" disabled={Boolean(working)}>
              <legend>Page adjustments</legend>
              <label htmlFor="scanner-mode">Colour mode</label>
              <select id="scanner-mode" value={selectedPage.mode} onChange={(event) => updatePage({ mode: event.target.value })}>
                <option value="color">Colour</option>
                <option value="gray">Grayscale</option>
                <option value="bw">Black and white</option>
              </select>
              <button type="button" className="btn-secondary"
                onClick={() => updatePage({ rotation: (selectedPage.rotation + 90) % 360 })}>Rotate 90°</button>
              <button type="button" className="btn-secondary" onClick={() => setStraightening(true)}>Straighten page</button>
              {selectedPage.corners && (
                <button type="button" className="btn-secondary" onClick={() => updatePage({ corners: null })}>Remove straightening</button>
              )}
              <details>
                <summary>Crop edges</summary>
                {cropEdges.map((edge, index) => {
                  const sourceEdge = cropEdges[(index - selectedPage.rotation / 90 + 4) % 4];
                  const trim = selectedPage.crop[sourceEdge];
                  return (
                    <label key={edge} className="scanner-crop">
                      <span>Trim {edge}</span><span>{trim}%</span>
                      <input type="range" aria-label={`Trim ${edge} edge`} min="0" max="45" value={trim}
                        onChange={(event) => updatePage({ crop: { ...selectedPage.crop, [sourceEdge]: Number(event.target.value) } })} />
                    </label>
                  );
                })}
                <button type="button" className="btn-secondary" onClick={() => updatePage({ crop: emptyCrop })}>Reset crop</button>
              </details>
            </fieldset>
          </div>
          {!straightening && (
            <section className="scanner-text" aria-labelledby="scanner-text-title">
              <h4 id="scanner-text-title">Scan to text</h4>
              <p>Read printed English on the selected page. Review the text before exporting.</p>
              <div className="scanner-actions">
                <button type="button" className="btn-secondary" disabled={Boolean(working)}
                  onClick={() => recognizeText([selectedPage])}>
                  {selectedPage.ocr ? 'Recognize this page again' : 'Recognize this page'}
                </button>
                {pendingOcr.length > 1 && (
                  <button type="button" className="btn-secondary" disabled={Boolean(working)}
                    onClick={() => recognizeText(pendingOcr)}>Recognize remaining pages</button>
                )}
              </div>
              {selectedPage.ocr && (
                <>
                  {selectedPage.ocr.stale && <p role="status">Page adjustments changed. Recognize it again to include this page in a searchable PDF.</p>}
                  {!selectedPage.ocr.text && <p role="status">No text was found. You can enter text below or try a clearer photo.</p>}
                  <label htmlFor="scanner-ocr-text">Text for page {pageIndex + 1}</label>
                  <textarea id="scanner-ocr-text" rows={6} value={selectedPage.ocr.text} disabled={Boolean(working)}
                    onChange={(event) => {
                      updatePage({ ocr: { ...selectedPage.ocr, text: event.target.value } });
                      setCopyStatus(null);
                    }} />
                  <button type="button" className="btn-secondary" onClick={copyText}
                    disabled={!selectedPage.ocr.text.trim() || Boolean(working)}>Copy text</button>
                  {copyStatus?.id === selectedId && <p role="status">{copyStatus.message}</p>}
                </>
              )}
            </section>
          )}
          <div className="scanner-actions">
            <button type="button" className="btn-download" onClick={() => downloadPdf()}
              disabled={Boolean(working) || straightening}>Download PDF</button>
            {searchablePages > 0 && (
              <button type="button" className="btn-download" onClick={() => downloadPdf(true)}
                disabled={Boolean(working) || straightening}>Download searchable PDF</button>
            )}
          </div>
          {searchablePages > 0 && searchablePages < pages.length && (
            <p>{searchablePages} of {pages.length} pages have searchable text.</p>
          )}
        </section>
      )}

      {canSaveOfflineTool && (
        <div className="scanner-offline">
          <button type="button" className="btn-secondary" onClick={saveOffline} disabled={offline === 'saving' || offline === 'saved'}>
            {offline === 'saved' ? 'Saved offline' : offline === 'saving' ? 'Saving…' : 'Save scanner for offline use'}
          </button>
          {offline === 'error' && <p role="alert">Offline saving failed. Reconnect and try again.</p>}
        </div>
      )}
    </div>
  );
}
