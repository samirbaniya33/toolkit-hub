import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import './EducationCalculator.css';

const QrCodeGenerator = () => {
    const [mode, setMode] = useState('custom'); // 'custom' or 'emergency'
    const [text, setText] = useState('');
    const [size, setSize] = useState(256);
    const [errorLevel, setErrorLevel] = useState('M');
    const [darkColor, setDarkColor] = useState('#000000');
    const [lightColor, setLightColor] = useState('#ffffff');
    const [error, setError] = useState('');
    const canvasRef = useRef(null);

    // Emergency card fields
    const [emergencyData, setEmergencyData] = useState({
        name: '',
        phone: '',
        bloodGroup: '',
        allergies: '',
        medicalConditions: '',
        emergencyContact: '',
        emergencyContactPhone: '',
        address: '',
        policeNumber: '100',
        ambulanceNumber: '108',
        fireNumber: '101',
    });

    const updateEmergency = (field, value) => {
        setEmergencyData(prev => ({ ...prev, [field]: value }));
    };

    // Build emergency text whenever fields change
    useEffect(() => {
        if (mode !== 'emergency') return;
        const d = emergencyData;
        const lines = ['EMERGENCY INFO'];
        if (d.name) lines.push(`Name: ${d.name}`);
        if (d.phone) lines.push(`Phone: ${d.phone}`);
        if (d.bloodGroup) lines.push(`Blood Group: ${d.bloodGroup}`);
        if (d.allergies) lines.push(`Allergies: ${d.allergies}`);
        if (d.medicalConditions) lines.push(`Medical: ${d.medicalConditions}`);
        if (d.emergencyContact) lines.push(`Emergency Contact: ${d.emergencyContact}`);
        if (d.emergencyContactPhone) lines.push(`Emergency Phone: ${d.emergencyContactPhone}`);
        if (d.address) lines.push(`Address: ${d.address}`);
        lines.push('---');
        lines.push(`Police: ${d.policeNumber}`);
        lines.push(`Ambulance: ${d.ambulanceNumber}`);
        lines.push(`Fire: ${d.fireNumber}`);
        setText(lines.join('\n'));
    }, [mode, emergencyData]);

    useEffect(() => {
        setError('');
        if (!text) {
            // Clear canvas if no text
            const canvas = canvasRef.current;
            if (canvas) {
                const ctx = canvas.getContext('2d');
                ctx.clearRect(0, 0, canvas.width, canvas.height);
            }
            return;
        }

        const generateQR = async () => {
            try {
                await QRCode.toCanvas(canvasRef.current, text, {
                    width: size,
                    margin: 2,
                    errorCorrectionLevel: errorLevel,
                    color: {
                        dark: darkColor,
                        light: lightColor,
                    },
                });
            } catch (err) {
                setError('Failed to generate QR code. Text may be too long.');
            }
        };

        generateQR();
    }, [text, size, errorLevel, darkColor, lightColor]);

    const handleDownload = () => {
        const canvas = canvasRef.current;
        if (!canvas || !text) return;

        const link = document.createElement('a');
        link.download = 'qrcode.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>QR Code Generator</h2>
                <p className="calculator-description">Generate QR codes locally in your browser</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    {/* Mode Toggle */}
                    <div style={{
                        display: 'inline-flex',
                        border: '1px solid #e5e7eb',
                        borderRadius: '10px',
                        overflow: 'hidden',
                        alignSelf: 'flex-start',
                        gridColumn: '1 / -1'
                    }}>
                        <button
                            onClick={() => { setMode('custom'); setText(''); }}
                            style={{
                                padding: '10px 20px',
                                border: 'none',
                                background: mode === 'custom' ? '#4b5563' : 'transparent',
                                color: mode === 'custom' ? '#fff' : '#6b7280',
                                cursor: 'pointer',
                                fontSize: '14px',
                                fontWeight: 600
                            }}
                        >
                            Custom Text
                        </button>
                        <button
                            onClick={() => setMode('emergency')}
                            style={{
                                padding: '10px 20px',
                                border: 'none',
                                background: mode === 'emergency' ? '#4b5563' : 'transparent',
                                color: mode === 'emergency' ? '#fff' : '#6b7280',
                                cursor: 'pointer',
                                fontSize: '14px',
                                fontWeight: 600
                            }}
                        >
                            Emergency Card
                        </button>
                    </div>

                    {mode === 'custom' ? (
                        <div className="input-group">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                <label className="input-label" style={{ marginBottom: 0 }}>Text or URL</label>
                                <button
                                    type="button"
                                    onClick={async () => {
                                        try {
                                            const t = await navigator.clipboard.readText();
                                            setText(t);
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
                                    placeholder="Enter text or URL to encode..."
                                    value={text}
                                    onChange={(e) => setText(e.target.value)}
                                />
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* Personal Info */}
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Full Name</label>
                                    <input className="calculator-input" placeholder="John Doe" value={emergencyData.name} onChange={(e) => updateEmergency('name', e.target.value)} />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Phone Number</label>
                                    <input className="calculator-input" placeholder="+91 98765 43210" value={emergencyData.phone} onChange={(e) => updateEmergency('phone', e.target.value)} />
                                </div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Blood Group</label>
                                    <select className="calculator-input" value={emergencyData.bloodGroup} onChange={(e) => updateEmergency('bloodGroup', e.target.value)}>
                                        <option value="">Select</option>
                                        <option value="A+">A+</option>
                                        <option value="A-">A-</option>
                                        <option value="B+">B+</option>
                                        <option value="B-">B-</option>
                                        <option value="AB+">AB+</option>
                                        <option value="AB-">AB-</option>
                                        <option value="O+">O+</option>
                                        <option value="O-">O-</option>
                                    </select>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Allergies</label>
                                    <input className="calculator-input" placeholder="e.g. Penicillin, Peanuts" value={emergencyData.allergies} onChange={(e) => updateEmergency('allergies', e.target.value)} />
                                </div>
                            </div>
                            <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                                <label className="input-label">Medical Conditions</label>
                                <input className="calculator-input" placeholder="e.g. Diabetes, Asthma" value={emergencyData.medicalConditions} onChange={(e) => updateEmergency('medicalConditions', e.target.value)} />
                            </div>
                            <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                                <label className="input-label">Address</label>
                                <input className="calculator-input" placeholder="Home address" value={emergencyData.address} onChange={(e) => updateEmergency('address', e.target.value)} />
                            </div>

                            {/* Emergency Contact */}
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Emergency Contact Name</label>
                                    <input className="calculator-input" placeholder="Contact person" value={emergencyData.emergencyContact} onChange={(e) => updateEmergency('emergencyContact', e.target.value)} />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Emergency Contact Phone</label>
                                    <input className="calculator-input" placeholder="+91 98765 43210" value={emergencyData.emergencyContactPhone} onChange={(e) => updateEmergency('emergencyContactPhone', e.target.value)} />
                                </div>
                            </div>

                            {/* Helpline Numbers */}
                            <div style={{ marginTop: '8px', padding: '12px 16px', background: '#f9fafb', borderRadius: '10px', border: '1px solid #e5e7eb', gridColumn: '1 / -1' }}>
                                <div style={{ fontSize: '12px', fontWeight: 600, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px' }}>
                                    Helpline Numbers (India)
                                </div>
                                <div className="edu-row">
                                    <div className="input-group">
                                        <label className="input-label">Police</label>
                                        <input className="calculator-input" value={emergencyData.policeNumber} onChange={(e) => updateEmergency('policeNumber', e.target.value)} />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">Ambulance</label>
                                        <input className="calculator-input" value={emergencyData.ambulanceNumber} onChange={(e) => updateEmergency('ambulanceNumber', e.target.value)} />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">Fire</label>
                                        <input className="calculator-input" value={emergencyData.fireNumber} onChange={(e) => updateEmergency('fireNumber', e.target.value)} />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                    <div className="edu-row">
                        <div className="input-group">
                            <label className="input-label">Size: {size}px</label>
                            <div className="input-wrapper">
                                <input
                                    className="calculator-input"
                                    type="range"
                                    min="128"
                                    max="512"
                                    step="32"
                                    value={size}
                                    onChange={(e) => setSize(parseInt(e.target.value))}
                                    style={{ width: '100%' }}
                                />
                            </div>
                        </div>
                        <div className="input-group">
                            <label className="input-label">Error Correction</label>
                            <div className="input-wrapper">
                                <select
                                    className="calculator-input"
                                    value={errorLevel}
                                    onChange={(e) => setErrorLevel(e.target.value)}
                                >
                                    <option value="L">Low (7%)</option>
                                    <option value="M">Medium (15%)</option>
                                    <option value="Q">Quartile (25%)</option>
                                    <option value="H">High (30%)</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <div className="edu-row">
                        <div className="input-group">
                            <label className="input-label">Dark Color</label>
                            <div className="input-wrapper" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <input
                                    type="color"
                                    value={darkColor}
                                    onChange={(e) => setDarkColor(e.target.value)}
                                    style={{ width: '50px', height: '35px', cursor: 'pointer' }}
                                />
                                <span>{darkColor}</span>
                            </div>
                        </div>
                        <div className="input-group">
                            <label className="input-label">Light Color</label>
                            <div className="input-wrapper" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <input
                                    type="color"
                                    value={lightColor}
                                    onChange={(e) => setLightColor(e.target.value)}
                                    style={{ width: '50px', height: '35px', cursor: 'pointer' }}
                                />
                                <span>{lightColor}</span>
                            </div>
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
                <div className="calculator-results">
                    <div
                        className="result-card primary"
                        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px' }}
                    >
                        <canvas
                            ref={canvasRef}
                            style={{
                                maxWidth: '100%',
                                border: text ? '1px solid #ddd' : 'none',
                                borderRadius: '8px',
                            }}
                        />
                        {text && (
                            <button
                                type="button"
                                onClick={handleDownload}
                                style={{
                                    marginTop: '15px',
                                    padding: '10px 20px',
                                    fontSize: '14px',
                                    cursor: 'pointer',
                                    borderRadius: '6px',
                                    border: 'none',
                                    background: '#22c55e',
                                    color: 'white',
                                    fontWeight: 'bold',
                                }}
                            >
                                Download PNG
                            </button>
                        )}
                    </div>
                    {text && (
                        <div className="result-card">
                            <div className="result-label">Encoded Text Length</div>
                            <div className="result-value">{text.length} characters</div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default QrCodeGenerator;
