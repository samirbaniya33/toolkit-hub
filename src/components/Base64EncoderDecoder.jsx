import { useEffect, useState } from 'react';
import './EducationCalculator.css';
import TextExpandModal from './TextExpandModal';

const Base64EncoderDecoder = () => {
  const [mode, setMode] = useState('encode');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [expandModal, setExpandModal] = useState(false);

  useEffect(() => {
    setError('');
    if (!input) {
      setOutput('');
      return;
    }

    try {
      if (mode === 'encode') {
        setOutput(btoa(unescape(encodeURIComponent(input))));
      } else {
        const decoded = decodeURIComponent(escape(atob(input)));
        setOutput(decoded);
      }
    } catch (err) {
      setError('Invalid input for selected mode.');
      setOutput('');
    }
  }, [input, mode]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Base64 Encoder / Decoder</h2>
        <p className="calculator-description">Convert text to and from Base64</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <button type="button" onClick={() => setMode('encode')} className={mode === 'encode' ? 'active' : ''}>
              Encode
            </button>
            <button type="button" onClick={() => setMode('decode')} className={mode === 'decode' ? 'active' : ''}>
              Decode
            </button>
          </div>
          <div className="input-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label className="input-label" style={{ marginBottom: 0 }}>Input</label>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const text = await navigator.clipboard.readText();
                      setInput(text);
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
                rows={6}
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
            </div>
          </div>
        </div>
        {error && (
          <div className="calculator-results">
            <div className="result-card">
              <div className="result-label">Error</div>
              <div className="result-value">{error}</div>
            </div>
          </div>
        )}
        {!error && output && (
          <div className="calculator-results">
            <div className="result-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <div className="result-label" style={{ marginBottom: 0 }}>Output</div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(output);
                    const btn = document.getElementById('base64-copy-btn');
                    if (btn) {
                      btn.textContent = 'Copied!';
                      setTimeout(() => btn.textContent = 'Copy', 2000);
                    }
                  }}
                  id="base64-copy-btn"
                  style={{
                    padding: '4px 10px',
                    fontSize: '12px',
                    borderRadius: '4px',
                    border: '1px solid #e0e0e0',
                    background: '#fff',
                    cursor: 'pointer',
                    color: '#666',
                    transition: 'all 0.2s',
                    fontWeight: 500
                  }}
                  onMouseOver={(e) => {
                    e.target.style.background = '#f0f0f0';
                    e.target.style.color = '#333';
                  }}
                  onMouseOut={(e) => {
                    e.target.style.background = '#fff';
                    e.target.style.color = '#666';
                  }}
                >
                  Copy
                </button>
              </div>
              <div className="result-value" style={{ wordBreak: 'break-all', margin: 0 }}>{output}</div>
            </div>
          </div>
        )}
      </div>
      <TextExpandModal
        isOpen={expandModal}
        onClose={() => setExpandModal(false)}
        value={input}
        onChange={setInput}
        title="Edit Input"
      />
    </div>
  );
};

export default Base64EncoderDecoder;
