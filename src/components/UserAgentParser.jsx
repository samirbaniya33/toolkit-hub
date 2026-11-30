import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const parseUserAgent = (ua) => {
    const result = {
        browser: { name: 'Unknown', version: '' },
        os: { name: 'Unknown', version: '' },
        device: { type: 'Desktop', brand: '', model: '' },
        engine: { name: 'Unknown', version: '' },
        isBot: false,
        isMobile: false,
        isTablet: false,
        raw: ua,
    };

    if (!ua) return result;

    // Check for bots
    if (/bot|crawler|spider|googlebot|bingbot|yandex|baidu|duckduck/i.test(ua)) {
        result.isBot = true;
        result.device.type = 'Bot';
    }

    // Browser detection
    if (/Edg\/(\d+[\.\d]*)/i.test(ua)) {
        result.browser = { name: 'Microsoft Edge', version: ua.match(/Edg\/(\d+[\.\d]*)/i)[1] };
    } else if (/OPR\/(\d+[\.\d]*)/i.test(ua)) {
        result.browser = { name: 'Opera', version: ua.match(/OPR\/(\d+[\.\d]*)/i)[1] };
    } else if (/Chrome\/(\d+[\.\d]*)/i.test(ua)) {
        result.browser = { name: 'Chrome', version: ua.match(/Chrome\/(\d+[\.\d]*)/i)[1] };
    } else if (/Safari\/(\d+[\.\d]*)/i.test(ua) && !/Chrome/i.test(ua)) {
        result.browser = { name: 'Safari', version: ua.match(/Version\/(\d+[\.\d]*)/i)?.[1] || '' };
    } else if (/Firefox\/(\d+[\.\d]*)/i.test(ua)) {
        result.browser = { name: 'Firefox', version: ua.match(/Firefox\/(\d+[\.\d]*)/i)[1] };
    } else if (/MSIE\s(\d+[\.\d]*)/i.test(ua) || /Trident.*rv:(\d+[\.\d]*)/i.test(ua)) {
        result.browser = { name: 'Internet Explorer', version: ua.match(/(?:MSIE\s|rv:)(\d+[\.\d]*)/i)[1] };
    }

    // Engine detection
    if (/AppleWebKit\/(\d+[\.\d]*)/i.test(ua)) {
        result.engine = { name: 'WebKit', version: ua.match(/AppleWebKit\/(\d+[\.\d]*)/i)[1] };
    } else if (/Gecko\/(\d+)/i.test(ua)) {
        result.engine = { name: 'Gecko', version: ua.match(/Gecko\/(\d+)/i)[1] };
    } else if (/Trident\/(\d+[\.\d]*)/i.test(ua)) {
        result.engine = { name: 'Trident', version: ua.match(/Trident\/(\d+[\.\d]*)/i)[1] };
    }

    // OS detection
    if (/Windows NT 10/i.test(ua)) {
        result.os = { name: 'Windows', version: '10/11' };
    } else if (/Windows NT 6\.3/i.test(ua)) {
        result.os = { name: 'Windows', version: '8.1' };
    } else if (/Windows NT 6\.2/i.test(ua)) {
        result.os = { name: 'Windows', version: '8' };
    } else if (/Windows NT 6\.1/i.test(ua)) {
        result.os = { name: 'Windows', version: '7' };
    } else if (/Mac OS X (\d+[._\d]*)/i.test(ua)) {
        result.os = { name: 'macOS', version: ua.match(/Mac OS X (\d+[._\d]*)/i)[1].replace(/_/g, '.') };
    } else if (/Android (\d+[\.\d]*)/i.test(ua)) {
        result.os = { name: 'Android', version: ua.match(/Android (\d+[\.\d]*)/i)[1] };
    } else if (/iPhone OS (\d+[._\d]*)/i.test(ua) || /iPad.*OS (\d+[._\d]*)/i.test(ua)) {
        const version = ua.match(/(?:iPhone|iPad).*OS (\d+[._\d]*)/i)?.[1]?.replace(/_/g, '.') || '';
        result.os = { name: 'iOS', version };
    } else if (/Linux/i.test(ua)) {
        result.os = { name: 'Linux', version: '' };
    }

    // Device detection
    if (/iPad/i.test(ua)) {
        result.device = { type: 'Tablet', brand: 'Apple', model: 'iPad' };
        result.isTablet = true;
    } else if (/iPhone/i.test(ua)) {
        result.device = { type: 'Mobile', brand: 'Apple', model: 'iPhone' };
        result.isMobile = true;
    } else if (/Android/i.test(ua) && /Mobile/i.test(ua)) {
        result.device = { type: 'Mobile', brand: '', model: '' };
        result.isMobile = true;
    } else if (/Android/i.test(ua)) {
        result.device = { type: 'Tablet', brand: '', model: '' };
        result.isTablet = true;
    }

    return result;
};

const UserAgentParser = () => {
    const [input, setInput] = useState(typeof navigator !== 'undefined' ? navigator.userAgent : '');
    const [result, setResult] = useState(null);

    useEffect(() => {
        const parsed = parseUserAgent(input);
        setResult(parsed);
    }, [input]);

    const handleUseCurrentUA = () => {
        setInput(navigator.userAgent);
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>User Agent Parser</h2>
                <p className="calculator-description">Parse and analyze user agent strings</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <label className="input-label" style={{ marginBottom: 0 }}>
                                User Agent String
                                <button type="button" onClick={handleUseCurrentUA} style={{ marginLeft: '10px', fontSize: '12px', padding: '2px 8px' }}>
                                    Use Current Browser
                                </button>
                            </label>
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
                                rows={4}
                                placeholder="Paste user agent string here..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                style={{ fontFamily: 'monospace', fontSize: '0.9em' }}
                            />
                        </div>
                    </div>
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="result-card primary">
                            <div className="result-label">Browser</div>
                            <div className="result-value primary-value">
                                {result.browser.name} {result.browser.version}
                            </div>
                        </div>
                        <div className="result-card">
                            <div className="result-label">Operating System</div>
                            <div className="result-value">
                                {result.os.name} {result.os.version}
                            </div>
                        </div>
                        <div className="result-card">
                            <div className="result-label">Device</div>
                            <div className="result-value">
                                {result.device.type}
                                {result.device.brand && ` - ${result.device.brand}`}
                                {result.device.model && ` ${result.device.model}`}
                            </div>
                        </div>
                        <div className="result-card">
                            <div className="result-label">Rendering Engine</div>
                            <div className="result-value">
                                {result.engine.name} {result.engine.version}
                            </div>
                        </div>
                        <div className="result-card">
                            <div className="result-label">Flags</div>
                            <div className="result-value" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                {result.isMobile && <span style={{ padding: '2px 8px', background: '#dcfce7', color: '#166534', borderRadius: '4px' }}>Mobile</span>}
                                {result.isTablet && <span style={{ padding: '2px 8px', background: '#dbeafe', color: '#1e40af', borderRadius: '4px' }}>Tablet</span>}
                                {result.isBot && <span style={{ padding: '2px 8px', background: '#fee2e2', color: '#991b1b', borderRadius: '4px' }}>Bot</span>}
                                {!result.isMobile && !result.isTablet && !result.isBot && <span style={{ padding: '2px 8px', background: '#f3f4f6', color: '#374151', borderRadius: '4px' }}>Desktop</span>}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default UserAgentParser;
