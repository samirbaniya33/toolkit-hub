import { useEffect, useRef, useState } from 'react';
import { getAudioExportType, getVideoExportType, trimVideo } from '../utils/trimVideo';
import SampleFilesButton from './SampleFilesButton';
import './PhotoEditor.css';
import './VideoEditor.css';

function TrimPoint({ label, value, min, max, onChange, disabled }) {
  const formatted = value.toFixed(2);

  return (
    <div className="video-trim-point">
      <label>
        {label}
        <input type="range" min={min} max={max} step="any" value={value} disabled={disabled}
          onChange={(event) => onChange(Number(event.target.value))} />
      </label>
      <label>
        Seconds
        <input key={formatted} type="number" aria-label={label + ' in seconds'} step="any"
          min={min} max={max} defaultValue={formatted} disabled={disabled}
          onBlur={(event) => {
            const input = event.currentTarget;
            const number = input.valueAsNumber;
            if (!Number.isFinite(number) || number === Number(formatted)) {
              input.value = formatted;
              return;
            }
            const time = Math.min(max, Math.max(min, number));
            input.value = time.toFixed(2);
            onChange(time);
          }}
          onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); }} />
      </label>
    </div>
  );
}

function VideoTrimWorkspace({ source, mimeType, audioType }) {
  const [range, setRange] = useState(null);
  const [rate, setRate] = useState(1);
  const [progress, setProgress] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const videoRef = useRef(null);
  const previewEndRef = useRef(null);
  const probingDurationRef = useRef(false);
  const exportRef = useRef(null);
  const resultUrlRef = useRef('');
  const exporting = progress !== null;

  useEffect(() => {
    const video = videoRef.current;
    const url = URL.createObjectURL(source.blob);
    video.src = url;

    return () => {
      exportRef.current?.abort();
      video.removeAttribute('src');
      video.load();
      URL.revokeObjectURL(url);
      if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    };
  }, [source]);

  function setDuration(duration) {
    if (Number.isFinite(duration) && duration > 0) {
      setRange({ duration, start: 0, end: duration });
    } else {
      setError('The length of this video could not be read.');
    }
  }

  function loadMetadata(event) {
    const video = event.currentTarget;
    if (!video.videoWidth) {
      setError('Choose a file that contains a video track.');
    } else if (Number.isFinite(video.duration)) {
      setDuration(video.duration);
    } else if (source.duration > 0) {
      setDuration(source.duration);
    } else {
      // Some browser recordings omit duration metadata until the browser seeks to the end.
      probingDurationRef.current = true;
      video.currentTime = Number.MAX_SAFE_INTEGER;
    }
  }

  function clearResult() {
    if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    resultUrlRef.current = '';
    setResult(null);
  }

  function setPoint(point, value) {
    const minLength = Math.min(0.1, range.duration);
    const min = point === 'start' ? 0 : Math.min(range.duration, range.start + minLength);
    const max = point === 'start' ? range.end - minLength : range.duration;
    const time = Math.min(max, Math.max(min, value));
    if (time === range[point]) return;

    const video = videoRef.current;
    video.pause();
    video.currentTime = time;
    setRange({ ...range, [point]: time });
    setError('');
    clearResult();
  }

  function previewSelection() {
    const video = videoRef.current;
    video.playbackRate = rate;
    video.currentTime = range.start;
    previewEndRef.current = range.end;
    video.play().catch((playError) => {
      if (playError.name !== 'AbortError') setError('The selected clip could not be played.');
    });
  }

  async function exportSelection(audioOnly = false) {
    if (exportRef.current) return;

    const controller = new AbortController();
    exportRef.current = controller;
    const video = videoRef.current;
    video.pause();
    setError('');
    clearResult();
    setProgress(0);

    try {
      const blob = await trimVideo({
        url: video.currentSrc,
        mimeType: audioOnly ? audioType : mimeType,
        rate,
        audioOnly,
        start: range.start,
        end: range.end,
        signal: controller.signal,
        onProgress: (value) => setProgress(Math.min(99, Math.floor(value * 100))),
      });
      if (controller.signal.aborted) return;

      const url = URL.createObjectURL(blob);
      resultUrlRef.current = url;
      const extension = blob.type.includes('/mp4') ? (audioOnly ? 'm4a' : 'mp4')
        : blob.type.includes('/ogg') ? 'ogg' : 'webm';
      const suffix = audioOnly ? '-audio' : '-trimmed';
      setResult({ url, audioOnly, filename: source.filename.replace(/\.[^.]+$/, '') + suffix + '.' + extension });
    } catch (exportError) {
      if (!controller.signal.aborted) setError(exportError.message || 'The clip could not be exported.');
    } finally {
      exportRef.current = null;
      if (videoRef.current) setProgress(null);
    }
  }

  const minLength = range ? Math.min(0.1, range.duration) : 0;

  return (
    <div className="video-trim-workspace">
      <div className="canvas-container">
        <video ref={videoRef} controls={!exporting} playsInline preload="auto" aria-label="Video preview"
          onLoadedMetadata={loadMetadata}
          onError={() => {
            setRange(null);
            setError('Your browser could not open this video. Try a playable MP4 or WebM file.');
          }}
          onSeeked={(event) => {
            if (!probingDurationRef.current) return;
            probingDurationRef.current = false;
            const video = event.currentTarget;
            setDuration(Number.isFinite(video.duration) ? video.duration : video.currentTime);
            video.currentTime = 0;
          }}
          onPause={() => { previewEndRef.current = null; }}
          onTimeUpdate={(event) => {
            const video = event.currentTarget;
            const end = previewEndRef.current;
            if (end !== null && video.currentTime >= end) {
              video.pause();
              video.currentTime = end;
              previewEndRef.current = null;
            }
          }} />
      </div>
      <p className="video-trim-file">{source.filename}</p>
      {range && (
        <>
          <div className="video-trim-points">
            <TrimPoint label="Start" value={range.start} min={0} max={range.end - minLength}
              disabled={exporting} onChange={(value) => setPoint('start', value)} />
            <TrimPoint label="End" value={range.end} min={Math.min(range.duration, range.start + minLength)} max={range.duration}
              disabled={exporting} onChange={(value) => setPoint('end', value)} />
          </div>
          <div className="video-trim-actions">
            <label>
              Playback and export speed{' '}
              <select value={rate} disabled={exporting} onChange={(event) => {
                const speed = Number(event.target.value);
                videoRef.current.defaultPlaybackRate = speed;
                videoRef.current.playbackRate = speed;
                setRate(speed);
                setError('');
                clearResult();
              }}>
                {[0.5, 0.75, 1, 1.25, 1.5, 2].map((speed) => <option key={speed} value={speed}>{speed}×</option>)}
              </select>
            </label>
          </div>
          <p>Output duration · {((range.end - range.start) / rate).toFixed(2)} seconds</p>
          <div className="video-trim-actions">
            <button type="button" className="btn-secondary" disabled={exporting} onClick={previewSelection}>
              Play selection
            </button>
            {exporting ? (
              <button type="button" className="btn-secondary" onClick={() => exportRef.current?.abort()}>
                Cancel export
              </button>
            ) : (
              <>
                <button type="button" className="btn-apply" disabled={!mimeType} onClick={() => exportSelection()}>
                  {mimeType ? 'Export ' + (mimeType.startsWith('video/mp4') ? 'MP4' : 'WebM') : 'Export clip'}
                </button>
                <button type="button" className="btn-secondary" disabled={!audioType} onClick={() => exportSelection(true)}>
                  Extract audio
                </button>
              </>
            )}
            {result && <a className="btn-download" href={result.url} download={result.filename}>{result.audioOnly ? 'Download audio' : 'Download clip'}</a>}
          </div>
        </>
      )}
      {!range && !error && <p role="status">Loading video…</p>}
      {exporting && (
        <div className="video-trim-progress">
          <p role="status">Exporting at the selected speed. Keep this tab active.</p>
          <progress value={progress} max="100" aria-label="Export progress" />
        </div>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

export default function VideoEditor({ initialVideo }) {
  const [source, setSource] = useState(initialVideo);
  const [sourceVersion, setSourceVersion] = useState(0);
  const fileInputRef = useRef(null);
  const mimeType = getVideoExportType();
  const audioType = getAudioExportType();

  function loadVideo(file) {
    setSource({ blob: file, filename: file.name });
    setSourceVersion((version) => version + 1);
  }

  return (
    <div className="photo-editor video-editor">
      <div className="editor-header">
        <h2>Video Editor</h2>
        <p>Trim a video, change its speed, or extract audio directly in your browser.</p>
      </div>
      <input ref={fileInputRef} type="file" accept="video/*,.mkv,.mov" hidden
        onChange={(event) => {
          const [file] = event.target.files;
          if (file) loadVideo(file);
          event.target.value = '';
        }} />
      <div className={source ? 'top-actions' : 'upload-area'}>
        <button type="button" className={source ? 'btn-secondary' : 'btn-apply'}
          onClick={() => fileInputRef.current.click()}>{source ? 'Choose another video' : 'Choose video'}</button>
        {!source && <SampleFilesButton className="btn-secondary" formats={['video']}
          label="Try sample video" onLoad={([file]) => loadVideo(file)} />}
      </div>
      {!mimeType && <p role="status">Video export is unavailable in this browser.</p>}
      {!audioType && <p role="status">Audio extraction is unavailable in this browser.</p>}
      {source && <VideoTrimWorkspace key={sourceVersion} source={source} mimeType={mimeType} audioType={audioType} />}
    </div>
  );
}
