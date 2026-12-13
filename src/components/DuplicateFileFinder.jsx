import { useEffect, useRef, useState } from 'react';
import { downloadFile } from '../utils/converters';
import { findDuplicateFiles } from '../utils/duplicateFiles';
import { canSaveOfflineTool, isOfflineToolSaved, saveOfflineTool } from '../utils/offlineTool';
import './PhotoEditor.css';
import './DuplicateFileFinder.css';

const tool = 'duplicate-file-finder';

function displaySize(bytes) {
  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
  let unit = 0;
  let value = bytes;
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1000;
    unit++;
  }
  return `${value.toLocaleString(undefined, { maximumFractionDigits: unit ? 1 : 0 })} ${units[unit]}`;
}

export default function DuplicateFileFinder() {
  const folderInput = useRef(null);
  const fileInput = useRef(null);
  const scanRef = useRef(null);
  const [selected, setSelected] = useState(0);
  const [progress, setProgress] = useState(null);
  const [results, setResults] = useState(null);
  const [message, setMessage] = useState('');
  const [offline, setOffline] = useState('ready');
  const supportsFolders = 'webkitdirectory' in HTMLInputElement.prototype;

  useEffect(() => {
    let mounted = true;
    if (canSaveOfflineTool) {
      isOfflineToolSaved(tool).then((saved) => {
        if (saved && mounted) setOffline('saved');
      }).catch(() => {});
    }
    return () => {
      mounted = false;
      scanRef.current?.abort();
    };
  }, []);

  async function scanSelection(event) {
    const files = Array.from(event.target.files);
    event.target.value = '';
    if (!files.length) return;

    scanRef.current?.abort();
    const request = new AbortController();
    scanRef.current = request;
    setSelected(files.length);
    setResults(null);
    setMessage('');

    try {
      const matches = await findDuplicateFiles(files, request.signal, (value) => {
        if (scanRef.current === request) setProgress(value);
      });
      if (scanRef.current !== request || request.signal.aborted) return;
      setResults(matches);
    } catch {
      if (scanRef.current !== request || request.signal.aborted) return;
      setMessage('The scan could not finish. Select the files again to retry.');
    } finally {
      if (scanRef.current === request && !request.signal.aborted) {
        scanRef.current = null;
        setProgress(null);
      }
    }
  }

  function cancelScan() {
    scanRef.current?.abort();
    scanRef.current = null;
    setProgress(null);
    setMessage('Scan cancelled.');
  }

  async function saveOffline() {
    setOffline('saving');
    try {
      await saveOfflineTool(tool);
      setOffline('saved');
    } catch {
      setOffline('error');
    }
  }

  const groups = results?.groups ?? [];
  const extraCopies = groups.reduce((count, group) => count + group.paths.length - 1, 0);
  const extraBytes = groups.reduce((bytes, group) => bytes + group.bytes * (group.paths.length - 1), 0);

  function downloadReport() {
    const report = [
      'Duplicate File Finder',
      `${selected} files selected. ${groups.length} matching groups. ${extraCopies} extra copies (${extraBytes} bytes).`,
      ...groups.map(({ paths, bytes }, index) => (
        `\nGroup ${index + 1} · ${bytes} bytes each\n${paths.map((path) => JSON.stringify(path)).join('\n')}`
      )),
      ...(results.unreadable.length ? [
        `\nFiles skipped because they could not be read\n${results.unreadable.map((path) => JSON.stringify(path)).join('\n')}`,
      ] : []),
    ].join('\n');
    downloadFile(new Blob([report], { type: 'text/plain;charset=utf-8' }), 'duplicate-files.txt');
  }

  return (
    <div className="photo-editor duplicate-file-finder">
      <header className="editor-header">
        <h2>Duplicate File Finder</h2>
        <p>Find files with exactly the same contents. The comparison runs on your device.</p>
      </header>

      <div className="duplicate-actions">
        {supportsFolders && (
          <button type="button" className="btn-apply" onClick={() => folderInput.current.click()}
            disabled={Boolean(progress)}>Choose folder</button>
        )}
        <button type="button" className={supportsFolders ? 'btn-secondary' : 'btn-apply'}
          onClick={() => fileInput.current.click()} disabled={Boolean(progress)}>Choose files</button>
        <input type="file" ref={folderInput} webkitdirectory="" multiple hidden
          aria-label="Choose folder to scan" onChange={scanSelection} />
        <input type="file" ref={fileInput} multiple hidden
          aria-label="Choose files to scan" onChange={scanSelection} />
        {progress && <button type="button" className="btn-secondary" onClick={cancelScan}>Cancel scan</button>}
      </div>

      {progress && (
        <div className="duplicate-progress">
          <p role="status">{progress.label} · {progress.done.toLocaleString()} of {progress.total.toLocaleString()} candidates</p>
          {progress.total > 0 && <progress aria-label="File comparison progress" max={progress.total} value={progress.done} />}
        </div>
      )}
      {message && <p role="status">{message}</p>}

      {results && (
        <section className="duplicate-results" aria-labelledby="duplicate-results-title">
          <h3 id="duplicate-results-title">Scan results</h3>
          <p>{selected.toLocaleString()} files selected. {groups.length
            ? `${groups.length.toLocaleString()} matching ${groups.length === 1 ? 'group' : 'groups'}.`
            : 'No identical files found.'}</p>
          {groups.length > 0 && (
            <>
              <p>{extraCopies.toLocaleString()} extra {extraCopies === 1 ? 'copy' : 'copies'} · {displaySize(extraBytes)} total</p>
              <button type="button" className="btn-secondary" onClick={downloadReport}>Download report</button>
              {groups.map(({ paths, bytes }, index) => (
                <details className="duplicate-group" key={index} open={index === 0}>
                  <summary>
                    <span>{paths[0]}</span>
                    <span>{paths.length} copies · {displaySize(bytes)} each</span>
                  </summary>
                  <ul>{paths.map((path, pathIndex) => <li key={pathIndex}>{path}</li>)}</ul>
                </details>
              ))}
            </>
          )}
          {results.unreadable.length > 0 && (
            <details className="duplicate-skipped">
              <summary>{results.unreadable.length} {results.unreadable.length === 1 ? 'file was' : 'files were'} skipped because they could not be read</summary>
              <ul>{results.unreadable.map((path, index) => <li key={index}>{path}</li>)}</ul>
            </details>
          )}
        </section>
      )}

      {canSaveOfflineTool && (
        <div className="duplicate-offline">
          <button type="button" className="btn-secondary" onClick={saveOffline} disabled={offline === 'saving' || offline === 'saved'}>
            {offline === 'saved' ? 'Saved offline' : offline === 'saving' ? 'Saving…' : 'Save for offline use'}
          </button>
          {offline === 'error' && <p role="alert">Offline saving failed. Reconnect and try again.</p>}
        </div>
      )}
    </div>
  );
}
