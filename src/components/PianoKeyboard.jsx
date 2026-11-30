import { useState, useEffect, useRef, useCallback } from 'react';
import './PianoKeyboard.css';

const OCTAVE_NOTES = [
  { name: 'C',  type: 'white' },
  { name: 'C#', type: 'black' },
  { name: 'D',  type: 'white' },
  { name: 'D#', type: 'black' },
  { name: 'E',  type: 'white' },
  { name: 'F',  type: 'white' },
  { name: 'F#', type: 'black' },
  { name: 'G',  type: 'white' },
  { name: 'G#', type: 'black' },
  { name: 'A',  type: 'white' },
  { name: 'A#', type: 'black' },
  { name: 'B',  type: 'white' },
];

const BASE_FREQ = {
  C: 261.63, 'C#': 277.18, D: 293.66, 'D#': 311.13,
  E: 329.63, F: 349.23, 'F#': 369.99, G: 392.00,
  'G#': 415.30, A: 440.00, 'A#': 466.16, B: 493.88,
};

const BLACK_KEY_OFFSETS = { 'C#': 1, 'D#': 2, 'F#': 4, 'G#': 5, 'A#': 6 };

// keyboard key → note id (e.g. 'C4')
const KEY_MAP = {
  'a': 'C4',  'w': 'C#4', 's': 'D4',  'e': 'D#4', 'd': 'E4',
  'f': 'F4',  't': 'F#4', 'g': 'G4',  'y': 'G#4', 'h': 'A4',
  'u': 'A#4', 'j': 'B4',
  'k': 'C5',  'o': 'C#5', 'l': 'D5',  'p': 'D#5', ';': 'E5',
  "'": 'F5',  ']': 'F#5', 'z': 'G5',  'x': 'G#5', 'c': 'A5',
  'v': 'A#5', 'b': 'B5',
};

const NUM_OCTAVES = 2;
const START_OCTAVE = 4;
const TOTAL_WHITE = NUM_OCTAVES * 7;

const getFreq = (note, octave) => BASE_FREQ[note] * Math.pow(2, octave - 4);

const parseNoteId = (id) => {
  const octave = parseInt(id.slice(-1));
  const note = id.slice(0, -1);
  return { note, octave };
};

