import { useEffect, useRef, useState } from 'react';
import './PhotoEditor.css';

function releaseCapture(session) {
  session.streams.forEach((stream) => stream.getTracks().forEach((track) => track.stop()));
  if (session.audioContext && session.audioContext.state !== 'closed') {
    void session.audioContext.close().catch(() => {});
  }
}

function stopCapture(session) {
  if (session.recorder?.state === 'recording') session.recorder.stop();
  releaseCapture(session);
}

export default function ScreenRecorder({ onEditRecording }) {
  const [status, setStatus] = useState('idle');
  const [includeMic, setIncludeMic] = useState(false);
  const [recording, setRecording] = useState(null);
  const [error, setError] = useState('');
  const [seconds, setSeconds] = useState(0);
  const sessionRef = useRef(null);
  const recordingUrlRef = useRef(null);
  const supported = Boolean(navigator.mediaDevices?.getDisplayMedia && window.MediaRecorder);

  useEffect(() => () => {
    const session = sessionRef.current;
    sessionRef.current = null;
    if (session) stopCapture(session);
    if (recordingUrlRef.current) URL.revokeObjectURL(recordingUrlRef.current);
  }, []);

  useEffect(() => {
    if (status !== 'recording') return;
    const start = sessionRef.current.startedAt;
    const timer = setInterval(() => setSeconds(Math.floor((performance.now() - start) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [status]);

  function finishRecording(session) {
    if (sessionRef.current !== session || session.stopping) return;
    session.stopping = true;
    session.stoppedAt = performance.now();
    setStatus('stopping');
    stopCapture(session);
  }

  async function startRecording() {
    if (!supported || sessionRef.current) return;
    const session = { streams: [], chunks: [] };
    sessionRef.current = session;
    setStatus('starting');
    setError('');
    let requestingMicrophone = false;

    try {
      const display = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      session.streams.push(display);
      if (sessionRef.current !== session) {
        releaseCapture(session);
        return;
      }

      const [videoTrack] = display.getVideoTracks();
      videoTrack.addEventListener('ended', () => {
        if (sessionRef.current !== session) return;
        if (session.recorder) {
          finishRecording(session);
        } else {
          sessionRef.current = null;
          releaseCapture(session);
          setStatus('idle');
          setError('Screen sharing ended before recording started.');
        }
      }, { once: true });
      let capture = display;
      if (includeMic) {
        requestingMicrophone = true;
        const microphone = await navigator.mediaDevices.getUserMedia({ audio: true });
        session.streams.push(microphone);
        requestingMicrophone = false;
        if (sessionRef.current !== session) {
          releaseCapture(session);
          return;
        }

        if (display.getAudioTracks().length) {
          const audioContext = new AudioContext();
          session.audioContext = audioContext;
          const mix = audioContext.createMediaStreamDestination();
          audioContext.createMediaStreamSource(display).connect(mix);
          audioContext.createMediaStreamSource(microphone).connect(mix);
          session.streams.push(mix.stream);
          await audioContext.resume();
          if (sessionRef.current !== session) return;
          capture = new MediaStream([videoTrack, ...mix.stream.getAudioTracks()]);
        } else {
          capture = new MediaStream([videoTrack, ...microphone.getAudioTracks()]);
        }
      }

      if (videoTrack.readyState !== 'live') {
        throw new Error('Screen sharing ended before recording started.');
      }

      const preferredType = ['video/webm', 'video/mp4'].find((type) => MediaRecorder.isTypeSupported(type));
      const recorder = preferredType ? new MediaRecorder(capture, { mimeType: preferredType }) : new MediaRecorder(capture);
      session.recorder = recorder;

      recorder.ondataavailable = ({ data }) => {
        if (data.size && sessionRef.current === session) session.chunks.push(data);
      };
      recorder.onstop = () => {
        releaseCapture(session);
        if (sessionRef.current !== session) return;
        sessionRef.current = null;
        setStatus('idle');

        const type = recorder.mimeType || session.chunks[0]?.type || '';
        const blob = new Blob(session.chunks, { type });
        if (!blob.size) {
          setError('No video was captured. Start a new recording and share a screen, window, or tab.');
          return;
        }

        const url = URL.createObjectURL(blob);
        if (recordingUrlRef.current) URL.revokeObjectURL(recordingUrlRef.current);
        recordingUrlRef.current = url;
        const extension = type.split(';')[0].split('/')[1];
        setRecording({
          url,
          blob,
          filename: `screen-recording-${Date.now()}${extension ? `.${extension}` : ''}`,
          duration: ((session.stoppedAt ?? performance.now()) - session.startedAt) / 1000,
        });
      };
      recorder.onerror = () => {
        if (sessionRef.current !== session) return;
        setError('Recording was interrupted. Any captured video will appear below.');
        finishRecording(session);
      };

      recorder.start(1000);
      session.startedAt = performance.now();
      setSeconds(0);
      setStatus('recording');
    } catch {
      releaseCapture(session);
      if (sessionRef.current !== session) return;
      sessionRef.current = null;
      setStatus('idle');
      setError(requestingMicrophone
        ? 'Microphone access failed. Allow microphone access or turn off Include microphone.'
        : 'Recording could not start. Choose a source and allow screen sharing when prompted.');
    }
  }

  const elapsed = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

  return (
    <div className="photo-editor">
      <div className="editor-header">
        <h2>Screen Recorder</h2>
        <p>Record a screen, window, or tab and download the video directly from your browser.</p>
      </div>
      <div className="editor-workspace" style={{ flexDirection: 'column', maxWidth: 800, margin: '0 auto' }}>
        <div className="toolbar" style={{ justifyContent: 'center', flexWrap: 'wrap', gap: 20 }}>
          <label className="control-group" style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" checked={includeMic} disabled={!supported || status !== 'idle'}
              onChange={(event) => setIncludeMic(event.target.checked)} />
            Include microphone
          </label>
          {status === 'recording' ? (
            <button type="button" className="btn-apply" onClick={() => finishRecording(sessionRef.current)}>
              Stop recording ({elapsed})
            </button>
          ) : (
            <button type="button" className="btn-apply" onClick={startRecording} disabled={!supported || status !== 'idle'}>
              {status === 'starting' ? 'Waiting for permission…'
                : status === 'stopping' ? 'Preparing video…'
                  : 'Start recording'}
            </button>
          )}
        </div>
        {!supported && <p role="status">Screen recording requires a supported browser on HTTPS or localhost.</p>}
        {error && <p role="alert">{error}</p>}
        {status === 'recording' && <p role="status">Recording in progress. Stop sharing in your browser or select Stop recording to finish.</p>}
        {status === 'idle' && recording && (
          <div className="canvas-container" style={{ flexDirection: 'column', gap: 16 }}>
            <video src={recording.url} controls aria-label="Recording preview" style={{ width: '100%', maxHeight: 420 }} />
            <div className="top-actions">
              <a className="btn-download" href={recording.url} download={recording.filename}>Download video</a>
              {onEditRecording && (
                <button type="button" className="btn-secondary" onClick={() => onEditRecording({
                  blob: recording.blob,
                  filename: recording.filename,
                  duration: recording.duration,
                })}>Edit recording</button>
              )}
            </div>
          </div>
        )}
        {supported && status === 'idle' && !recording && (
          <p>Shared audio is included when your browser offers it and you enable it in the sharing dialog.</p>
        )}
      </div>
    </div>
  );
}
