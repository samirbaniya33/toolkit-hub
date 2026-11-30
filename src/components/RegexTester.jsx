import { useEffect, useState } from 'react';
import './EducationCalculator.css';
import TextExpandModal from './TextExpandModal';

const RegexTester = () => {
  const [pattern, setPattern] = useState('[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}');
  const [flags, setFlags] = useState('g');
  const [testText, setTestText] = useState('Contact us at support@example.com or sales@example.org for more information.');
  const [matches, setMatches] = useState([]);
  const [error, setError] = useState('');
  const [expandModal, setExpandModal] = useState(false);

  useEffect(() => {
    setError('');
    setMatches([]);
    if (!pattern || !testText) {
      return;
    }
    try {
      const regex = new RegExp(pattern, flags);
      const results = [];
      let match;
      while ((match = regex.exec(testText)) !== null) {
        results.push({
          value: match[0],
          index: match.index,
        });
        if (!regex.global) {
          break;
        }
        if (match.index === regex.lastIndex) {
          regex.lastIndex += 1;
        }
      }
      setMatches(results);
    } catch (err) {
      setError('Invalid regular expression.');
    }
  }, [pattern, flags, testText]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Regex Tester</h2>
        <p className="calculator-description">Test regular expressions against text</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Pattern</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="text" value={pattern} onChange={(e) => setPattern(e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Flags</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="text" value={flags} onChange={(e) => setFlags(e.target.value)} />
              </div>
            </div>
          </div>
          <div className="input-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label className="input-label" style={{ marginBottom: 0 }}>Test Text</label>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const text = await navigator.clipboard.readText();
                      setTestText(text);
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
                value={testText}
                onChange={(e) => setTestText(e.target.value)}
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
        {!error && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Matches Found</div>
              <div className="result-value primary-value">{matches.length}</div>
            </div>
            {matches.map((m, idx) => (
              <div className="result-card" key={`${m.value}-${idx}`}>
                <div className="result-label">Match {idx + 1}</div>
                <div className="result-value">{m.value} (index {m.index})</div>
              </div>
            ))}
          </div>
        )}
      </div>
      <TextExpandModal
        isOpen={expandModal}
        onClose={() => setExpandModal(false)}
        value={testText}
        onChange={setTestText}
        title="Edit Test Text"
      />
    </div>
  );
};

export default RegexTester;
