import { useState } from 'react';
import './EducationCalculator.css';

const PlantPhysiologyCalculator = () => {
    const [mode, setMode] = useState('water'); // water, growth, deficiency, photo

    // Water Potential
    const [psiS, setPsiS] = useState(-0.5); // Solute potential
    const [psiP, setPsiP] = useState(0.2); // Pressure potential
    const [psiG, setPsiG] = useState(0); // Gravitational potential

    // Growth Analysis
    const [w1, setW1] = useState(10); // Dry weight t1
    const [w2, setW2] = useState(25); // Dry weight t2
    const [la1, setLa1] = useState(50); // Leaf Area t1
    const [la2, setLa2] = useState(120); // Leaf Area t2
    const [t, setT] = useState(7); // Time interval

    // Photosynthesis / Transpiration
    const [vol, setVol] = useState(0.5); // mL or O2 evolved
    const [timeP, setTimeP] = useState(10); // min
    const [area, setArea] = useState(10); // cm2

    // Deficiency
    const [symptomType, setSymptomType] = useState('chlorosis'); // chlorosis, necrosis, color
    const [location, setLocation] = useState('old'); // old, young, both

    const [result, setResult] = useState(null);

    const calculate = () => {
        if (mode === 'water') {
            // Psi_w = Psi_s + Psi_p + Psi_g
            const total = parseFloat(psiS) + parseFloat(psiP) + parseFloat(psiG);
            setResult({ mode: 'water', total });

        } else if (mode === 'growth') {
            const W1 = parseFloat(w1);
            const W2 = parseFloat(w2);
            const L1 = parseFloat(la1);
            const L2 = parseFloat(la2);
            const dt = parseFloat(t);

            if (dt === 0) return;

            // Absolute Growth Rate (AGR) = (W2 - W1) / t
            const agr = (W2 - W1) / dt;

            // Relative Growth Rate (RGR) = (ln W2 - ln W1) / t
            const rgr = (Math.log(W2) - Math.log(W1)) / dt;

            // Net Assimilation Rate (NAR) = [(W2-W1) / (t)] * [(ln L2 - ln L1) / (L2 - L1)]
            // If L2 ~= L1, use simple average area
            let nar = 0;
            if (L2 === L1) {
                nar = agr / L1;
            } else {
                nar = ((W2 - W1) / dt) * ((Math.log(L2) - Math.log(L1)) / (L2 - L1));
            }

            setResult({ mode: 'growth', agr, rgr, nar });

        } else if (mode === 'photo') {
            // Rate = Amount / (Time * Area)
            // Transpiration: mL / (min * cm2)
            // Photo: umol / (s * m2) usually, but here arbitrary units
            const v = parseFloat(vol);
            const tp = parseFloat(timeP);
            const a = parseFloat(area);

            if (tp === 0 || a === 0) return;
            const rate = v / (tp * a); // per unit area per unit time
            const totalRate = v / tp; // per unit time

            setResult({ mode: 'photo', rate, totalRate });
        }
    };

    const identifyDeficiency = () => {
        let nutrient = '';
        let desc = '';

        if (symptomType === 'chlorosis') {
            if (location === 'old') {
                nutrient = 'Nitrogen (N) or Magnesium (Mg)';
                desc = 'Nitrogen: General yellowing. Magnesium: Interveinal chlorosis on old leaves (mobile).';
            } else if (location === 'young') {
                nutrient = 'Iron (Fe) or Manganese (Mn) or Sulfur (S)';
                desc = 'Iron: Interveinal chlorosis on new leaves (immobile). Sulfur: General yellowing.';
            }
        } else if (symptomType === 'necrosis') {
            if (location === 'old') {
                nutrient = 'Potassium (K) or Phosphorus (P)';
                desc = 'Potassium: Marginal necrosis (leaf edges burn). Phosphorus: Dark green/purple then necrosis.';
            } else if (location === 'young') {
                nutrient = 'Calcium (Ca) or Boron (B)';
                desc = 'Calcium: Tip burn, distorted new growth. Boron: Black necrosis of young leaves.';
            }
        } else if (symptomType === 'color') {
            if (location === 'old') {
                nutrient = 'Phosphorus (P)';
                desc = 'Purpling of leaves (accumulation of anthocyanins).';
            } else {
                nutrient = 'Unknown / Multiple';
            }
        }

        setResult({ mode: 'deficiency', nutrient, desc });
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2> Plant Physiology</h2>
                <div className="mode-toggle">
                    <button className={mode === 'water' ? 'active' : ''} onClick={() => { setMode('water'); setResult(null); }}>Water Potential</button>
                    <button className={mode === 'growth' ? 'active' : ''} onClick={() => { setMode('growth'); setResult(null); }}>Growth Analysis</button>
                    <button className={mode === 'photo' ? 'active' : ''} onClick={() => { setMode('photo'); setResult(null); }}>Photo/Transp Rate</button>
                    <button className={mode === 'deficiency' ? 'active' : ''} onClick={() => { setMode('deficiency'); setResult(null); }}>Deficiency ID</button>
                </div>
            </div>

            <div className="calculator-body">
                {mode === 'water' && (
                    <>
                        <div className="edu-row">
                            <div className="input-group"><label>Solute Pot. (Ψs)</label><input type="number" value={psiS} onChange={(e) => setPsiS(e.target.value)} step="0.1" /></div>
                            <div className="input-group"><label>Pressure Pot. (Ψp)</label><input type="number" value={psiP} onChange={(e) => setPsiP(e.target.value)} step="0.1" /></div>
                        </div>
                        <div className="edu-row">
                            <div className="input-group"><label>Gravity Pot. (Ψg)</label><input type="number" value={psiG} onChange={(e) => setPsiG(e.target.value)} step="0.1" /></div>
                        </div>
                        <p style={{ fontSize: '0.85em', color: '#666' }}>Values typically in MPa. Pure water Ψ = 0.</p>
                    </>
                )}

                {mode === 'growth' && (
                    <>
                        <div className="edu-row">
                            <div className="input-group"><label>Dry Wt 1 (W1)</label><input type="number" value={w1} onChange={(e) => setW1(e.target.value)} /></div>
                            <div className="input-group"><label>Dry Wt 2 (W2)</label><input type="number" value={w2} onChange={(e) => setW2(e.target.value)} /></div>
                        </div>
                        <div className="edu-row">
                            <div className="input-group"><label>Leaf Area 1 (L1)</label><input type="number" value={la1} onChange={(e) => setLa1(e.target.value)} /></div>
                            <div className="input-group"><label>Leaf Area 2 (L2)</label><input type="number" value={la2} onChange={(e) => setLa2(e.target.value)} /></div>
                        </div>
                        <div className="input-group full-width"><label>Time Interval (t)</label><input type="number" value={t} onChange={(e) => setT(e.target.value)} /></div>
                    </>
                )}

                {mode === 'photo' && (
                    <>
                        <p style={{ fontSize: '0.85em', color: '#666' }}>Calc rate from bubble count/volume change (Potometer/Photosynth)</p>
                        <div className="edu-row">
                            <div className="input-group"><label>Output (mL/µmol)</label><input type="number" value={vol} onChange={(e) => setVol(e.target.value)} /></div>
                            <div className="input-group"><label>Time (min/s)</label><input type="number" value={timeP} onChange={(e) => setTimeP(e.target.value)} /></div>
                        </div>
                        <div className="input-group full-width"><label>Leaf Area (cm²)</label><input type="number" value={area} onChange={(e) => setArea(e.target.value)} /></div>
                    </>
                )}

                {mode === 'deficiency' && (
                    <>
                        <div className="input-group full-width">
                            <label>Primary Symptom</label>
                            <select value={symptomType} onChange={(e) => setSymptomType(e.target.value)}>
                                <option value="chlorosis">Chlorosis (Yellowing)</option>
                                <option value="necrosis">Necrosis (Dead spots/burn)</option>
                                <option value="color">Purpling/Dark Green</option>
                            </select>
                        </div>
                        <div className="input-group full-width">
                            <label>Location (First Appeared)</label>
                            <select value={location} onChange={(e) => setLocation(e.target.value)}>
                                <option value="old">Old/Lower Leaves (Mobile Nutrient)</option>
                                <option value="young">Young/Upper Leaves (Immobile Nutrient)</option>
                            </select>
                        </div>
                        <button onClick={identifyDeficiency} className="edu-action">Identify</button>
                    </>
                )}

                {mode !== 'deficiency' && <button onClick={calculate} className="edu-action">Calculate</button>}

                {result && (
                    <div className="calculator-results">
                        {mode === 'water' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Water Potential (Ψw)</div>
                                    <div className="result-value primary-value">{result.total.toFixed(2)} MPa</div>
                                </div>
                            </div>
                        )}
                        {mode === 'growth' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">RGR</div>
                                    <div className="result-value primary-value">{result.rgr.toFixed(3)} g/g/d</div>
                                    <div className="result-meta">Relative Growth Rate</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">NAR</div>
                                    <div className="result-value">{result.nar.toFixed(3)} g/m²/d</div>
                                    <div className="result-meta">Net Assimilation</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">AGR</div>
                                    <div className="result-value">{result.agr.toFixed(2)} g/d</div>
                                </div>
                            </div>
                        )}
                        {mode === 'photo' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Rate</div>
                                    <div className="result-value primary-value">{result.rate.toFixed(4)}</div>
                                    <div className="result-meta">units/area/time</div>
                                </div>
                            </div>
                        )}
                        {mode === 'deficiency' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Suspected Deficiency</div>
                                    <div className="result-value primary-value" style={{ fontSize: '1.1em' }}>{result.nutrient}</div>
                                    <div className="result-meta" style={{ whiteSpace: 'normal' }}>{result.desc}</div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PlantPhysiologyCalculator;
