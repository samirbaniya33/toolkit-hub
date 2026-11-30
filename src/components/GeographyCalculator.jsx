import { useState } from 'react';
import './EducationCalculator.css';

const GeographyCalculator = () => {
    const [mode, setMode] = useState('distance'); // distance, time, earth, hydro

    // Distance (Haversine)
    const [lat1, setLat1] = useState(28.61); // New Delhi
    const [lon1, setLon1] = useState(77.20);
    const [lat2, setLat2] = useState(51.50); // London
    const [lon2, setLon2] = useState(-0.12);

    // Time
    const [refTime, setRefTime] = useState('12:00'); // GMT
    const [targetLon, setTargetLon] = useState(82.5); // IST

    // Earth & Sun
    const [latitude, setLatitude] = useState(45);
    const [dayOfYear, setDayOfYear] = useState(172); // June 21 (approx)

    // Hydrology
    const [elev1, setElev1] = useState(1000); // m
    const [elev2, setElev2] = useState(200); // m
    const [riverLen, setRiverLen] = useState(50); // km
    const [basinArea, setBasinArea] = useState(100); // km2
    const [totalStreamLen, setTotalStreamLen] = useState(250); // km

    const [result, setResult] = useState(null);

    const toRad = val => val * Math.PI / 180;
    const toDeg = val => val * 180 / Math.PI;

    const calculate = () => {
        if (mode === 'distance') {
            const R = 6371; // km
            const dLat = toRad(lat2 - lat1);
            const dLon = toRad(lon2 - lon1);
            const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
                Math.sin(dLon / 2) * Math.sin(dLon / 2);
            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            const d = R * c;
            setResult({ mode: 'distance', dist: d });

        } else if (mode === 'time') {
            // Local Time = GMT + (Lon * 4 min)
            // Assumes refTime is GMT/UTC for simplicity, or we treat refTime as 0 deg lon time
            const offsetMinutes = targetLon * 4;
            const [h, m] = refTime.split(':').map(Number);
            const date = new Date();
            date.setUTCHours(h, m, 0, 0);
            // Add offset
            date.setMinutes(date.getMinutes() + offsetMinutes);

            // Format
            const hh = date.getUTCHours().toString().padStart(2, '0');
            const mm = date.getUTCMinutes().toString().padStart(2, '0');

            setResult({ mode: 'time', localTime: `${hh}:${mm}`, offset: offsetMinutes / 60 });

        } else if (mode === 'earth') {
            // Rotation Speed V = 1670 * cos(lat) km/h
            const latRad = toRad(latitude);
            const speed = 1670 * Math.cos(latRad);

            // Solar Declination (approx)
            // delta = 23.45 * sin(360/365 * (n - 81))
            const delta = 23.45 * Math.sin(toRad((360 / 365) * (dayOfYear - 81)));

            // Solar Altitude at Noon = 90 - |lat - delta|
            const altitude = 90 - Math.abs(latitude - delta);

            // Day Length (Hours)
            // cos(H) = -tan(lat)*tan(delta)
            // H is half-day angle
            let dayLen = 12;
            let sunrise = 6, sunset = 18;

            try {
                const limit = -Math.tan(latRad) * Math.tan(toRad(delta));
                if (limit >= 1) dayLen = 0; // Polar Night
                else if (limit <= -1) dayLen = 24; // Midnight Sun
                else {
                    const H = toDeg(Math.acos(limit)); // degrees
                    dayLen = (2 * H) / 15; // 15 deg per hour
                }
            } catch (e) { dayLen = 12; }

            setResult({ mode: 'earth', speed, delta, altitude, dayLen });

        } else if (mode === 'hydro') {
            // Gradient = (E1 - E2) / L
            // Drainage Density = L_total / Area
            const fall = elev1 - elev2; // m
            const run = riverLen * 1000; // m
            let gradient = 0;
            if (run > 0) gradient = fall / run; // m/m or slope

            let dd = 0;
            if (basinArea > 0) dd = totalStreamLen / basinArea; // km/km2

            setResult({ mode: 'hydro', gradient, dd, fall });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2> Physical Geography</h2>
                <div className="mode-toggle">
                    <button className={mode === 'distance' ? 'active' : ''} onClick={() => { setMode('distance'); setResult(null); }}>Distance</button>
                    <button className={mode === 'time' ? 'active' : ''} onClick={() => { setMode('time'); setResult(null); }}>Time & Lon</button>
                    <button className={mode === 'earth' ? 'active' : ''} onClick={() => { setMode('earth'); setResult(null); }}>Earth & Sun</button>
                    <button className={mode === 'hydro' ? 'active' : ''} onClick={() => { setMode('hydro'); setResult(null); }}>Hydrology</button>
                </div>
            </div>

            <div className="calculator-body">
                {mode === 'distance' && (
                    <>
                        <div className="edu-row">
                            <div className="input-group"><label>Lat 1 (°)</label><input type="number" value={lat1} onChange={(e) => setLat1(e.target.value)} /></div>
                            <div className="input-group"><label>Lon 1 (°)</label><input type="number" value={lon1} onChange={(e) => setLon1(e.target.value)} /></div>
                        </div>
                        <div className="edu-row">
                            <div className="input-group"><label>Lat 2 (°)</label><input type="number" value={lat2} onChange={(e) => setLat2(e.target.value)} /></div>
                            <div className="input-group"><label>Lon 2 (°)</label><input type="number" value={lon2} onChange={(e) => setLon2(e.target.value)} /></div>
                        </div>
                        <p style={{ fontSize: '0.85em', color: '#666' }}>Great Circle Distance using Haversine Formula</p>
                    </>
                )}

                {mode === 'time' && (
                    <div className="edu-row">
                        <div className="input-group"><label>UTC/GMT Time</label><input type="time" value={refTime} onChange={(e) => setRefTime(e.target.value)} /></div>
                        <div className="input-group"><label>Target Lon (°)</label><input type="number" value={targetLon} onChange={(e) => setTargetLon(e.target.value)} /></div>
                    </div>
                )}

                {mode === 'earth' && (
                    <>
                        <div className="edu-row">
                            <div className="input-group"><label>Latitude (°)</label><input type="number" value={latitude} onChange={(e) => setLatitude(e.target.value)} /></div>
                            <div className="input-group"><label>Day of Year (1-365)</label><input type="number" value={dayOfYear} onChange={(e) => setDayOfYear(e.target.value)} max="365" /></div>
                        </div>
                        <p style={{ fontSize: '0.85em', color: '#666' }}>Solstices: June 21 (#172), Dec 21 (#355)</p>
                    </>
                )}

                {mode === 'hydro' && (
                    <>
                        <div className="edu-row">
                            <div className="input-group"><label>High Elev (m)</label><input type="number" value={elev1} onChange={(e) => setElev1(e.target.value)} /></div>
                            <div className="input-group"><label>Low Elev (m)</label><input type="number" value={elev2} onChange={(e) => setElev2(e.target.value)} /></div>
                        </div>
                        <div className="input-group full-width"><label>River Length (km)</label><input type="number" value={riverLen} onChange={(e) => setRiverLen(e.target.value)} /></div>

                        <hr style={{ margin: '15px 0', border: 'none', borderTop: '1px solid #ddd' }} />
                        <p style={{ fontSize: '0.9em', fontWeight: 'bold' }}>Drainage Density</p>
                        <div className="edu-row">
                            <div className="input-group"><label>Total Stream Len (km)</label><input type="number" value={totalStreamLen} onChange={(e) => setTotalStreamLen(e.target.value)} /></div>
                            <div className="input-group"><label>Basin Area (km²)</label><input type="number" value={basinArea} onChange={(e) => setBasinArea(e.target.value)} /></div>
                        </div>
                    </>
                )}

                <button onClick={calculate} className="edu-action">Calculate</button>

                {result && (
                    <div className="calculator-results">
                        {mode === 'distance' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Distance</div>
                                    <div className="result-value primary-value">{Math.round(result.dist).toLocaleString()} km</div>
                                    <div className="result-meta">~{Math.round(result.dist * 0.62137).toLocaleString()} miles</div>
                                </div>
                            </div>
                        )}
                        {mode === 'time' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Local Mean Time</div>
                                    <div className="result-value primary-value">{result.localTime}</div>
                                    <div className="result-meta">Offset: {result.offset > 0 ? '+' : ''}{result.offset.toFixed(1)} hrs</div>
                                </div>
                            </div>
                        )}
                        {mode === 'earth' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Rot. Speed (at Lat)</div>
                                    <div className="result-value primary-value">{Math.round(result.speed)} km/h</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Solar Noon Altitude</div>
                                    <div className="result-value">{result.altitude.toFixed(1)}°</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Day Length</div>
                                    <div className="result-value">{Math.floor(result.dayLen)}h {Math.round((result.dayLen % 1) * 60)}m</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Solar Declination</div>
                                    <div className="result-value">{result.delta.toFixed(1)}°</div>
                                </div>
                            </div>
                        )}
                        {mode === 'hydro' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">River Gradient</div>
                                    <div className="result-value primary-value">{(result.gradient * 1000).toFixed(2)} m/km</div>
                                    <div className="result-meta">Slope: {result.gradient.toFixed(4)}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Drainage Density</div>
                                    <div className="result-value">{result.dd.toFixed(2)} km/km²</div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default GeographyCalculator;
