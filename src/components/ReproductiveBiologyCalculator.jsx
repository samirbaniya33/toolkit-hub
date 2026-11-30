import { useState } from 'react';
import './EducationCalculator.css';

const ReproductiveBiologyCalculator = () => {
    const [mode, setMode] = useState('cycle'); // cycle, pregnancy, gametes

    // Cycle & Fertility
    const [lmpDate, setLmpDate] = useState(new Date().toISOString().slice(0, 10));
    const [cycleLen, setCycleLen] = useState(28); // days
    const [lutealPhase, setLutealPhase] = useState(14); // days (usually constant)

    // Gametes
    const [heterozygousPairs, setHeterozygousPairs] = useState(3); // n

    const [result, setResult] = useState(null);

    const addDays = (dateStr, days) => {
        const d = new Date(dateStr);
        d.setDate(d.getDate() + days);
        return d.toDateString();
    };

    const calculate = () => {
        if (mode === 'cycle') {
            // Ovulation = Cycle Length - Luteal Phase (usually 14)
            // Fertile Window: Ovulation - 5 days to Ovulation + 1 day
            const d = new Date(lmpDate);
            if (isNaN(d.getTime())) return;

            const ovulationDay = cycleLen - lutealPhase;
            const ovulationDate = new Date(d);
            ovulationDate.setDate(d.getDate() + ovulationDay);

            const fertileStart = new Date(ovulationDate);
            fertileStart.setDate(ovulationDate.getDate() - 5);

            const fertileEnd = new Date(ovulationDate);
            fertileEnd.setDate(ovulationDate.getDate() + 1);

            const nextPeriod = new Date(d);
            nextPeriod.setDate(d.getDate() + cycleLen);

            setResult({
                mode: 'cycle',
                ovulation: ovulationDate.toDateString(),
                fertileStart: fertileStart.toDateString(),
                fertileEnd: fertileEnd.toDateString(),
                nextPeriod: nextPeriod.toDateString()
            });

        } else if (mode === 'pregnancy') {
            // Naegele's Rule: LMP + 1 year - 3 months + 7 days
            // Or simply LMP + 280 days (40 weeks)
            const d = new Date(lmpDate);
            if (isNaN(d.getTime())) return;

            const edd = new Date(d);
            edd.setDate(d.getDate() + 280);

            const trim1End = new Date(d); trim1End.setDate(d.getDate() + 12 * 7); // 12 weeks
            const trim2End = new Date(d); trim2End.setDate(d.getDate() + 27 * 7); // 27 weeks

            // Current Gestational Age
            const today = new Date();
            const diffTime = Math.abs(today - d);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            const weeks = Math.floor(diffDays / 7);
            const days = diffDays % 7;

            setResult({
                mode: 'pregnancy',
                edd: edd.toDateString(),
                trim1: trim1End.toDateString(),
                trim2: trim2End.toDateString(),
                age: today < d ? 'Future Date' : `${weeks} weeks, ${days} days`
            });

        } else if (mode === 'gametes') {
            const n = parseInt(heterozygousPairs);

            // 2^n gamete types
            // 3^n genotypes in F2
            // 4^n zygote combinations in F2
            const gametes = Math.pow(2, n);
            const genotypes = Math.pow(3, n);
            const zygotes = Math.pow(4, n); // Punnett squares

            // Sex Determination is always 50% Male (XY), 50% Female (XX) in mammals

            setResult({ mode: 'gametes', n, gametes, genotypes, zygotes });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2> Repro. Biology</h2>
                <div className="mode-toggle">
                    <button className={mode === 'cycle' ? 'active' : ''} onClick={() => { setMode('cycle'); setResult(null); }}>Cycle Tracker</button>
                    <button className={mode === 'pregnancy' ? 'active' : ''} onClick={() => { setMode('pregnancy'); setResult(null); }}>Pregnancy (EDD)</button>
                    <button className={mode === 'gametes' ? 'active' : ''} onClick={() => { setMode('gametes'); setResult(null); }}>Gamete Combinatorics</button>
                </div>
            </div>

            <div className="calculator-body">
                {(mode === 'cycle' || mode === 'pregnancy') && (
                    <div className="input-group full-width">
                        <label>First Day of Last Period (LMP)</label>
                        <input type="date" value={lmpDate} onChange={(e) => setLmpDate(e.target.value)} />
                    </div>
                )}

                {mode === 'cycle' && (
                    <div className="edu-row">
                        <div className="input-group"><label>Cycle Length (Days)</label><input type="number" value={cycleLen} onChange={(e) => setCycleLen(e.target.value)} /></div>
                        <div className="input-group"><label>Luteal Phase (Days)</label><input type="number" value={lutealPhase} onChange={(e) => setLutealPhase(e.target.value)} placeholder="14" /></div>
                    </div>
                )}

                {mode === 'gametes' && (
                    <>
                        <div className="input-group full-width">
                            <label>Heterozygous Gene Pairs (n)</label>
                            <input type="number" value={heterozygousPairs} onChange={(e) => setHeterozygousPairs(e.target.value)} />
                        </div>
                        <p style={{ fontSize: '0.85em', color: '#666' }}>Calculates distinct gametes (2ⁿ) and F2 genotypes (3ⁿ)</p>
                    </>
                )}

                <button onClick={calculate} className="edu-action">Calculate</button>

                {result && (
                    <div className="calculator-results">
                        {mode === 'cycle' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Est. Ovulation</div>
                                    <div className="result-value primary-value" style={{ fontSize: '1.1em' }}>{result.ovulation}</div>
                                </div>
                                <div className="result-card" style={{ gridColumn: '1 / -1' }}>
                                    <div className="result-label">Fertile Window</div>
                                    <div style={{ fontWeight: 'bold', color: '#e91e63' }}>{result.fertileStart} — {result.fertileEnd}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Next Period</div>
                                    <div className="result-value">{result.nextPeriod}</div>
                                </div>
                            </div>
                        )}
                        {mode === 'pregnancy' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Due Date (EDD)</div>
                                    <div className="result-value primary-value" style={{ fontSize: '1.1em' }}>{result.edd}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Current Gestation</div>
                                    <div className="result-value">{result.age}</div>
                                </div>
                                <div className="result-card" style={{ gridColumn: '1 / -1', fontSize: '0.9em' }}>
                                    <div><strong>End Trimester 1:</strong> {result.trim1}</div>
                                    <div><strong>End Trimester 2:</strong> {result.trim2}</div>
                                </div>
                            </div>
                        )}
                        {mode === 'gametes' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Gamete Types</div>
                                    <div className="result-value primary-value">{result.gametes}</div>
                                    <div className="result-meta">2^{result.n}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">F2 Genotypes</div>
                                    <div className="result-value">{result.genotypes}</div>
                                    <div className="result-meta">3^{result.n}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">F2 Combinations</div>
                                    <div className="result-value">{result.zygotes}</div>
                                    <div className="result-meta">4^{result.n} (Punnett Size)</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Sex Probability</div>
                                    <div className="result-value" style={{ fontSize: '0.9em' }}>50% Male / 50% Female</div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ReproductiveBiologyCalculator;
