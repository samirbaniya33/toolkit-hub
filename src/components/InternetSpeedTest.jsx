import { useEffect, useRef, useState } from 'react';
import { measureInternetSpeed } from '../utils/internetSpeed';
import './PhotoEditor.css';
import './InternetSpeedTest.css';

const metrics = [
  { key: 'download', name: 'Download', unit: 'Mbps' },
  { key: 'upload', name: 'Upload', unit: 'Mbps' },
  { key: 'response', name: 'Response time', unit: 'ms' },
];
const stages = {
  response: 'Measuring download speed…',
  download: 'Measuring upload speed…',
};

export default function InternetSpeedTest() {
  const session = useRef(null);
  const [results, setResults] = useState({});
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const localPreview = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);

  useEffect(() => () => {
    session.current?.abort();
    session.current = null;
  }, []);

  async function start() {
    if (session.current) return;
    const request = new AbortController();
    session.current = request;
    setRunning(true);
    setError('');
    setResults({});
    setStatus('Measuring response time…');

    try {
      await measureInternetSpeed(request.signal, (metric, value) => {
        if (session.current !== request) return;
        setResults((previous) => ({ ...previous, [metric]: value }));
        setStatus(stages[metric] ?? 'Test complete.');
      });
    } catch (reason) {
      if (session.current !== request) return;
      setStatus('');
      setError(reason?.name === 'TimeoutError'
        ? 'A test transfer timed out. Try again when your connection is stable.'
        : reason instanceof TypeError
          ? 'Could not contact the Toolkit Hub test endpoint. Check your connection and try again.'
          : reason.message);
    } finally {
      if (session.current === request) {
        session.current = null;
        setRunning(false);
      }
    }
  }

  function cancel() {
    session.current?.abort();
    session.current = null;
    setRunning(false);
    setStatus('Test cancelled.');
  }

  return (
    <div className="photo-editor internet-speed">
      <header className="editor-header">
        <h2>Internet Speed Test</h2>
        <p>Measure your connection to Toolkit Hub’s server.</p>
      </header>

      <dl className="internet-speed-results" aria-label="Speed test results">
        {metrics.map(({ key, name, unit }) => (
          <div key={key}>
            <dt>{name}</dt>
            <dd>
              {results[key] == null
                ? '—'
                : results[key].toLocaleString(undefined, { maximumFractionDigits: results[key] < 1 ? 2 : 1 })}
              <span>{unit}</span>
            </dd>
          </div>
        ))}
      </dl>

      <div className="internet-speed-actions">
        <button type="button" className="btn-apply" disabled={running} onClick={start}>
          {Object.keys(results).length && !running ? 'Test again' : 'Start test'}
        </button>
        {running && <button type="button" className="btn-secondary" onClick={cancel}>Cancel test</button>}
      </div>
      {status && <p role="status">{status}</p>}
      {error && <p className="internet-speed-error" role="alert">{error}</p>}
      <p className="internet-speed-note">
        Each run uses up to 25 MiB of generated test data.
        {localPreview && ' In this local preview, the results measure transfers within this device.'}
      </p>
    </div>
  );
}
