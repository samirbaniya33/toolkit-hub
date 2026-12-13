import { useEffect, useRef, useState } from 'react';
import { angleFromReference, readDeviceOrientation } from '../utils/deviceAngle';
import { canSaveOfflineTool, isOfflineToolSaved, saveOfflineTool } from '../utils/offlineTool';
import './PhotoEditor.css';
import './AngleMeter.css';

const tool = 'angle-meter';

function releaseSession(session) {
  window.clearTimeout(session?.timer);
  if (session?.onOrientation) window.removeEventListener('deviceorientation', session.onOrientation);
}

export default function AngleMeter() {
  const session = useRef(null);
  const reference = useRef(null);
  const latest = useRef(null);
  const [mode, setMode] = useState('idle');
  const [reading, setReading] = useState(null);
  const [error, setError] = useState('');
  const [offline, setOffline] = useState('ready');
  const Orientation = window.DeviceOrientationEvent;
  const supported = window.isSecureContext && Boolean(Orientation);

  useEffect(() => {
    let active = true;
    if (canSaveOfflineTool) {
      isOfflineToolSaved(tool).then((saved) => {
        if (saved && active) setOffline('saved');
      }).catch(() => {});
    }
    return () => {
      active = false;
      releaseSession(session.current);
      session.current = null;
    };
  }, []);

  function showAngle() {
    const { degrees, type } = angleFromReference(reference.current, latest.current);
    const rounded = Math.round(degrees);
    setReading((previous) => previous?.degrees === rounded && previous.type === type
      ? previous : { degrees: rounded, type });
  }

  async function start() {
    if (!supported || mode === 'requesting') return;
    releaseSession(session.current);
    const request = {};
    session.current = request;
    reference.current = null;
    latest.current = null;
    setReading(null);
    setError('');
    setMode('requesting');

    try {
      if (typeof Orientation.requestPermission === 'function') {
        const permission = await Orientation.requestPermission();
        if (permission !== 'granted') throw new Error('Motion permission denied.');
      }
      if (session.current !== request) return;

      request.onOrientation = (event) => {
        const orientation = readDeviceOrientation(event);
        if (!orientation) return;
        const firstReading = latest.current === null;
        latest.current = orientation;
        if (firstReading) {
          window.clearTimeout(request.timer);
          reference.current = orientation;
          setMode('ready');
        }
        showAngle();
      };
      setMode('waiting');
      request.timer = window.setTimeout(() => {
        if (session.current === request && !latest.current) setMode('no-data');
      }, 5000);
      window.addEventListener('deviceorientation', request.onOrientation);
    } catch {
      if (session.current !== request) return;
      session.current = null;
      setMode('idle');
      setError('Motion access is blocked. Allow motion access in your browser and try again.');
    }
  }

  function usePrimaryAction() {
    if (mode === 'ready') {
      reference.current = latest.current;
      showAngle();
    } else {
      void start();
    }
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

  return (
    <div className="photo-editor angle-meter">
      <header className="editor-header">
        <h2>Angle Meter</h2>
        <p>Hold your phone in any position, set zero, then turn it to measure the angle.</p>
      </header>
      <section className="angle-meter-readout" aria-label="Live angle">
        <span className="angle-meter-value">{reading ? `${reading.degrees}°` : '—°'}</span>
        <span className="angle-meter-label">{reading?.type === 'tilt' ? 'Tilt from zero' : 'Turn from zero'}</span>
        <meter min="0" max="180" value={reading?.degrees ?? 0} aria-label="Angle in degrees, zero to 180" />
      </section>
      <button type="button" className="btn-apply angle-meter-action" onClick={usePrimaryAction}
        disabled={!supported || mode === 'requesting' || mode === 'waiting'}>
        {mode === 'ready' ? 'Set zero' : mode === 'requesting' ? 'Waiting for permission…'
          : mode === 'waiting' ? 'Waiting for motion…' : mode === 'no-data' ? 'Try again' : 'Start'}
      </button>
      {!supported && <p role="status">Open the tool on a phone with motion sensors using HTTPS.</p>}
      {mode === 'no-data' && <p role="status">No motion reading yet. Move the phone or try again.</p>}
      {error && <p className="angle-meter-error" role="alert">{error}</p>}
      {canSaveOfflineTool && (
        <div className="angle-meter-offline">
          <button type="button" className="btn-secondary" onClick={saveOffline} disabled={offline === 'saving' || offline === 'saved'}>
            {offline === 'saved' ? 'Saved offline' : offline === 'saving' ? 'Saving…' : 'Save for offline use'}
          </button>
          {offline === 'error' && <p role="alert">Offline saving failed. Reconnect and try again.</p>}
        </div>
      )}
    </div>
  );
}
