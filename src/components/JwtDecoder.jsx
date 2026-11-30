import { useEffect, useState } from 'react';
import './EducationCalculator.css';
import TextExpandModal from './TextExpandModal';

const base64UrlDecode = (str) => {
  const pad = '='.repeat((4 - (str.length % 4)) % 4);
  const base64 = (str + pad).replace(/-/g, '+').replace(/_/g, '/');
  return decodeURIComponent(escape(atob(base64)));
};

const JwtDecoder = () => {
  const [token, setToken] = useState('');
  const [header, setHeader] = useState('');
  const [payload, setPayload] = useState('');
  const [error, setError] = useState('');
  const [expandModal, setExpandModal] = useState(false);

  useEffect(() => {
    setError('');
    setHeader('');
    setPayload('');

    if (!token) {
      return;
    }

    const parts = token.split('.');
    if (parts.length < 2) {
      setError('Invalid JWT format.');
      return;
    }

    try {
      const decodedHeader = JSON.parse(base64UrlDecode(parts[0]));
      const decodedPayload = JSON.parse(base64UrlDecode(parts[1]));
      setHeader(JSON.stringify(decodedHeader, null, 2));
      setPayload(JSON.stringify(decodedPayload, null, 2));
    } catch (err) {
      setError('Unable to decode JWT.');
    }
  }, [token]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>JWT Decoder</h2>
        <p className="calculator-description">Decode header and payload (no signature verification)</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label className="input-label" style={{ marginBottom: 0 }}>JWT Token</label>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const text = await navigator.clipboard.readText();
                      setToken(text);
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
                value={token}
                onChange={(e) => setToken(e.target.value)}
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
        {!error && (header || payload) && (
          <div className="calculator-results">
            {header && (
              <div className="result-card">
                <div className="result-label">Header</div>
                <pre className="result-value" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{header}</pre>
              </div>
            )}
            {payload && (
              <div className="result-card">
                <div className="result-label">Payload</div>
                <pre className="result-value" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{payload}</pre>
              </div>
            )}
          </div>
        )}
      </div>
      <TextExpandModal
        isOpen={expandModal}
        onClose={() => setExpandModal(false)}
        value={token}
        onChange={setToken}
        title="Edit JWT Token"
      />
    </div>
  );
};

export default JwtDecoder;
