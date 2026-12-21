import { useEffect, useRef, useState } from 'react';
import { downloadFile } from '../utils/converters';
import { makeMorseAudio, morseAlphabet, morseToText, textToMorse } from '../utils/morseCode';
import { canSaveOfflineTool, isOfflineToolSaved, saveOfflineTool } from '../utils/offlineTool';
import './PhotoEditor.css';
import './MorseCodeTools.css';

const tool = 'morse-code';
const modes = [['encode', 'Text to Morse'], ['decode', 'Morse to text'], ['tap', 'Tap Morse']];

function release(player) {
  if (!player) return;
  player.audio.pause();
  URL.revokeObjectURL(player.url);
}

export default function MorseCodeTools() {
  const player = useRef(null);
  const keyDown = useRef(null);
  const [mode, setMode] = useState('encode');
  const [text, setText] = useState('');
  const [morse, setMorse] = useState('');
  const [taps, setTaps] = useState('');
  const [speed, setSpeed] = useState(20);
  const [playing, setPlaying] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [message, setMessage] = useState('');
  const [offline, setOffline] = useState('ready');
  const input = mode === 'encode' ? text : mode === 'decode' ? morse : taps;
  const { output, morse: audioCode, unknown } = mode === 'encode' ? textToMorse(input) : morseToText(input);
  const canPlay = Boolean(audioCode) && !unknown.length;

  useEffect(() => {
    let active = true;
    if (canSaveOfflineTool) {
      isOfflineToolSaved(tool).then((saved) => {
        if (saved && active) setOffline('saved');
      }).catch(() => {});
    }
    return () => {
      active = false;
      const current = player.current;
      player.current = null;
      release(current);
    };
  }, []);

  function stop() {
    const current = player.current;
    player.current = null;
    release(current);
    setPlaying(false);
  }

  function change(callback) {
    stop();
    setMessage('');
    callback();
  }

  async function play() {
    setMessage('');
    let current;
    try {
      const url = URL.createObjectURL(makeMorseAudio(audioCode, speed));
      current = { url, audio: new Audio(url) };
      player.current = current;
      setPlaying(true);
      current.audio.addEventListener('ended', () => {
        if (player.current === current) stop();
      }, { once: true });
      await current.audio.play();
    } catch (error) {
      if (current && player.current !== current) return;
      stop();
      setMessage(current ? 'Audio could not play. Try downloading the WAV file.' : error.message);
    }
  }

  function saveAudio() {
    setMessage('');
    try {
      downloadFile(makeMorseAudio(audioCode, speed), 'morse-code.wav');
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(output);
      setMessage('Copied.');
    } catch {
      setMessage('Select the result to copy it.');
    }
  }

  function addMark(mark) {
    change(() => setTaps((current) => current + mark));
  }

  function addBreak(word) {
    change(() => setTaps((current) => current.replace(/[\s/]+$/u, '') + (word ? ' / ' : ' ')));
  }

  function beginTap() {
    if (keyDown.current != null) return;
    keyDown.current = performance.now();
    setPressed(true);
  }

  function endTap(commit) {
    const start = keyDown.current;
    if (start == null) return;
    keyDown.current = null;
    setPressed(false);
    if (commit) addMark(performance.now() - start < 2400 / speed ? '.' : '-');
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
    <div className="photo-editor morse-tools">
      <header className="editor-header">
        <h2>Morse Code Tools</h2>
        <p>Translate text, listen to Morse code, or practise tapping it.</p>
      </header>
      <div className="morse-actions" role="group" aria-label="Morse tool">
        {modes.map(([key, label]) => (
          <button key={key} type="button" className={mode === key ? 'btn-apply' : 'btn-secondary'}
            aria-pressed={mode === key} onClick={() => change(() => { endTap(false); setMode(key); })}>{label}</button>
        ))}
      </div>

      {mode !== 'tap' ? (
        <label className="morse-field">{mode === 'encode' ? 'Text' : 'Morse code'}
          <textarea value={input} rows={4} placeholder={mode === 'encode' ? 'e.g. HELLO WORLD' : 'e.g. ... --- ... / .-'}
            onChange={({ target }) => change(() => mode === 'encode' ? setText(target.value) : setMorse(target.value))} />
        </label>
      ) : (
        <>
          <p>Tap briefly for a dot or hold for a dash. Add a letter or word break between groups.</p>
          <button type="button" className="btn-apply morse-tap" data-pressed={pressed}
            onPointerDown={(event) => {
              if (event.button !== 0 || keyDown.current != null) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              beginTap();
            }}
            onPointerUp={() => endTap(true)} onLostPointerCapture={() => endTap(false)}
            onKeyDown={(event) => { if (event.key === ' ') { event.preventDefault(); beginTap(); } }}
            onKeyUp={(event) => { if (event.key === ' ') { event.preventDefault(); endTap(true); } }}
            onBlur={() => endTap(false)}>Tap or hold</button>
          <div className="morse-actions">
            <button type="button" className="btn-secondary" onClick={() => addMark('.')}>Dot</button>
            <button type="button" className="btn-secondary" onClick={() => addMark('-')}>Dash</button>
            <button type="button" className="btn-secondary" disabled={!taps.trim()} onClick={() => addBreak(false)}>Letter break</button>
            <button type="button" className="btn-secondary" disabled={!taps.trim()} onClick={() => addBreak(true)}>Word break</button>
            <button type="button" className="btn-secondary" disabled={!taps}
              onClick={() => change(() => setTaps((current) => current.slice(0, -1)))}>Backspace</button>
            <button type="button" className="btn-secondary" disabled={!taps} onClick={() => change(() => setTaps(''))}>Clear</button>
          </div>
          <output className="morse-tapped" aria-label="Tapped Morse code">{taps || 'Your taps appear here'}</output>
        </>
      )}

      <label className="morse-field">{mode === 'encode' ? 'Morse code' : 'Decoded text'}
        <textarea readOnly rows={3} value={output} />
      </label>
      {unknown.length > 0 && <p role="status">Unrecognized {mode === 'encode' ? 'characters' : 'codes'} · {unknown.join(' ')}</p>}
      <div className="morse-actions">
        <label>Speed
          <select value={speed} onChange={({ target }) => change(() => setSpeed(Number(target.value)))}>
            {[5, 10, 15, 20, 25, 30].map((value) => <option key={value} value={value}>{value} WPM</option>)}
          </select>
        </label>
        <button type="button" className="btn-secondary" disabled={!output} onClick={copy}>Copy result</button>
        <button type="button" className="btn-apply" disabled={!canPlay} onClick={playing ? stop : play}>{playing ? 'Stop' : 'Play Morse'}</button>
        <button type="button" className="btn-download" disabled={!canPlay} onClick={saveAudio}>Download WAV</button>
      </div>
      {message && <p role="status">{message}</p>}
      <details className="morse-reference">
        <summary>Morse code reference</summary>
        <dl>{Object.entries(morseAlphabet).map(([character, code]) => (
          <div key={character}><dt>{character}</dt><dd>{code}</dd></div>
        ))}</dl>
      </details>
      {canSaveOfflineTool && (
        <div className="morse-actions">
          <button type="button" className="btn-secondary" onClick={saveOffline} disabled={offline === 'saving' || offline === 'saved'}>
            {offline === 'saved' ? 'Saved offline' : offline === 'saving' ? 'Saving…' : 'Save for offline use'}
          </button>
          {offline === 'error' && <p role="alert">Offline saving failed. Reconnect and try again.</p>}
        </div>
      )}
    </div>
  );
}
