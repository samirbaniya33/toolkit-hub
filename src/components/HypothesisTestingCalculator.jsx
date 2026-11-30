import { useState, useEffect } from 'react';
import './EducationCalculator.css';

const HypothesisTestingCalculator = () => {
    const [testType, setTestType] = useState('t-one'); // t-one, t-two, chi-fit

    // T-Test One Sample
    const [t1_mean, setT1Mean] = useState(100); // Sample Mean
    const [t1_mu, setT1Mu] = useState(95);      // Pop Mean
    const [t1_s, setT1S] = useState(15);        // Sample Std Dev
    const [t1_n, setT1N] = useState(30);        // Sample Size

    // T-Test Two Sample
    const [t2_m1, setT2M1] = useState(100);
    const [t2_s1, setT2S1] = useState(15);
    const [t2_n1, setT2N1] = useState(30);
    const [t2_m2, setT2M2] = useState(95);
    const [t2_s2, setT2S2] = useState(15);
    const [t2_n2, setT2N2] = useState(30);

    // Chi-Square Goodness of Fit
    const [chi_obs, setChiObs] = useState('10, 20, 30');
    const [chi_exp, setChiExp] = useState('15, 15, 30');

    const [result, setResult] = useState(null);

    const calculate = () => {
        if (testType === 't-one') {
            const x = parseFloat(t1_mean);
            const u = parseFloat(t1_mu);
            const s = parseFloat(t1_s);
            const n = parseFloat(t1_n);

            if (s <= 0 || n <= 0) { setResult({ error: "Invalid input" }); return; }

            const t = (x - u) / (s / Math.sqrt(n));
            const df = n - 1;

            setResult({ t, df, type: 't' });
        } else if (testType === 't-two') {
            const m1 = parseFloat(t2_m1); const s1 = parseFloat(t2_s1); const n1 = parseFloat(t2_n1);
            const m2 = parseFloat(t2_m2); const s2 = parseFloat(t2_s2); const n2 = parseFloat(t2_n2);

            // Unpaired, equal variance assumed (pooled)
            // or unequal (Welch). Let's use Welch's t-test approximation
            const num = m1 - m2;
            const denom = Math.sqrt((s1 * s1 / n1) + (s2 * s2 / n2));
            const t = num / denom;

            // Welch-Satterthwaite df
            const v1 = s1 * s1 / n1;
            const v2 = s2 * s2 / n2;
            const df = Math.pow(v1 + v2, 2) / ((v1 * v1) / (n1 - 1) + (v2 * v2) / (n2 - 1));

            setResult({ t, df, type: 't' });
        } else if (testType === 'chi-fit') {
            const obs = chi_obs.split(',').map(Number);
            const exp = chi_exp.split(',').map(Number);

            if (obs.length !== exp.length || obs.length === 0) {
                setResult({ error: "Lists must be same length" });
                return;
            }

            let chi = 0;
            for (let i = 0; i < obs.length; i++) {
                if (exp[i] === 0) continue; // Avoid div by zero
                chi += Math.pow(obs[i] - exp[i], 2) / exp[i];
            }
            const df = obs.length - 1;
            setResult({ chi, df, type: 'chi' });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Hypothesis Testing Calculator</h2>
                <div className="mode-toggle">
                    <button className={testType === 't-one' ? 'active' : ''} onClick={() => setTestType('t-one')}>One-Sample T</button>
                    <button className={testType === 't-two' ? 'active' : ''} onClick={() => setTestType('t-two')}>Two-Sample T</button>
                    <button className={testType === 'chi-fit' ? 'active' : ''} onClick={() => setTestType('chi-fit')}>Chi-Square Fit</button>
                </div>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    {testType === 't-one' && (
                        <div className="edu-row">
                            <div className="input-group">
                                <label>Sample Mean</label>
                                <input type="number" value={t1_mean} onChange={(e) => setT1Mean(e.target.value)} />
                            </div>
                            <div className="input-group">
                                <label>Pop Mean (μ)</label>
                                <input type="number" value={t1_mu} onChange={(e) => setT1Mu(e.target.value)} />
                            </div>
                            <div className="input-group">
                                <label>Std Dev (s)</label>
                                <input type="number" value={t1_s} onChange={(e) => setT1S(e.target.value)} />
                            </div>
                            <div className="input-group">
                                <label>Size (n)</label>
                                <input type="number" value={t1_n} onChange={(e) => setT1N(e.target.value)} />
                            </div>
                        </div>
                    )}
                    {testType === 't-two' && (
                        <>
                            <h4>Sample 1</h4>
                            <div className="edu-row">
                                <input type="number" placeholder="Mean" value={t2_m1} onChange={(e) => setT2M1(e.target.value)} />
                                <input type="number" placeholder="Std Dev" value={t2_s1} onChange={(e) => setT2S1(e.target.value)} />
                                <input type="number" placeholder="Size" value={t2_n1} onChange={(e) => setT2N1(e.target.value)} />
                            </div>
                            <h4>Sample 2</h4>
                            <div className="edu-row">
                                <input type="number" placeholder="Mean" value={t2_m2} onChange={(e) => setT2M2(e.target.value)} />
                                <input type="number" placeholder="Std Dev" value={t2_s2} onChange={(e) => setT2S2(e.target.value)} />
                                <input type="number" placeholder="Size" value={t2_n2} onChange={(e) => setT2N2(e.target.value)} />
                            </div>
                        </>
                    )}
                    {testType === 'chi-fit' && (
                        <>
                            <div className="input-group">
                                <label>Observed Frequencies (comma sep)</label>
                                <input value={chi_obs} onChange={(e) => setChiObs(e.target.value)} />
                            </div>
                            <div className="input-group">
                                <label>Expected Frequencies (comma sep)</label>
                                <input value={chi_exp} onChange={(e) => setChiExp(e.target.value)} />
                            </div>
                        </>
                    )}
                    <button onClick={calculate} className="edu-action">Calculate Statistic</button>
                </div>
                {result && (
                    <div className="calculator-results">
                        {result.error ? (
                            <div className="result-card error">{result.error}</div>
                        ) : (
                            <>
                                {result.type === 't' ? (
                                    <div className="result-card primary">
                                        <div className="result-label">t-test Statistic</div>
                                        <div className="result-value big-number">{result.t.toFixed(4)}</div>
                                        <div className="result-meta">Degree of Freedom (df): {result.df.toFixed(2)}</div>
                                    </div>
                                ) : (
                                    <div className="result-card primary">
                                        <div className="result-label">Chi-Square Statistic (χ²)</div>
                                        <div className="result-value big-number">{result.chi.toFixed(4)}</div>
                                        <div className="result-meta">Degree of Freedom (df): {result.df}</div>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default HypothesisTestingCalculator;
