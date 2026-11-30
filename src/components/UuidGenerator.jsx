import { useState } from 'react';
import './EducationCalculator.css';

const generateUuid = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  const bytes = Array.from({ length: 16 }, () => Math.floor(Math.random() * 256));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.map((b) => b.toString(16).padStart(2, '0'));
  return `${hex.slice(0, 4).join('')}-${hex.slice(4, 6).join('')}-${hex.slice(6, 8).join('')}-${hex.slice(8, 10).join('')}-${hex.slice(10, 16).join('')}`;
};

const UuidGenerator = () => {
  const [uuid, setUuid] = useState(generateUuid());
  const [count, setCount] = useState('1');
  const [list, setList] = useState([uuid]);

  const handleGenerate = () => {
    const n = Math.max(1, Math.min(20, parseInt(count, 10) || 1));
    const values = Array.from({ length: n }, () => generateUuid());
    setList(values);
    setUuid(values[0]);
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>UUID Generator</h2>
        <p className="calculator-description">Generate UUID v4 identifiers</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">How Many</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={count} onChange={(e) => setCount(e.target.value)} />
              </div>
            </div>
            <button type="button" className="edu-action" onClick={handleGenerate}>Generate</button>
          </div>
        </div>
        <div className="calculator-results">
          <div className="result-card primary">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <div className="result-label" style={{ marginBottom: 0, color: 'rgba(255,255,255,0.9)' }}>Latest UUID</div>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(uuid);
                  const btn = document.getElementById('uuid-copy-btn');
                  if (btn) {
                    btn.textContent = 'Copied!';
                    setTimeout(() => btn.textContent = 'Copy', 2000);
                  }
                }}
                id="uuid-copy-btn"
                style={{
                  padding: '4px 10px',
                  fontSize: '12px',
                  borderRadius: '4px',
                  border: '1px solid rgba(255,255,255,0.3)',
                  background: 'rgba(255,255,255,0.2)',
                  cursor: 'pointer',
                  color: 'white',
                  transition: 'all 0.2s',
                  fontWeight: 500
                }}
                onMouseOver={(e) => {
                  e.target.style.background = 'rgba(255,255,255,0.3)';
                }}
                onMouseOut={(e) => {
                  e.target.style.background = 'rgba(255,255,255,0.2)';
                }}
              >
                Copy
              </button>
            </div>
            <div className="result-value primary-value" style={{ wordBreak: 'break-all', margin: 0 }}>{uuid}</div>
          </div>
          {list.map((val, idx) => (
            <div className="result-card" key={`${val}-${idx}`}>
              <div className="result-label">UUID {idx + 1}</div>
              <div className="result-value" style={{ wordBreak: 'break-all' }}>{val}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default UuidGenerator;