const PianoKeyboard = () => {
  const audioCtxRef = useRef(null);
  const activeNodesRef = useRef({});
  const [activeKeys, setActiveKeys] = useState(new Set());
  const [volume, setVolume] = useState(0.6);
  const [wave, setWave] = useState('triangle');

  const getCtx = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtxRef.current.state === 'suspended') audioCtxRef.current.resume();
    return audioCtxRef.current;
  };

  const playNote = useCallback((noteId) => {
    if (activeNodesRef.current[noteId]) return;
    const ctx = getCtx();
    const { note, octave } = parseNoteId(noteId);
    const freq = getFreq(note, octave);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(volume * 0.65, ctx.currentTime + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();

    activeNodesRef.current[noteId] = { osc, gain };
    setActiveKeys(prev => new Set([...prev, noteId]));
  }, [volume, wave]);

  const stopNote = useCallback((noteId) => {
    const nodes = activeNodesRef.current[noteId];
    if (!nodes) return;
    const ctx = audioCtxRef.current;
    const { osc, gain } = nodes;
    const t = ctx.currentTime;
    gain.gain.setValueAtTime(gain.gain.value, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    osc.stop(t + 0.35);
    delete activeNodesRef.current[noteId];
    setActiveKeys(prev => { const n = new Set(prev); n.delete(noteId); return n; });
  }, []);

  useEffect(() => {
    const down = (e) => {
      if (e.repeat || e.target.tagName === 'INPUT') return;
      const noteId = KEY_MAP[e.key.toLowerCase()] || KEY_MAP[e.key];
      if (noteId) playNote(noteId);
    };
    const up = (e) => {
      const noteId = KEY_MAP[e.key.toLowerCase()] || KEY_MAP[e.key];
      if (noteId) stopNote(noteId);
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, [playNote, stopNote]);

  const whiteKeyWidthPct = 100 / TOTAL_WHITE;
  const blackKeyWidthPct = whiteKeyWidthPct * 0.62;

  const allKeys = [];
  for (let oct = START_OCTAVE; oct < START_OCTAVE + NUM_OCTAVES; oct++) {
    OCTAVE_NOTES.forEach(({ name, type }) => {
      allKeys.push({ name, type, octave: oct, id: `${name}${oct}` });
    });
  }

  const whiteKeys = allKeys.filter(k => k.type === 'white');
  const blackKeys = allKeys.filter(k => k.type === 'black');

  const getBlackKeyLeft = (name, octaveIndex) => {
    const wkPerOct = 7;
    const offset = BLACK_KEY_OFFSETS[name] + octaveIndex * wkPerOct;
    return offset * whiteKeyWidthPct - blackKeyWidthPct / 2;
  };

  return (
    <div className="piano-page">
      {/* Portrait overlay — shown via CSS on mobile portrait */}
      <div className="rotate-overlay">
        <div className="rotate-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="2" width="16" height="20" rx="2"/>
            <path d="M9 21h6"/>
            <path d="M12 3v2"/>
            <path d="M3 9l3-3 3 3" />
            <path d="M6 6v6"/>
          </svg>
        </div>
        <h3>Rotate your phone</h3>
        <p>The piano needs landscape mode to display all keys</p>
      </div>

      {/* Piano — hidden on mobile portrait */}
      <div className="piano-content">
        <div className="piano-header">
          <h2>Virtual Piano</h2>
          <p className="piano-subtitle">Click keys or use keyboard shortcuts</p>
        </div>

        <div className="piano-controls">
          <div className="control-group">
            <label>Volume</label>
            <input
              type="range" min="0" max="1" step="0.05"
              value={volume}
              onChange={e => setVolume(parseFloat(e.target.value))}
            />
          </div>
          <div className="control-group">
            <label>Sound</label>
            <div className="wave-buttons">
              {['triangle', 'sine', 'square', 'sawtooth'].map(w => (
                <button
                  key={w}
                  className={`wave-btn ${wave === w ? 'active' : ''}`}
                  onClick={() => setWave(w)}
                >
                  {w.charAt(0).toUpperCase() + w.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="piano-wrapper">
          <div className="piano-keys" style={{ position: 'relative', height: '180px' }}>
            {/* White keys */}
            {whiteKeys.map((k, i) => (
              <div
                key={k.id}
                className={`key white-key ${activeKeys.has(k.id) ? 'active' : ''}`}
                style={{ width: `${whiteKeyWidthPct}%`, left: `${i * whiteKeyWidthPct}%`, position: 'absolute', height: '100%' }}
                onMouseDown={() => playNote(k.id)}
                onMouseUp={() => stopNote(k.id)}
                onMouseLeave={() => stopNote(k.id)}
                onTouchStart={e => { e.preventDefault(); playNote(k.id); }}
                onTouchEnd={e => { e.preventDefault(); stopNote(k.id); }}
              >
                <span className="key-label">{k.name}{k.octave}</span>
              </div>
            ))}

            {/* Black keys */}
            {blackKeys.map((k) => {
              const octIdx = k.octave - START_OCTAVE;
              const leftPct = getBlackKeyLeft(k.name, octIdx);
              return (
                <div
                  key={k.id}
                  className={`key black-key ${activeKeys.has(k.id) ? 'active' : ''}`}
                  style={{ width: `${blackKeyWidthPct}%`, left: `${leftPct}%`, position: 'absolute', height: '62%', top: 0, zIndex: 2 }}
                  onMouseDown={() => playNote(k.id)}
                  onMouseUp={() => stopNote(k.id)}
                  onMouseLeave={() => stopNote(k.id)}
                  onTouchStart={e => { e.preventDefault(); playNote(k.id); }}
                  onTouchEnd={e => { e.preventDefault(); stopNote(k.id); }}
                />
              );
            })}
          </div>
        </div>

        <div className="keyboard-legend">
          <p>Keyboard shortcuts — Octave 4: <strong>A W S E D F T G Y H U J</strong> &nbsp;|&nbsp; Octave 5: <strong>K O L P ; ' Z X C V B</strong></p>
        </div>
      </div>
    </div>
  );
};

export default PianoKeyboard;
