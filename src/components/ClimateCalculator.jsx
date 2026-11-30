import { useState } from 'react';
import './EducationCalculator.css';

const ClimateCalculator = () => {
    const [mode, setMode] = useState('atmos'); // atmos, comfort, rain, classif

    // Atmos
    const [temp, setTemp] = useState(25); // Celsius
    const [humidity, setHumidity] = useState(60); // %
    const [pressure, setPressure] = useState(1013); // hPa (mb)
    const [elevation, setElevation] = useState(0); // m

    // Comfort
    const [windSpeed, setWindSpeed] = useState(10); // km/h (for Chill)
    // Heat Index uses temp & humidity

    // Rain / Cyclone
    const [rainAmount, setRainAmount] = useState(50); // mm
    const [rainDuration, setRainDuration] = useState(24); // hours
    const [windCyclun, setWindCyclun] = useState(120); // km/h (Cyclone)

    // Classification
    const [annualTemp, setAnnualTemp] = useState(20);
    const [annualPrecip, setAnnualPrecip] = useState(1000); // mm
    const [region, setRegion] = useState('India');


    const [result, setResult] = useState(null);

    const calculate = () => {
        if (mode === 'atmos') {
            // Dew Point (approx)
            // Td = T - ((100 - RH)/5)
            const dp = temp - ((100 - parseFloat(humidity)) / 5);

            // Pressure at Altitude (Barometric Formula)
            // P = P0 * (1 - (L*h)/T0)^(gM/RL)
            // Approx P = P0 * exp(-h/8400) for standard atmosphere
            const h = parseFloat(elevation);
            const p0 = parseFloat(pressure);
            const pAlt = p0 * Math.pow(1 - (0.0065 * h) / (temp + 273.15 + (0.0065 * h)), 5.257);
            // Simplified exp for short heights: P = P0 * exp(-h/scale_height)

            setResult({ mode: 'atmos', dp, pAlt });

        } else if (mode === 'comfort') {
            // Heat Index (Steadman / NWS)
            // HI = c1 + c2T + c3R + c4TR + ... (Fahrenheit)
            const T = (parseFloat(temp) * 9 / 5) + 32;
            const RH = parseFloat(humidity);

            let hi = 0.5 * (T + 61.0 + ((T - 68.0) * 1.2) + (RH * 0.094));
            if (hi >= 80) {
                hi = -42.379 + 2.04901523 * T + 10.14333127 * RH - 0.22475541 * T * RH - 0.00683783 * T * T - 0.05481717 * RH * RH + 0.00122874 * T * T * RH + 0.00085282 * T * RH * RH - 0.00000199 * T * T * RH * RH;
            }
            const hiC = (hi - 32) * 5 / 9;

            // Wind Chill (Jagar / NWS)
            // WC = 35.74 + 0.6215T - 35.75(V^0.16) + 0.4275T(V^0.16) (Fahrenheit, mph)
            const V = parseFloat(windSpeed) * 0.621371; // km/h to mph
            let wc = T;
            if (T <= 50 && V >= 3) {
                wc = 35.74 + 0.6215 * T - 35.75 * Math.pow(V, 0.16) + 0.4275 * T * Math.pow(V, 0.16);
            }
            const wcC = (wc - 32) * 5 / 9;

            setResult({ mode: 'comfort', hiC, wcC });

        } else if (mode === 'rain') {
            // Rainfall Intensity
            const intensity = parseFloat(rainAmount) / parseFloat(rainDuration); // mm/hr

            // Cyclone Category (Saffir-Simpson)
            const ws = parseFloat(windCyclun);
            let cat = 'Tropical Depression/Storm';
            if (ws >= 119) cat = 'Category 1';
            if (ws >= 154) cat = 'Category 2';
            if (ws >= 178) cat = 'Category 3 (Major)';
            if (ws >= 209) cat = 'Category 4 (Major)';
            if (ws >= 252) cat = 'Category 5 (Catastrophic)';

            // IMD Classification (India usually uses knots/kmph differently, but let's stick to standard or note it)
            // IMD: Depression < 50, Deep Dep 50-61, Cyclonic Storm 62-88, Severe 89-117, Very Severe 118-166, Ex. Severe 167-221, Super Cyclonic > 221
            let imdCat = 'Low Pressure';
            if (ws >= 31) imdCat = 'Depression';
            if (ws >= 50) imdCat = 'Deep Depression';
            if (ws >= 62) imdCat = 'Cyclonic Storm';
            if (ws >= 89) imdCat = 'Severe Cyclonic Storm';
            if (ws >= 118) imdCat = 'Very Severe';
            if (ws >= 167) imdCat = 'Extremely Severe';
            if (ws >= 222) imdCat = 'Super Cyclonic Storm';

            setResult({ mode: 'rain', intensity, cat, imdCat });

        } else if (mode === 'classif') {
            // Köppen Logic (Simplified)
            // A: Tropical (Tmin >= 18)
            // B: Dry (Precip < Threshold)
            // C: Temperate (Tmin -3 to 18)
            // D: Continental (Tmin < -3, Tmax > 10)
            // E: Polar (Tmax < 10)
            const t = parseFloat(annualTemp);
            const p = parseFloat(annualPrecip);

            let koppen = '';
            let desc = '';

            if (t >= 18 && p > 1500) { koppen = 'Af'; desc = 'Tropical Rainforest'; }
            else if (t >= 18 && p > 1000) { koppen = 'Am'; desc = 'Tropical Monsoon'; }
            else if (t >= 18) { koppen = 'Aw'; desc = 'Tropical Savanna'; }
            else if (p < 250) { koppen = 'BW'; desc = 'Arid/Desert'; }
            else if (p < 500) { koppen = 'BS'; desc = 'Semi-Arid/Steppe'; }
            else if (t > 10) { koppen = 'C'; desc = 'Temperate (Mesothermal)'; } // Very simplified
            else if (t > 0) { koppen = 'D'; desc = 'Continental (Microthermal)'; }
            else { koppen = 'E'; desc = 'Polar'; }

            setResult({ mode: 'classif', koppen, desc });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2> Climatology</h2>
                <div className="mode-toggle">
                    <button className={mode === 'atmos' ? 'active' : ''} onClick={() => { setMode('atmos'); setResult(null); }}>Atmosphere</button>
                    <button className={mode === 'comfort' ? 'active' : ''} onClick={() => { setMode('comfort'); setResult(null); }}>Comfort</button>
                    <button className={mode === 'rain' ? 'active' : ''} onClick={() => { setMode('rain'); setResult(null); }}>Rain & Storm</button>
                    <button className={mode === 'classif' ? 'active' : ''} onClick={() => { setMode('classif'); setResult(null); }}>Classification</button>
                </div>
            </div>

            <div className="calculator-body">
                {mode === 'atmos' && (
                    <div className="edu-row">
                        <div className="input-group"><label>Temp (°C)</label><input type="number" value={temp} onChange={(e) => setTemp(e.target.value)} /></div>
                        <div className="input-group"><label>Humidity (%)</label><input type="number" value={humidity} onChange={(e) => setHumidity(e.target.value)} /></div>
                        <div className="input-group"><label>Elevation (m)</label><input type="number" value={elevation} onChange={(e) => setElevation(e.target.value)} /></div>
                    </div>
                )}

                {mode === 'comfort' && (
                    <div className="edu-row">
                        <div className="input-group"><label>Temp (°C)</label><input type="number" value={temp} onChange={(e) => setTemp(e.target.value)} /></div>
                        <div className="input-group"><label>Humidity (%)</label><input type="number" value={humidity} onChange={(e) => setHumidity(e.target.value)} /></div>
                        <div className="input-group"><label>Wind (km/h)</label><input type="number" value={windSpeed} onChange={(e) => setWindSpeed(e.target.value)} /></div>
                    </div>
                )}

                {mode === 'rain' && (
                    <>
                        <div className="edu-row">
                            <div className="input-group"><label>Rainfall (mm)</label><input type="number" value={rainAmount} onChange={(e) => setRainAmount(e.target.value)} /></div>
                            <div className="input-group"><label>Duration (hr)</label><input type="number" value={rainDuration} onChange={(e) => setRainDuration(e.target.value)} /></div>
                        </div>
                        <hr style={{ margin: '10px 0', border: 'none', borderTop: '1px solid #ddd' }} />
                        <div className="input-group full-width"><label>Max Wind Speed (km/h)</label><input type="number" value={windCyclun} onChange={(e) => setWindCyclun(e.target.value)} /></div>
                    </>
                )}

                {mode === 'classif' && (
                    <>
                        <div className="edu-row">
                            <div className="input-group"><label>Avg Ann. Temp (°C)</label><input type="number" value={annualTemp} onChange={(e) => setAnnualTemp(e.target.value)} /></div>
                            <div className="input-group"><label>Ann. Precip (mm)</label><input type="number" value={annualPrecip} onChange={(e) => setAnnualPrecip(e.target.value)} /></div>
                        </div>
                        <div className="input-group full-width">
                            <label>Region (El Niño Impact)</label>
                            <select value={region} onChange={(e) => setRegion(e.target.value)}>
                                <option value="India">India / South Asia</option>
                                <option value="Australia">Australia</option>
                                <option value="SE Asia">Southeast Asia</option>
                                <option value="Peru/Ecuador">Peru / Ecuador</option>
                                <option value="US South">Southern USA</option>
                                <option value="US North">Northern USA</option>
                            </select>
                        </div>
                    </>
                )}

                <button onClick={calculate} className="edu-action">Calculate</button>

                {result && (
                    <div className="calculator-results">
                        {mode === 'atmos' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Dew Point</div>
                                    <div className="result-value primary-value">{result.dp.toFixed(1)} °C</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Pressure at Alt.</div>
                                    <div className="result-value">{result.pAlt.toFixed(0)} hPa</div>
                                </div>
                            </div>
                        )}
                        {mode === 'comfort' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Heat Index (Feels Like)</div>
                                    <div className="result-value primary-value">{result.hiC.toFixed(1)} °C</div>
                                    <div className="result-meta">{result.hiC > 40 ? 'Danger' : result.hiC > 30 ? 'Caution' : 'Comfortable'}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Wind Chill</div>
                                    <div className="result-value">{result.wcC.toFixed(1)} °C</div>
                                </div>
                            </div>
                        )}
                        {mode === 'rain' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Rain Intensity</div>
                                    <div className="result-value primary-value">{result.intensity.toFixed(1)} mm/hr</div>
                                    <div className="result-meta">{result.intensity > 50 ? 'Violent' : result.intensity > 10 ? 'Heavy' : 'Moderate'}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Cyclone Class</div>
                                    <div className="result-value" style={{ fontSize: '0.9em' }}>{result.imdCat}</div>
                                    <div className="result-meta">{result.cat}</div>
                                </div>
                            </div>
                        )}
                        {mode === 'classif' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Köppen Type</div>
                                    <div className="result-value primary-value">{result.koppen}</div>
                                    <div className="result-meta">{result.desc}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">El Niño Phase Impact</div>
                                    <div className="result-value" style={{ fontSize: '0.9em' }}>
                                        {region === 'India' ? 'Weak Monsoon / Drought' :
                                            region === 'Australia' ? 'Severe Drought / Fire' :
                                                region === 'SE Asia' ? 'Drier / Haze' :
                                                    region === 'Peru/Ecuador' ? 'Flooding' :
                                                        region === 'US South' ? 'Wetter / Cooler' :
                                                            region === 'US North' ? 'Warmer / Drier' : 'Variable'}
                                    </div>
                                    <div className="result-meta">Typical Consequence</div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ClimateCalculator;
