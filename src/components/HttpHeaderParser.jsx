import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const parseHeaders = (input) => {
    const headers = {};
    const lines = input.split('\n');

    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;

        const colonIndex = trimmed.indexOf(':');
        if (colonIndex === -1) continue;

        const name = trimmed.substring(0, colonIndex).trim();
        const value = trimmed.substring(colonIndex + 1).trim();

        if (name) {
            headers[name] = value;
        }
    }

    return headers;
};

const getHeaderInfo = (name) => {
    const headerDescriptions = {
        'Content-Type': 'Media type of the resource',
        'Content-Length': 'Size of the response body in bytes',
        'Cache-Control': 'Caching directives for browsers and proxies',
        'Authorization': 'Authentication credentials',
        'Accept': 'Content types the client can process',
        'Accept-Encoding': 'Encoding algorithms the client supports',
        'Accept-Language': 'Preferred languages for the response',
        'User-Agent': 'Client application information',
        'Host': 'Domain name of the server',
        'Cookie': 'Stored HTTP cookies',
        'Set-Cookie': 'Send cookies from server to client',
        'Location': 'URL for redirection',
        'Referer': 'Address of the previous page',
        'Origin': 'Origin of the request',
        'X-Requested-With': 'Indicates AJAX request',
        'X-Forwarded-For': 'Original client IP',
        'X-Frame-Options': 'Clickjacking protection',
        'Content-Security-Policy': 'Security policy for resources',
        'Strict-Transport-Security': 'Force HTTPS connections',
        'Access-Control-Allow-Origin': 'CORS allowed origins',
        'ETag': 'Resource version identifier',
        'Last-Modified': 'Last modification date',
        'Expires': 'Date after which response is stale',
        'Date': 'Date and time of the response',
        'Server': 'Server software information',
    };

    return headerDescriptions[name] || 'Custom header';
};

const categorizeHeader = (name) => {
    const categories = {
        request: ['Accept', 'Accept-Encoding', 'Accept-Language', 'Authorization', 'Cookie', 'Host', 'Referer', 'User-Agent', 'Origin', 'X-Requested-With'],
        response: ['Set-Cookie', 'Location', 'Server', 'Date', 'ETag', 'Last-Modified', 'Expires'],
        content: ['Content-Type', 'Content-Length', 'Content-Encoding', 'Content-Language', 'Content-Disposition'],
        caching: ['Cache-Control', 'ETag', 'Expires', 'Last-Modified', 'Pragma'],
        security: ['X-Frame-Options', 'Content-Security-Policy', 'Strict-Transport-Security', 'X-Content-Type-Options', 'X-XSS-Protection'],
        cors: ['Access-Control-Allow-Origin', 'Access-Control-Allow-Methods', 'Access-Control-Allow-Headers', 'Access-Control-Max-Age'],
    };

    for (const [category, headers] of Object.entries(categories)) {
        if (headers.some(h => name.toLowerCase() === h.toLowerCase())) {
            return category;
        }
    }
    return 'other';
};

const HttpHeaderParser = () => {
    const [input, setInput] = useState(`Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9
Cache-Control: max-age=3600, public
Accept: application/json, text/plain, */*
User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64)`);
    const [parsedHeaders, setParsedHeaders] = useState({});

    useEffect(() => {
        const headers = parseHeaders(input);
        setParsedHeaders(headers);
    }, [input]);

    const headerCount = Object.keys(parsedHeaders).length;

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>HTTP Header Parser</h2>
                <p className="calculator-description">Parse and analyze HTTP headers</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <label className="input-label" style={{ marginBottom: 0 }}>Paste HTTP Headers (one per line)</label>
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
                        </div>
                        <div className="input-wrapper">
                            <textarea
                                className="calculator-input"
                                rows={8}
                                placeholder="Content-Type: application/json&#10;Authorization: Bearer token..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                style={{ fontFamily: 'monospace' }}
                            />
                        </div>
                    </div>
                </div>

                <div className="calculator-results">
                    <div className="result-card primary">
                        <div className="result-label">Headers Found</div>
                        <div className="result-value primary-value">{headerCount}</div>
                    </div>

                    {Object.entries(parsedHeaders).map(([name, value]) => (
                        <div className="result-card" key={name}>
                            <div className="result-label" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ fontWeight: 'bold' }}>{name}</span>
                                <span style={{
                                    fontSize: '10px',
                                    padding: '2px 6px',
                                    borderRadius: '4px',
                                    background: '#e0e7ff',
                                    color: '#3730a3',
                                    textTransform: 'uppercase'
                                }}>
                                    {categorizeHeader(name)}
                                </span>
                            </div>
                            <div className="result-value" style={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>
                                {value}
                            </div>
                            <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                                {getHeaderInfo(name)}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default HttpHeaderParser;
