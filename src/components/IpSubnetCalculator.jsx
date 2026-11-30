import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const ipToLong = (ip) => {
    const parts = ip.split('.').map(Number);
    return ((parts[0] << 24) + (parts[1] << 16) + (parts[2] << 8) + parts[3]) >>> 0;
};

const longToIp = (long) => {
    return [(long >>> 24) & 255, (long >>> 16) & 255, (long >>> 8) & 255, long & 255].join('.');
};

const IpSubnetCalculator = () => {
    const [ip, setIp] = useState('192.168.1.100');
    const [cidr, setCidr] = useState(24);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        setError('');
        setResult(null);

        const parts = ip.split('.');
        if (parts.length !== 4 || parts.some(p => isNaN(p) || p < 0 || p > 255 || p === '')) {
            setError('Invalid IP address');
            return;
        }
        if (cidr < 0 || cidr > 32) {
            setError('CIDR must be 0-32');
            return;
        }

        const ipLong = ipToLong(ip);
        const mask = cidr === 0 ? 0 : (0xFFFFFFFF << (32 - cidr)) >>> 0;
        const networkLong = (ipLong & mask) >>> 0;
        const broadcastLong = (networkLong | (~mask >>> 0)) >>> 0;
        const firstHost = cidr >= 31 ? networkLong : networkLong + 1;
        const lastHost = cidr >= 31 ? broadcastLong : broadcastLong - 1;
        const totalHosts = cidr >= 31 ? (cidr === 32 ? 1 : 2) : Math.pow(2, 32 - cidr) - 2;

        setResult({
            network: longToIp(networkLong),
            broadcast: longToIp(broadcastLong),
            subnetMask: longToIp(mask),
            wildcardMask: longToIp(~mask >>> 0),
            firstHost: longToIp(firstHost),
            lastHost: longToIp(lastHost),
            totalHosts,
            cidrNotation: `${longToIp(networkLong)}/${cidr}`,
            ipClass: parts[0] < 128 ? 'A' : parts[0] < 192 ? 'B' : parts[0] < 224 ? 'C' : parts[0] < 240 ? 'D' : 'E',
            isPrivate: (parts[0] === 10) || (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) || (parts[0] === 192 && parts[1] === 168),
            binaryMask: mask.toString(2).padStart(32, '0').match(/.{8}/g).join('.'),
        });
    }, [ip, cidr]);

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>IP Subnet / CIDR Calculator</h2>
                <p className="calculator-description">Calculate subnet details from IP and CIDR</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row">
                        <div className="input-group">
                            <label className="input-label">IP Address</label>
                            <input className="calculator-input" value={ip} onChange={(e) => setIp(e.target.value)} placeholder="192.168.1.100" style={{ fontFamily: 'monospace' }} />
                        </div>
                        <div className="input-group">
                            <label className="input-label">CIDR (/{cidr})</label>
                            <input className="calculator-input" type="range" min="0" max="32" value={cidr} onChange={(e) => setCidr(parseInt(e.target.value))} />
                        </div>
                    </div>
                </div>
                {error && <div className="calculator-results"><div className="result-card"><div className="result-label">Error</div><div className="result-value">{error}</div></div></div>}
                {result && (
                    <div className="calculator-results">
                        <div className="result-card primary" style={{ position: 'relative' }}>
                            <button onClick={() => navigator.clipboard.writeText(result.cidrNotation)} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                            <div className="result-label">Network Address</div><div className="result-value" style={{ fontFamily: 'monospace' }}>{result.cidrNotation}</div>
                        </div>
                        <div className="result-card" style={{ position: 'relative' }}>
                            <button onClick={() => navigator.clipboard.writeText(result.subnetMask)} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                            <div className="result-label">Subnet Mask</div><div className="result-value" style={{ fontFamily: 'monospace' }}>{result.subnetMask}</div>
                        </div>
                        <div className="result-card" style={{ position: 'relative' }}>
                            <button onClick={() => navigator.clipboard.writeText(result.wildcardMask)} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                            <div className="result-label">Wildcard Mask</div><div className="result-value" style={{ fontFamily: 'monospace' }}>{result.wildcardMask}</div>
                        </div>
                        <div className="result-card" style={{ position: 'relative' }}>
                            <button onClick={() => navigator.clipboard.writeText(result.broadcast)} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                            <div className="result-label">Broadcast Address</div><div className="result-value" style={{ fontFamily: 'monospace' }}>{result.broadcast}</div>
                        </div>
                        <div className="result-card" style={{ position: 'relative' }}>
                            <button onClick={() => navigator.clipboard.writeText(result.firstHost)} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                            <div className="result-label">First Usable Host</div><div className="result-value" style={{ fontFamily: 'monospace' }}>{result.firstHost}</div>
                        </div>
                        <div className="result-card" style={{ position: 'relative' }}>
                            <button onClick={() => navigator.clipboard.writeText(result.lastHost)} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                            <div className="result-label">Last Usable Host</div><div className="result-value" style={{ fontFamily: 'monospace' }}>{result.lastHost}</div>
                        </div>
                        <div className="result-card"><div className="result-label">Total Usable Hosts</div><div className="result-value">{result.totalHosts.toLocaleString()}</div></div>
                        <div className="result-card"><div className="result-label">IP Class</div><div className="result-value">Class {result.ipClass} {result.isPrivate && '(Private)'}</div></div>
                        <div className="result-card" style={{ position: 'relative' }}>
                            <button onClick={() => navigator.clipboard.writeText(result.binaryMask)} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                            <div className="result-label">Binary Mask</div><div className="result-value" style={{ fontFamily: 'monospace', fontSize: '0.85em' }}>{result.binaryMask}</div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default IpSubnetCalculator;
