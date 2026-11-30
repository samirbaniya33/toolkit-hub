import { useMemo, useState } from 'react';
import './EducationCalculator.css';
import TextExpandModal from './TextExpandModal';

const analyzeText = (text) => {
  if (!text || !text.trim()) {
    return {
      characters: 0,
      charactersNoSpaces: 0,
      words: 0,
      sentences: 0,
      paragraphs: 0,
      lines: 0,
      readingTimeMinutes: 0,
      speakingTimeMinutes: 0,
    };
  }

  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s/g, '').length;
  
  // Word count - split by whitespace and filter empty strings
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  
  // Sentence count - split by sentence-ending punctuation
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
  
  // Paragraph count - split by double newlines or more
  const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length || 1;
  
  // Line count
  const lines = text.split('\n').length;
  
  // Reading time (average 200-250 words per minute, using 225)
  const readingTimeMinutes = words / 225;
  
  // Speaking time (average 125-150 words per minute, using 140)
  const speakingTimeMinutes = words / 140;

  return {
    characters,
    charactersNoSpaces,
    words,
    sentences,
    paragraphs,
    lines,
    readingTimeMinutes,
    speakingTimeMinutes,
  };
};

const formatTime = (minutes) => {
  if (minutes < 1) {
    const seconds = Math.round(minutes * 60);
    return `${seconds} sec`;
  }
  const mins = Math.floor(minutes);
  const secs = Math.round((minutes - mins) * 60);
  if (secs === 0) return `${mins} min`;
  return `${mins} min ${secs} sec`;
};

const TextAnalyzer = () => {
  const [text, setText] = useState('');
  const [expandModal, setExpandModal] = useState(false);

  const result = useMemo(() => analyzeText(text), [text]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Text Analyzer</h2>
        <p className="calculator-description">Count words, characters, sentences, and estimate reading time</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label className="input-label" style={{ marginBottom: 0 }}>Enter or paste your text</label>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const text = await navigator.clipboard.readText();
                      setText(text);
                    } catch (err) {
                      console.error('Failed to read clipboard:', err);
                    }
                  }}
                  style={{
                    padding: '4px 10px',
                    fontSize: '12px',
                    borderRadius: '4px',
                    border: '1px solid #4CAF50',
                    background: '#f0fdf4',
                    cursor: 'pointer',
                    color: '#4CAF50',
                    fontWeight: 500
                  }}
                >
                  Paste
                </button>
                <button
                  type="button"
                  onClick={() => setExpandModal(true)}
                  style={{
                    padding: '4px 8px',
                    fontSize: '12px',
                    borderRadius: '4px',
                    border: '1px solid #6366f1',
                    background: '#eef2ff',
                    cursor: 'pointer',
                    color: '#6366f1',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                  title="Expand"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="15 3 21 3 21 9"></polyline>
                    <polyline points="9 21 3 21 3 15"></polyline>
                    <line x1="21" y1="3" x2="14" y2="10"></line>
                    <line x1="3" y1="21" x2="10" y2="14"></line>
                  </svg>
                </button>
              </div>
            </div>
            <div className="input-wrapper">
              <textarea
                className="calculator-input"
                rows={10}
                placeholder="Start typing or paste your text here..."
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </div>
          </div>
        </div>
        <div className="calculator-results">
          <div className="result-card primary">
            <div className="result-label">Words</div>
            <div className="result-value primary-value">{result.words.toLocaleString()}</div>
          </div>
          <div className="result-card">
            <div className="result-label">Characters</div>
            <div className="result-value">{result.characters.toLocaleString()}</div>
          </div>
          <div className="result-card">
            <div className="result-label">Characters (no spaces)</div>
            <div className="result-value">{result.charactersNoSpaces.toLocaleString()}</div>
          </div>
          <div className="result-card">
            <div className="result-label">Sentences</div>
            <div className="result-value">{result.sentences.toLocaleString()}</div>
          </div>
          <div className="result-card">
            <div className="result-label">Paragraphs</div>
            <div className="result-value">{result.paragraphs.toLocaleString()}</div>
          </div>
          <div className="result-card">
            <div className="result-label">Lines</div>
            <div className="result-value">{result.lines.toLocaleString()}</div>
          </div>
          <div className="result-card">
            <div className="result-label">Reading Time</div>
            <div className="result-value">{formatTime(result.readingTimeMinutes)}</div>
          </div>
          <div className="result-card">
            <div className="result-label">Speaking Time</div>
            <div className="result-value">{formatTime(result.speakingTimeMinutes)}</div>
          </div>
        </div>
      </div>
      <TextExpandModal
        isOpen={expandModal}
        onClose={() => setExpandModal(false)}
        value={text}
        onChange={setText}
        title="Edit Text"
      />
    </div>
  );
};

export default TextAnalyzer;
