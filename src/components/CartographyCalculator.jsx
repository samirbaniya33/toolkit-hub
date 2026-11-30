import { useState } from 'react';
import './EducationCalculator.css';

const CartographyCalculator = () => {
    const [mode, setMode] = useState('scale'); // scale, coords, bearing, map

    // Scale
    const [rf, setRf] = useState(50000); // 1:50000
    const [statementUnit, setStatementUnit] = useState('km'); // km, m, mi
    const [mapDist, setMapDist] = useState(1); // cm

    // Coords
    const [dd, setDd] = useState(28.6139);
    const [dms, setDms] = useState({ d: 28, m: 36, s: 50 });
    const [coordType, setCoordType] = useState('dd_to_dms'); // dd_to_dms, dms_to_dd

    // Bearing
    const [lat1, setLat1] = useState(0);
    const [lon1, setLon1] = useState(0);
    const [lat2, setLat2] = useState(1);
    const [lon2, setLon2] = useState(1);

    const [result, setResult] = useState(null);

    const toRad = deg => deg * Math.PI / 180;
    const toDeg = rad => rad * 180 / Math.PI;

    const calculate = () => {
        if (mode === 'scale') {
            // RF 1:N means 1 cm map = N cm ground
            // N cm = N/100 m = N/100000 km
            const n = parseFloat(rf);
            const cm = parseFloat(mapDist);

            const groundCm = cm * n;
            const groundM = groundCm / 100;
            const groundKm = groundCm / 100000;
            const groundMiles = groundCm / 160934.4;

            let statement = '';
            if (n >= 100000) statement = `1 cm = ${(n / 100000).toFixed(2)} km`;
            else if (n >= 100) statement = `1 cm = ${(n / 100).toFixed(1)} m`;
            else statement = `1 cm = ${n} cm`;

            setResult({ mode: 'scale', groundM, groundKm, groundMiles, statement });

        } else if (mode === 'coords') {
            if (coordType === 'dd_to_dms') {
                const val = Math.abs(parseFloat(dd));
                const d = Math.floor(val);
                const mFloat = (val - d) * 60;
                const m = Math.floor(mFloat);
                const s = (mFloat - m) * 60;
                setResult({ mode: 'coords', d, m, s, dir: parseFloat(dd) >= 0 ? '+' : '-' });
            } else {
                const val = Math.abs(dms.d) + (dms.m / 60) + (dms.s / 3600);
                const final = dms.d < 0 ? -val : val; // Simplistic sign handling
                setResult({ mode: 'coords', dd: final });
            }

        } else if (mode === 'bearing') {
            // Forward Azimuth
            // θ = atan2( sin Δλ ⋅ cos φ2 , cos φ1 ⋅ sin φ2 − sin φ1 ⋅ cos φ2 ⋅ cos Δλ )
            const φ1 = toRad(lat1);
            const φ2 = toRad(lat2);
            const Δλ = toRad(lon2 - lon1);

            const y = Math.sin(Δλ) * Math.cos(φ2);
            const x = Math.cos(φ1) * Math.sin(φ2) -
                Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);

            let brng = toDeg(Math.atan2(y, x));
            brng = (brng + 360) % 360; // Normalize to 0-360

            setResult({ mode: 'bearing', bearing: brng });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2> Cartography Tools</h2>
                <div className="mode-toggle">
                    <button className={mode === 'scale' ? 'active' : ''} onClick={() => { setMode('scale'); setResult(null); }}>Scale & Dist</button>
                    <button className={mode === 'coords' ? 'active' : ''} onClick={() => { setMode('coords'); setResult(null); }}>Coords Converter</button>
                    <button className={mode === 'bearing' ? 'active' : ''} onClick={() => { setMode('bearing'); setResult(null); }}>Bearing</button>
                </div>
            </div>

            <div className="calculator-body">
                {mode === 'scale' && (
                    <>
                        <div className="edu-row">
                            <div className="input-group"><label>RF Scale (1:N)</label><input type="number" value={rf} onChange={(e) => setRf(e.target.value)} /></div>
                            <div className="input-group"><label>Map Dist (cm)</label><input type="number" value={mapDist} onChange={(e) => setMapDist(e.target.value)} /></div>
                        </div>
                        <p style={{ fontSize: '0.85em', color: '#666' }}>Enter Representative Fraction (e.g. 50000 for 1:50,000)</p>
                    </>
                )}

                {mode === 'coords' && (
                    <>
                        <div className="edu-row">
                            <button className={coordType === 'dd_to_dms' ? 'active' : ''} style={{ flex: 1, padding: '5px' }} onClick={() => setCoordType('dd_to_dms')}>DD → DMS</button>
                            <button className={coordType === 'dms_to_dd' ? 'active' : ''} style={{ flex: 1, padding: '5px' }} onClick={() => setCoordType('dms_to_dd')}>DMS → DD</button>
                        </div>
                        {coordType === 'dd_to_dms' ? (
                            <div className="input-group full-width"><label>Decimal Degrees</label><input type="number" value={dd} onChange={(e) => setDd(e.target.value)} /></div>
                        ) : (
                            <div className="edu-row">
                                <div className="input-group"><label>Deg (°)</label><input type="number" value={dms.d} onChange={(e) => setDms({ ...dms, d: parseInt(e.target.value) })} /></div>
                                <div className="input-group"><label>Min (')</label><input type="number" value={dms.m} onChange={(e) => setDms({ ...dms, m: parseInt(e.target.value) })} /></div>
                                <div className="input-group"><label>Sec (")</label><input type="number" value={dms.s} onChange={(e) => setDms({ ...dms, s: parseFloat(e.target.value) })} /></div>
                            </div>
                        )}
                    </>
                )}

                {mode === 'bearing' && (
                    <>
                        <div className="edu-row">
                            <div className="input-group"><label>Lat 1 (°)</label><input type="number" value={lat1} onChange={(e) => setLat1(e.target.value)} /></div>
                            <div className="input-group"><label>Lon 1 (°)</label><input type="number" value={lon1} onChange={(e) => setLon1(e.target.value)} /></div>
                        </div>
                        <div className="edu-row">
                            <div className="input-group"><label>Lat 2 (°)</label><input type="number" value={lat2} onChange={(e) => setLat2(e.target.value)} /></div>
                            <div className="input-group"><label>Lon 2 (°)</label><input type="number" value={lon2} onChange={(e) => setLon2(e.target.value)} /></div>
                        </div>
                    </>
                )}

                <button onClick={calculate} className="edu-action">Calculate</button>

                {result && (
                    <div className="calculator-results">
                        {mode === 'scale' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Ground Dist</div>
                                    <div className="result-value primary-value">{result.groundKm.toFixed(3)} km</div>
                                    <div className="result-meta">{result.groundM.toFixed(0)} m</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Statement Scale</div>
                                    <div className="result-value" style={{ fontSize: '1em' }}>{result.statement}</div>
                                </div>
                            </div>
                        )}
                        {mode === 'coords' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Converted</div>
                                    <div className="result-value primary-value">
                                        {coordType === 'dd_to_dms'
                                            ? `${result.d}° ${result.m}' ${result.s.toFixed(2)}"`
                                            : `${result.dd.toFixed(6)}°`}
                                    </div>
                                </div>
                            </div>
                        )}
                        {mode === 'bearing' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Bearing (Azimuth)</div>
                                    <div className="result-value primary-value">{result.bearing.toFixed(1)}°</div>
                                    <div className="result-meta">from North</div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default CartographyCalculator;
