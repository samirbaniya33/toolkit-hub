import { useState } from 'react';
import './EducationCalculator.css';

const HealthCalculator = () => {
    const [mode, setMode] = useState('metrics'); // metrics, cardio, nutrition, respiration, renal, circulation, sugar, tracker

    // Body Metrics
    const [age, setAge] = useState(25);
    const [gender, setGender] = useState('male');
    const [weight, setWeight] = useState(70);
    const [height, setHeight] = useState(175);
    const [waist, setWaist] = useState(80);
    const [neck, setNeck] = useState(38);
    const [hip, setHip] = useState(95);

    // Cardio
    const [restingHR, setRestingHR] = useState(60);
    const [systolic, setSystolic] = useState(120);
    const [diastolic, setDiastolic] = useState(80);

    // Nutrition
    const [activityLevel, setActivityLevel] = useState('1.2');

    // Respiration
    const [paO2, setPaO2] = useState(95);

    // Renal (GFR)
    const [creatinine, setCreatinine] = useState(1.0); // mg/dL
    const [isBlack, setIsBlack] = useState(false);

    // Circulation
    const [strokeVol, setStrokeVol] = useState(70); // mL

    // Sugar
    const [glucose, setGlucose] = useState(100); // mg/dL
    const [a1c, setA1c] = useState(5.7); // %

    // BBT Tracker
    const [bbtTemp, setBbtTemp] = useState(36.5);
    const [bbtDay, setBbtDay] = useState(1);
    const [bbtLog, setBbtLog] = useState([
        { day: 1, temp: 36.4 },
        { day: 2, temp: 36.3 },
        { day: 3, temp: 36.5 },
        { day: 4, temp: 36.4 },
        { day: 5, temp: 36.6 }
    ]);

    const canvasRef = (node) => {
        if (node && mode === 'tracker') {
            const ctx = node.getContext('2d');
            const w = node.width;
            const h = node.height;
            ctx.clearRect(0, 0, w, h);

            // Draw Chart
            const padding = 30;
            const graphW = w - padding * 2;
            const graphH = h - padding * 2;

            if (bbtLog.length < 2) return;

            // Scales
            const maxDay = Math.max(...bbtLog.map(d => d.day));
            const minTemp = Math.min(...bbtLog.map(d => d.temp)) - 0.2;
            const maxTemp = Math.max(...bbtLog.map(d => d.temp)) + 0.2;

            const scaleX = (d) => padding + ((d - 1) / (Math.max(maxDay - 1, 1))) * graphW;
            const scaleY = (t) => (h - padding) - ((t - minTemp) / (maxTemp - minTemp)) * graphH;

            // Axes
            ctx.beginPath();
            ctx.strokeStyle = '#ccc';
            ctx.moveTo(padding, 10); ctx.lineTo(padding, h - padding); ctx.lineTo(w - 10, h - padding);
            ctx.stroke();

            // Line
            ctx.beginPath();
            ctx.strokeStyle = '#e91e63';
            ctx.lineWidth = 2;
            bbtLog.sort((a, b) => a.day - b.day).forEach((pt, i) => {
                const x = scaleX(pt.day);
                const y = scaleY(pt.temp);
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            });
            ctx.stroke();

            // Points
            ctx.fillStyle = '#e91e63';
            bbtLog.forEach(pt => {
                ctx.beginPath();
                ctx.arc(scaleX(pt.day), scaleY(pt.temp), 4, 0, 2 * Math.PI);
                ctx.fill();
            });

            // Labels
            ctx.fillStyle = '#666';
            ctx.font = '10px Arial';
            ctx.fillText(minTemp.toFixed(1), 0, h - padding);
            ctx.fillText(maxTemp.toFixed(1), 0, 20);
            ctx.fillText('Day 1', padding, h - 5);
            ctx.fillText(`Day ${maxDay}`, w - 40, h - 5);
        }
    };

    const calculate = () => {
        if (mode === 'metrics') {
            const hM = height / 100;
            const bmi = weight / (hM * hM);
            let bmiCat = '';
            if (bmi < 18.5) bmiCat = 'Underweight';
            else if (bmi < 25) bmiCat = 'Normal';
            else if (bmi < 30) bmiCat = 'Overweight';
            else bmiCat = 'Obese';

            let bmr = 0;
            if (gender === 'male') {
                bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
            } else {
                bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
            }

            let bodyFat = 0;
            if (gender === 'male') {
                bodyFat = 86.010 * Math.log10(waist - neck) - 70.041 * Math.log10(height) + 36.76;
            } else {
                bodyFat = 163.205 * Math.log10(waist + hip - neck) - 97.684 * Math.log10(height) - 78.387;
            }

            setResult({ mode: 'metrics', bmi, bmiCat, bmr, bodyFat });

        } else if (mode === 'cardio') {
            const maxHR = 220 - age;
            const hrr = maxHR - restingHR;
            const zones = {
                zone1: Math.round((hrr * 0.5) + restingHR) + '-' + Math.round((hrr * 0.6) + restingHR),
                zone2: Math.round((hrr * 0.6) + restingHR) + '-' + Math.round((hrr * 0.7) + restingHR),
                zone3: Math.round((hrr * 0.7) + restingHR) + '-' + Math.round((hrr * 0.8) + restingHR),
                zone4: Math.round((hrr * 0.8) + restingHR) + '-' + Math.round((hrr * 0.9) + restingHR),
                zone5: Math.round((hrr * 0.9) + restingHR) + '-' + maxHR
            };

            let bpCat = '';
            if (systolic < 120 && diastolic < 80) bpCat = 'Normal';
            else if (systolic < 130 && diastolic < 80) bpCat = 'Elevated';
            else if (systolic < 140 || diastolic < 90) bpCat = 'Hypertension Stage 1';
            else if (systolic >= 140 || diastolic >= 90) bpCat = 'Hypertension Stage 2';
            else if (systolic > 180 || diastolic > 120) bpCat = 'Hypertensive Crisis';

            setResult({ mode: 'cardio', maxHR, zones, bpCat });

        } else if (mode === 'nutrition') {
            let bmr = 0;
            if (gender === 'male') { bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5; }
            else { bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161; }

            const tdee = bmr * parseFloat(activityLevel);
            const water = weight * 35;
            setResult({ mode: 'nutrition', bmr, tdee, water });

        } else if (mode === 'respiration') {
            const p = parseFloat(paO2);
            const saO2 = 100 * (Math.pow(p, 3) + 150 * p) / (Math.pow(p, 3) + 150 * p + 23400);
            setResult({ mode: 'respiration', saO2 });

        } else if (mode === 'renal') {
            // CKD-EPI 2021 (Creatinine based)
            // GFR = 142 * min(Scr/k, 1)^alpha * max(Scr/k, 1)^-1.200 * 0.9938^Age * 1.012 [if female]
            // k = 0.7 (F), 0.9 (M)
            // alpha = -0.329 (F), -0.411 (M)
            const Scr = parseFloat(creatinine);
            const k = gender === 'female' ? 0.7 : 0.9;
            const a = gender === 'female' ? -0.329 : -0.411;

            const term1 = Math.pow(Math.min(Scr / k, 1), a);
            const term2 = Math.pow(Math.max(Scr / k, 1), -1.200);
            const term3 = Math.pow(0.9938, age);
            const term4 = gender === 'female' ? 1.012 : 1.0;

            const gfr = 142 * term1 * term2 * term3 * term4;
            let stage = '';
            if (gfr >= 90) stage = 'Stage 1 (Normal)';
            else if (gfr >= 60) stage = 'Stage 2 (Mild)';
            else if (gfr >= 45) stage = 'Stage 3a (Mild-Mod)';
            else if (gfr >= 30) stage = 'Stage 3b (Mod-Severe)';
            else if (gfr >= 15) stage = 'Stage 4 (Severe)';
            else stage = 'Stage 5 (Failure)';

            setResult({ mode: 'renal', gfr, stage });

        } else if (mode === 'circulation') {
            // Cardiac Output CO = HR * SV
            const co = (restingHR * strokeVol) / 1000; // L/min

            // Blood Volume (Nadler's)
            // Male: 0.3669 * H^3 + 0.03219 * W + 0.6041
            // Female: 0.3561 * H^3 + 0.03308 * W + 0.1833
            // H in meters
            const H = height / 100;
            const W = weight;
            let bv = 0; // Liters

            if (gender === 'male') {
                bv = 0.3669 * Math.pow(H, 3) + 0.03219 * W + 0.6041;
            } else {
                bv = 0.3561 * Math.pow(H, 3) + 0.03308 * W + 0.1833;
            }

            setResult({ mode: 'circulation', co, bv });

        } else if (mode === 'sugar') {
            // eAG = 28.7 * A1C - 46.7
            // A1C = (eAG + 46.7) / 28.7
            const g = parseFloat(glucose);
            const a = parseFloat(a1c);

            // Calculate both ways? Let's just output conversions based on current inputs
            // If user changes glucose, we estimate A1C
            // If user changes A1C, we estimate glucose (eAG)

            const estA1c = (g + 46.7) / 28.7;
            const esteAG = 28.7 * a - 46.7;

            setResult({ mode: 'sugar', estA1c, esteAG });

        } else if (mode === 'tracker') {
            // Add point logic is handled by button, not calculate
        }
    };

    const addTempPoint = () => {
        const d = parseInt(bbtDay);
        const t = parseFloat(bbtTemp);
        const newLog = [...bbtLog.filter(p => p.day !== d), { day: d, temp: t }];
        newLog.sort((a, b) => a.day - b.day);
        setBbtLog(newLog);
        setBbtDay(d + 1); // Auto increment day
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2> Health & Physiology</h2>
                <div className="mode-toggle">
                    <button className={mode === 'metrics' ? 'active' : ''} onClick={() => { setMode('metrics'); setResult(null); }}>Body Metrics</button>
                    <button className={mode === 'cardio' ? 'active' : ''} onClick={() => { setMode('cardio'); setResult(null); }}>Cardio</button>
                    <button className={mode === 'nutrition' ? 'active' : ''} onClick={() => { setMode('nutrition'); setResult(null); }}>Nutrition</button>
                    <button className={mode === 'respiration' ? 'active' : ''} onClick={() => { setMode('respiration'); setResult(null); }}>Oxygen</button>
                    <button className={mode === 'renal' ? 'active' : ''} onClick={() => { setMode('renal'); setResult(null); }}>Renal (GFR)</button>
                    <button className={mode === 'circulation' ? 'active' : ''} onClick={() => { setMode('circulation'); setResult(null); }}>Circulation</button>
                    <button className={mode === 'sugar' ? 'active' : ''} onClick={() => { setMode('sugar'); setResult(null); }}>Blood Sugar</button>
                    <button className={mode === 'tracker' ? 'active' : ''} onClick={() => { setMode('tracker'); setResult(null); }}>BBT Tracker</button>
                </div>
            </div>

            <div className="calculator-body">
                {mode !== 'tracker' && (
                    <div className="edu-row" style={{ background: '#f9f9f9', padding: '10px', borderRadius: '4px', marginBottom: '15px' }}>
                        <div className="input-group"><label>Age</label><input type="number" value={age} onChange={(e) => setAge(e.target.value)} /></div>
                        <div className="input-group">
                            <label>Gender</label>
                            <select value={gender} onChange={(e) => setGender(e.target.value)}>
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                            </select>
                        </div>
                    </div>
                )}

                {mode === 'metrics' && (
                    <>
                        <div className="edu-row">
                            <div className="input-group"><label>Height (cm)</label><input type="number" value={height} onChange={(e) => setHeight(e.target.value)} /></div>
                            <div className="input-group"><label>Weight (kg)</label><input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} /></div>
                        </div>
                        <div className="edu-row">
                            <div className="input-group"><label>Waist (cm)</label><input type="number" value={waist} onChange={(e) => setWaist(e.target.value)} /></div>
                            <div className="input-group"><label>Neck (cm)</label><input type="number" value={neck} onChange={(e) => setNeck(e.target.value)} /></div>
                            {gender === 'female' && (
                                <div className="input-group"><label>Hip (cm)</label><input type="number" value={hip} onChange={(e) => setHip(e.target.value)} /></div>
                            )}
                        </div>
                    </>
                )}

                {mode === 'cardio' && (
                    <>
                        <div className="edu-row">
                            <div className="input-group"><label>Resting HR</label><input type="number" value={restingHR} onChange={(e) => setRestingHR(e.target.value)} /></div>
                        </div>
                        <div className="edu-row">
                            <div className="input-group"><label>Systolic BP</label><input type="number" value={systolic} onChange={(e) => setSystolic(e.target.value)} /></div>
                            <div className="input-group"><label>Diastolic BP</label><input type="number" value={diastolic} onChange={(e) => setDiastolic(e.target.value)} /></div>
                        </div>
                    </>
                )}

                {mode === 'nutrition' && (
                    <>
                        <div className="edu-row">
                            <div className="input-group"><label>Height (cm)</label><input type="number" value={height} onChange={(e) => setHeight(e.target.value)} /></div>
                            <div className="input-group"><label>Weight (kg)</label><input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} /></div>
                        </div>
                        <div className="input-group full-width">
                            <label>Activity Level</label>
                            <select value={activityLevel} onChange={(e) => setActivityLevel(e.target.value)}>
                                <option value="1.2">Sedentary (Little or no exercise)</option>
                                <option value="1.375">Lightly active (1-3 days/week)</option>
                                <option value="1.55">Moderately active (3-5 days/week)</option>
                                <option value="1.725">Very active (6-7 days/week)</option>
                                <option value="1.9">Super active (Physical job)</option>
                            </select>
                        </div>
                    </>
                )}

                {mode === 'respiration' && (
                    <div className="edu-row">
                        <div className="input-group"><label>PaO₂ (mmHg)</label><input type="number" value={paO2} onChange={(e) => setPaO2(e.target.value)} /></div>
                    </div>
                )}

                {mode === 'renal' && (
                    <div className="edu-row">
                        <div className="input-group"><label>Serum Creatinine (mg/dL)</label><input type="number" value={creatinine} onChange={(e) => setCreatinine(e.target.value)} step="0.1" /></div>
                    </div>
                )}

                {mode === 'circulation' && (
                    <>
                        <div className="edu-row">
                            <div className="input-group"><label>Heart Rate</label><input type="number" value={restingHR} onChange={(e) => setRestingHR(e.target.value)} /></div>
                            <div className="input-group"><label>Stroke Vol (mL)</label><input type="number" value={strokeVol} onChange={(e) => setStrokeVol(e.target.value)} /></div>
                        </div>
                    </>
                )}

                {mode === 'tracker' && (
                    <div className="tracker-section">
                        <div className="edu-row">
                            <div className="input-group"><label>Cycle Day</label><input type="number" value={bbtDay} onChange={(e) => setBbtDay(e.target.value)} /></div>
                            <div className="input-group"><label>Temp (°C)</label><input type="number" value={bbtTemp} onChange={(e) => setBbtTemp(e.target.value)} step="0.1" /></div>
                            <button onClick={addTempPoint} style={{ marginTop: '24px', height: '40px' }} className="edu-action secondary">Log</button>
                        </div>
                        <div className="chart-container" style={{ marginTop: '20px', border: '1px solid #eee', borderRadius: '4px', padding: '10px', background: '#fff' }}>
                            <canvas ref={canvasRef} width={400} height={200} />
                            <div style={{ textAlign: 'center', fontSize: '0.8em', color: '#888', marginTop: '5px' }}>Basal Body Temperature Chart</div>
                        </div>
                    </div>
                )}

                {mode !== 'tracker' && <button onClick={calculate} className="edu-action">Calculate</button>}

                {result && mode !== 'tracker' && (
                    <div className="calculator-results">
                        {mode === 'metrics' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">BMI</div>
                                    <div className="result-value primary-value">{result.bmi.toFixed(1)}</div>
                                    <div className="result-meta">{result.bmiCat}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Body Fat %</div>
                                    <div className="result-value">{result.bodyFat.toFixed(1)}%</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">BMR</div>
                                    <div className="result-value">{Math.round(result.bmr)} kcal/day</div>
                                </div>
                            </div>
                        )}
                        {mode === 'cardio' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">BP Category</div>
                                    <div className="result-value primary-value" style={{ fontSize: '1.2em' }}>{result.bpCat}</div>
                                </div>
                                <div className="result-card" style={{ gridColumn: '1 / -1' }}>
                                    <div className="result-label">Target Heart Rate Zones</div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px', fontSize: '0.9em', marginTop: '5px' }}>
                                        <div><span style={{ fontWeight: 'bold', color: '#888' }}>Warm Up:</span> {result.zones.zone1}</div>
                                        <div><span style={{ fontWeight: 'bold', color: '#4caf50' }}>Fat Burn:</span> {result.zones.zone2}</div>
                                        <div><span style={{ fontWeight: 'bold', color: '#2196f3' }}>Aerobic:</span> {result.zones.zone3}</div>
                                        <div><span style={{ fontWeight: 'bold', color: '#ff9800' }}>Anaerobic:</span> {result.zones.zone4}</div>
                                        <div><span style={{ fontWeight: 'bold', color: '#f44336' }}>VO2 Max:</span> {result.zones.zone5}</div>
                                    </div>
                                </div>
                            </div>
                        )}
                        {mode === 'nutrition' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Daily Calories (TDEE)</div>
                                    <div className="result-value primary-value">{Math.round(result.tdee)} kcal</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Daily Water Intake</div>
                                    <div className="result-value">{Math.round(result.water)} mL</div>
                                    <div className="result-meta">~{(result.water / 250).toFixed(1)} cups</div>
                                </div>
                            </div>
                        )}
                        {mode === 'respiration' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Estimated SaO₂</div>
                                    <div className="result-value primary-value">{result.saO2.toFixed(1)}%</div>
                                    <div className="result-meta">{result.saO2 < 90 ? 'Hypoxemia Risk' : 'Normal Range'}</div>
                                </div>
                            </div>
                        )}
                        {mode === 'renal' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">GFR</div>
                                    <div className="result-value primary-value">{result.gfr.toFixed(1)}</div>
                                    <div className="result-meta">{result.stage}</div>
                                </div>
                            </div>
                        )}
                        {mode === 'circulation' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Cardiac Output</div>
                                    <div className="result-value primary-value">{result.co.toFixed(2)} L/min</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Blood Volume</div>
                                    <div className="result-value">{result.bv.toFixed(2)} L</div>
                                    <div className="result-meta">Estimated Total</div>
                                </div>
                            </div>
                        )}
                        {mode === 'sugar' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Est. A1c from Glucose</div>
                                    <div className="result-value primary-value">{result.estA1c.toFixed(1)}%</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Est. Glucose from A1c</div>
                                    <div className="result-value">{Math.round(result.esteAG)} mg/dL</div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default HealthCalculator;
