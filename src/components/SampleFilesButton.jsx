import { useEffect, useRef, useState } from 'react';
import { loadSampleFile } from '../utils/sampleFiles';

export default function SampleFilesButton({ formats, onLoad, className, label = 'Try sample' }) {
  const active = useRef(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => () => active.current?.abort(), []);

  async function handleClick(event) {
    event.preventDefault();
    if (active.current) return;
    const request = new AbortController();
    active.current = request;
    setError('');
    setLoading(true);

    try {
      const files = await Promise.all(formats.map((format) => loadSampleFile(format, request.signal)));
      if (!request.signal.aborted) await onLoad(files);
    } catch {
      if (!request.signal.aborted) setError('Could not load the sample. Try again.');
    } finally {
      active.current = null;
      if (!request.signal.aborted) setLoading(false);
    }
  }

  return (
    <>
      <button type="button" className={className} disabled={loading} onClick={handleClick}>
        {loading ? 'Loading sample…' : label}
      </button>
      {error && <p role="alert">{error}</p>}
    </>
  );
}
