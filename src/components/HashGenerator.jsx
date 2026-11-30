import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const toHex = (buffer) => Array.from(new Uint8Array(buffer)).map((b) => b.toString(16).padStart(2, '0')).join('');

const HashGenerator = () => {
  const [algorithm, setAlgorithm] = useState('SHA-256');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    if (!input) {
      setOutput('');
      return;
    }

    const run = async () => {
      try {
        const encoder = new TextEncoder();
        const data = encoder.encode(input);
        const hash = await crypto.subtle.digest(algorithm, data);
        setOutput(toHex(hash));
      } catch (err) {
        setError('Hashing failed.');
        setOutput('');
      }
    };

    run();
  }, [input, algorithm]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Hash Generator</h2>
        <p className="calculator-description">Generate SHA hashes from text</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Algorithm</label>
              <div className="input-wrapper">
                <select className="calculator-input" value={algorithm} onChange={(e) => setAlgorithm(e.target.value)}>
                  <option value="SHA-1">SHA-1</option>
                  <option value="SHA-256">SHA-256</option>
                  <option value="SHA-384">SHA-384</option>
                  <option value="SHA-512">SHA-512</option>
                </select>
              </div>
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Input Text</label>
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
                <div className="result-label" style={{ marginBottom: 0 }}>Hash Output</div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(output);
                    const btn = document.getElementById('hash-copy-btn');
                    if (btn) {
                      btn.textContent = 'Copied!';
                      setTimeout(() => btn.textContent = 'Copy', 2000);
                    }
                  }}
                  id="hash-copy-btn"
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
              <div className="result-value" style={{ wordBreak: 'break-all', margin: 0, fontFamily: 'monospace' }}>{output}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HashGenerator;
