import { useState, useMemo } from 'react';
import './EducationCalculator.css';

const AGE_GROUPS = [
  { label: '15-19', key: 'g1519' },
  { label: '20-24', key: 'g2024' },
  { label: '25-29', key: 'g2529' },
  { label: '30-34', key: 'g3034' },
  { label: '35-39', key: 'g3539' },
  { label: '40-44', key: 'g4044' },
  { label: '45-49', key: 'g4549' },
];

const TFRCalculator = () => {
  const [mode, setMode] = useState('simple');

  // Simple mode
  const [totalBirths, setTotalBirths] = useState('');
  const [femalePop, setFemalePop] = useState('');

  // Detailed mode - ASFR per 1000 women
  const [asfr, setAsfr] = useState({
    g1519: '',
    g2024: '',
    g2529: '',
    g3034: '',
    g3539: '',
    g4044: '',
    g4549: '',
  });

  // Generation Editor mode
  const [genStartPop, setGenStartPop] = useState('140');  // in Crores
  const [genTfrs, setGenTfrs] = useState([2.0, 1.8, 1.6, 1.5, 1.4, 1.3, 1.3, 1.3]);

  const updateGenTfr = (index, value) => {
    setGenTfrs(prev => {
      const next = [...prev];
      next[index] = parseFloat(value) || 0;
      return next;
    });
  };

  const addGeneration = () => setGenTfrs(prev => [...prev, prev[prev.length - 1] || 1.5]);
  const removeGeneration = () => { if (genTfrs.length > 2) setGenTfrs(prev => prev.slice(0, -1)); };

  // Threshold Finder mode
  const [threshStartPop, setThreshStartPop] = useState('140'); // Crores
  const [threshTfr, setThreshTfr] = useState('1.6');
  const [threshTarget, setThreshTarget] = useState('0.25'); // 25 Lakhs = 0.25 Cr

  // Hardcoded historical TFR decline reference
  const HISTORICAL_TFR = [
    { country: 'India', data: [{ year: 1960, tfr: 5.9 }, { year: 1980, tfr: 4.8 }, { year: 2000, tfr: 3.2 }, { year: 2010, tfr: 2.6 }, { year: 2020, tfr: 2.0 }, { year: 2024, tfr: 1.95 }] },
    { country: 'Japan', data: [{ year: 1960, tfr: 2.0 }, { year: 1980, tfr: 1.75 }, { year: 2000, tfr: 1.36 }, { year: 2010, tfr: 1.39 }, { year: 2020, tfr: 1.34 }, { year: 2024, tfr: 1.20 }] },
    { country: 'South Korea', data: [{ year: 1960, tfr: 6.0 }, { year: 1980, tfr: 2.8 }, { year: 2000, tfr: 1.47 }, { year: 2010, tfr: 1.23 }, { year: 2020, tfr: 0.84 }, { year: 2024, tfr: 0.72 }] },
    { country: 'China', data: [{ year: 1960, tfr: 5.7 }, { year: 1980, tfr: 2.6 }, { year: 2000, tfr: 1.6 }, { year: 2010, tfr: 1.6 }, { year: 2020, tfr: 1.28 }, { year: 2024, tfr: 1.0 }] },
    { country: 'USA', data: [{ year: 1960, tfr: 3.65 }, { year: 1980, tfr: 1.84 }, { year: 2000, tfr: 2.06 }, { year: 2010, tfr: 1.93 }, { year: 2020, tfr: 1.64 }, { year: 2024, tfr: 1.62 }] },
  ];

  // Generation Editor results
  const genEditorResult = useMemo(() => {
    const startPop = parseFloat(genStartPop) || 0;
    if (startPop <= 0 || genTfrs.length < 2) return null;

    const generations = [];
    let pop = startPop;
    generations.push({ gen: 0, tfr: null, pop, year: 0 });

    for (let i = 0; i < genTfrs.length; i++) {
      const tfr = genTfrs[i];
      const growthFactor = (tfr / 2) * 0.95;
      pop *= growthFactor;
      generations.push({
        gen: i + 1,
        tfr,
        pop,
        year: (i + 1) * 25,
      });
    }

    return { generations, startPop };
  }, [genStartPop, genTfrs]);

  // Threshold Finder result
  const thresholdResult = useMemo(() => {
    const startPop = parseFloat(threshStartPop) || 0;
    const tfr = parseFloat(threshTfr) || 0;
    const target = parseFloat(threshTarget) || 0;
    if (startPop <= 0 || tfr <= 0 || target <= 0 || target >= startPop) return null;

    const growthFactor = (tfr / 2) * 0.95;
    if (growthFactor >= 1) return { reachable: false, message: 'Population is growing or stable at this TFR. It will never drop below the target.' };

    let pop = startPop;
    let gen = 0;
    const trajectory = [{ gen: 0, pop, year: 0 }];

    while (pop > target && gen < 100) {
      gen++;
      pop *= growthFactor;
      trajectory.push({ gen, pop, year: gen * 25 });
    }

    if (pop > target) return { reachable: false, message: 'Population does not reach target within 100 generations.' };

    return {
      reachable: true,
      generations: gen,
      years: gen * 25,
      finalPop: pop,
      trajectory,
    };
  }, [threshStartPop, threshTfr, threshTarget]);

  const updateAsfr = (key, value) => {
    setAsfr(prev => ({ ...prev, [key]: value }));
  };

  // Simple mode result
  const simpleResult = useMemo(() => {
    const births = parseFloat(totalBirths);
    const pop = parseFloat(femalePop);
    if (!births || !pop || pop <= 0) return null;

    const cbr = (births / pop) * 1000;
    // Crude TFR approximation: (births / women 15-49) * 35 (years of childbearing)
    const crudeTFR = (births / pop) * 35;

    return {
      cbr,
      tfr: crudeTFR,
      interpretation: getInterpretation(crudeTFR),
    };
  }, [totalBirths, femalePop]);

  // Detailed mode result
  const detailedResult = useMemo(() => {
    const rates = AGE_GROUPS.map(g => parseFloat(asfr[g.key]) || 0);
    const hasData = rates.some(r => r > 0);
    if (!hasData) return null;

    // TFR = 5 * sum of ASFR (per 1000) / 1000
    const sumAsfr = rates.reduce((a, b) => a + b, 0);
    const tfr = (5 * sumAsfr) / 1000;

    // GRR (Gross Reproduction Rate) assuming 48.8% female births
    const grr = tfr * 0.488;

    // NRR approximation (Net Reproduction Rate) assuming ~95% survival
    const nrr = grr * 0.95;

    // Peak fertility age group
    const maxRate = Math.max(...rates);
    const peakIndex = rates.indexOf(maxRate);
    const peakGroup = AGE_GROUPS[peakIndex]?.label || 'N/A';

    return {
      tfr,
      grr,
      nrr,
      sumAsfr,
      peakGroup,
      peakRate: maxRate,
      rates,
      interpretation: getInterpretation(tfr),
      populationTrend: nrr >= 1 ? 'Growing' : 'Declining',
    };
  }, [asfr]);

  function getInterpretation(tfr) {
    if (tfr < 1.5) return { level: 'Very Low', desc: 'Below replacement level. Population will decline without immigration.', color: '#ef4444' };
    if (tfr < 2.1) return { level: 'Below Replacement', desc: 'Below the 2.1 replacement level. Population will gradually decline.', color: '#f59e0b' };
    if (tfr < 2.5) return { level: 'Near Replacement', desc: 'Close to replacement level (2.1). Population roughly stable.', color: '#10b981' };
    if (tfr < 4.0) return { level: 'Above Replacement', desc: 'Population is growing. Common in developing nations.', color: '#3b82f6' };
    return { level: 'High', desc: 'Rapid population growth. Common in least developed countries.', color: '#8b5cf6' };
  }

  const result = mode === 'simple' ? simpleResult : detailedResult;

  // Generational population projection
  const generationData = useMemo(() => {
    if (!result) return null;
    const tfr = result.tfr;
    const replacementTFR = 2.1;
    // Each generation ~25 years
    // Growth factor per generation = TFR / 2 (each couple produces TFR children, replacing 2 people)
    // Accounting for mortality: NRR approximation = (TFR / 2) * 0.95
    const growthFactor = (tfr / 2) * 0.95;
    const generations = [];
    let popMultiplier = 1;

    for (let gen = 0; gen <= 5; gen++) {
      generations.push({
        gen,
        year: gen * 25,
        multiplier: popMultiplier,
        popPercent: (popMultiplier * 100).toFixed(1),
      });
      popMultiplier *= growthFactor;
    }

    // Decline rate per generation (if declining)
    const declinePerGen = growthFactor < 1 ? ((1 - growthFactor) * 100) : 0;
    const growthPerGen = growthFactor > 1 ? ((growthFactor - 1) * 100) : 0;

    // Recovery TFR: if population declined for N generations, what TFR is needed to recover in same N generations
    // After N gens at current TFR: pop = initialPop * growthFactor^N
    // To recover: need recoveryFactor^N = 1/growthFactor^N => recoveryFactor = 1/growthFactor
    // recoveryTFR = (recoveryFactor / 0.95) * 2
    const recoveryData = [];
    if (growthFactor < 1) {
      for (const nGen of [1, 2, 3]) {
        const popAfterDecline = Math.pow(growthFactor, nGen);
        const recoveryFactor = 1 / popAfterDecline;
        const recoveryPerGen = Math.pow(recoveryFactor, 1 / nGen);
        const recoveryTFR = (recoveryPerGen / 0.95) * 2;
        recoveryData.push({
          declineGens: nGen,
          declineYears: nGen * 25,
          popAfterDecline: (popAfterDecline * 100).toFixed(1),
          recoveryTFR: recoveryTFR.toFixed(2),
          recoveryGens: nGen,
        });
      }
    }

    // Doubling/halving time
    let doublingGens = null;
    let halvingGens = null;
    if (growthFactor > 1) {
      doublingGens = Math.log(2) / Math.log(growthFactor);
    } else if (growthFactor < 1 && growthFactor > 0) {
      halvingGens = Math.log(0.5) / Math.log(growthFactor);
    }

    return {
      generations,
      growthFactor,
      declinePerGen,
      growthPerGen,
      recoveryData,
      doublingGens,
      halvingGens,
      isDecline: growthFactor < 1,
      isGrowth: growthFactor > 1,
    };
  }, [result]);

  const loadExample = (type) => {
    if (type === 'india') {
      setMode('detailed');
      setAsfr({ g1519: '12', g2024: '105', g2529: '130', g3034: '80', g3539: '35', g4044: '10', g4549: '2' });
    } else if (type === 'japan') {
      setMode('detailed');
      setAsfr({ g1519: '4', g2024: '35', g2529: '85', g3034: '95', g3539: '50', g4044: '10', g4549: '1' });
    } else if (type === 'nigeria') {
      setMode('detailed');
      setAsfr({ g1519: '110', g2024: '250', g2529: '270', g3034: '230', g3539: '170', g4044: '80', g4549: '25' });
    } else if (type === 'simple-india') {
      setMode('simple');
      setTotalBirths('24000000');
      setFemalePop('350000000');
    }
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Total Fertility Rate (TFR) Calculator</h2>
        <p className="calculator-description">
          Calculate TFR from birth data or age-specific fertility rates
        </p>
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
              onClick={() => setMode('simple')}
              style={{
                padding: '10px 20px',
                border: 'none',
                background: mode === 'simple' ? '#4b5563' : 'transparent',
                color: mode === 'simple' ? '#fff' : '#6b7280',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 600
              }}
            >Simple</button>
            <button
              onClick={() => setMode('detailed')}
              style={{
                padding: '10px 20px',
                border: 'none',
                background: mode === 'detailed' ? '#4b5563' : 'transparent',
                color: mode === 'detailed' ? '#fff' : '#6b7280',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 600
              }}
            >Detailed (ASFR)</button>
            <button
              onClick={() => setMode('generator')}
              style={{
                padding: '10px 20px',
                border: 'none',
                background: mode === 'generator' ? '#4b5563' : 'transparent',
                color: mode === 'generator' ? '#fff' : '#6b7280',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 600
              }}
            >Generation Editor</button>
            <button
              onClick={() => setMode('threshold')}
              style={{
                padding: '10px 20px',
                border: 'none',
                background: mode === 'threshold' ? '#4b5563' : 'transparent',
                color: mode === 'threshold' ? '#fff' : '#6b7280',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 600
              }}
            >Threshold Finder</button>
          </div>

          {mode === 'simple' && (
            <>
              <div className="input-group">
                <label className="input-label">Total Births (per year)</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={totalBirths} onChange={(e) => setTotalBirths(e.target.value)} placeholder="e.g. 24000000" />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Female Population (age 15-49)</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={femalePop} onChange={(e) => setFemalePop(e.target.value)} placeholder="e.g. 350000000" />
                </div>
              </div>
            </>
          )}

          {mode === 'detailed' && (
            <>
              <div style={{ gridColumn: '1 / -1', fontSize: '13px', color: '#6b7280' }}>
                Enter Age-Specific Fertility Rates (births per 1,000 women in each age group)
              </div>
              {AGE_GROUPS.map(g => (
                <div className="input-group" key={g.key}>
                  <label className="input-label">Age {g.label}</label>
                  <div className="input-wrapper">
                    <input className="calculator-input" type="number" value={asfr[g.key]} onChange={(e) => updateAsfr(g.key, e.target.value)} placeholder="0" />
                    <span className="input-suffix">per 1000</span>
                  </div>
                </div>
              ))}
            </>
          )}

          {mode === 'generator' && (
            <>
              <div className="input-group">
                <label className="input-label">Starting Population (Crores)</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={genStartPop} onChange={(e) => setGenStartPop(e.target.value)} placeholder="140" />
                  <span className="input-suffix">Cr</span>
                </div>
              </div>
              <div style={{ gridColumn: '1 / -1', fontSize: '13px', color: '#6b7280' }}>
                Set TFR for each generation (25 years each). Edit values to see how population changes.
              </div>
              {genTfrs.map((tfr, i) => (
                <div className="input-group" key={i}>
                  <label className="input-label">Gen {i + 1} ({(i + 1) * 25} yrs)</label>
                  <div className="input-wrapper">
                    <input className="calculator-input" type="number" value={tfr} onChange={(e) => updateGenTfr(i, e.target.value)} step="0.1" min="0" />
                  </div>
                </div>
              ))}
              <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '10px' }}>
                <button onClick={addGeneration} style={{ padding: '8px 16px', border: '1px solid #e5e7eb', borderRadius: '8px', background: '#f9fafb', cursor: 'pointer', fontSize: '13px', fontWeight: 600, color: '#374151' }}>+ Add Generation</button>
                <button onClick={removeGeneration} disabled={genTfrs.length <= 2} style={{ padding: '8px 16px', border: '1px solid #e5e7eb', borderRadius: '8px', background: '#f9fafb', cursor: 'pointer', fontSize: '13px', fontWeight: 600, color: genTfrs.length <= 2 ? '#d1d5db' : '#374151' }}>- Remove</button>
              </div>
            </>
          )}

          {mode === 'threshold' && (
            <>
              <div className="input-group">
                <label className="input-label">Starting Population (Crores)</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={threshStartPop} onChange={(e) => setThreshStartPop(e.target.value)} placeholder="140" />
                  <span className="input-suffix">Cr</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Constant TFR</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={threshTfr} onChange={(e) => setThreshTfr(e.target.value)} step="0.1" placeholder="1.6" />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Target Population (Crores)</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={threshTarget} onChange={(e) => setThreshTarget(e.target.value)} placeholder="0.25" />
                  <span className="input-suffix">Cr</span>
                </div>
              </div>
              <div style={{ gridColumn: '1 / -1', fontSize: '12px', color: '#9ca3af' }}>
                Tip: 25 Lakhs = 0.25 Cr, 1 Crore = 1 Cr, 10 Lakhs = 0.10 Cr
              </div>
            </>
          )}
        </div>

        {/* Results */}
        {result && (
          <div className="calculator-results">
            {/* TFR Hero */}
            <div style={{
              background: '#fff',
              border: `2px solid ${result.interpretation.color}`,
              borderRadius: '12px',
              padding: '24px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '8px' }}>
                Total Fertility Rate
              </div>
              <div style={{ fontSize: '42px', fontWeight: 800, color: '#111827' }}>
                {result.tfr.toFixed(2)}
              </div>
              <div style={{
                display: 'inline-block',
                padding: '4px 12px',
                borderRadius: '20px',
                background: `${result.interpretation.color}15`,
                color: result.interpretation.color,
                fontSize: '14px',
                fontWeight: 600,
                marginTop: '8px'
              }}>
                {result.interpretation.level}
              </div>
              <div style={{ fontSize: '13px', color: '#6b7280', marginTop: '8px' }}>
                {result.interpretation.desc}
              </div>
            </div>

            {/* Additional Stats */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '12px'
            }}>
              {mode === 'simple' && simpleResult && (
                <div style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '6px' }}>Crude Birth Rate</div>
                  <div style={{ fontSize: '22px', fontWeight: 700, color: '#111827' }}>{simpleResult.cbr.toFixed(1)}</div>
                  <div style={{ fontSize: '12px', color: '#9ca3af' }}>per 1,000 population</div>
                </div>
              )}

              {mode === 'detailed' && detailedResult && (
                <>
                  <div style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '6px' }}>GRR</div>
                    <div style={{ fontSize: '22px', fontWeight: 700, color: '#111827' }}>{detailedResult.grr.toFixed(2)}</div>
                    <div style={{ fontSize: '12px', color: '#9ca3af' }}>Gross Reproduction Rate</div>
                  </div>
                  <div style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '6px' }}>NRR</div>
                    <div style={{ fontSize: '22px', fontWeight: 700, color: '#111827' }}>{detailedResult.nrr.toFixed(2)}</div>
                    <div style={{ fontSize: '12px', color: '#9ca3af' }}>Net Reproduction Rate</div>
                  </div>
                  <div style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '6px' }}>Peak Fertility</div>
                    <div style={{ fontSize: '22px', fontWeight: 700, color: '#111827' }}>{detailedResult.peakGroup}</div>
                    <div style={{ fontSize: '12px', color: '#9ca3af' }}>{detailedResult.peakRate} per 1000</div>
                  </div>
                  <div style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '6px' }}>Population Trend</div>
                    <div style={{ fontSize: '22px', fontWeight: 700, color: detailedResult.populationTrend === 'Growing' ? '#10b981' : '#ef4444' }}>
                      {detailedResult.populationTrend}
                    </div>
                    <div style={{ fontSize: '12px', color: '#9ca3af' }}>Based on NRR {detailedResult.nrr >= 1 ? '>= 1' : '< 1'}</div>
                  </div>
                </>
              )}

              <div style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                <div style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '6px' }}>Replacement Level</div>
                <div style={{ fontSize: '22px', fontWeight: 700, color: '#111827' }}>2.1</div>
                <div style={{ fontSize: '12px', color: '#9ca3af' }}>TFR needed to maintain population</div>
              </div>
            </div>

            {/* ASFR Bar Chart (Detailed mode) */}
            {mode === 'detailed' && detailedResult && (
              <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#1f2937', marginBottom: '16px' }}>
                  Age-Specific Fertility Rates
                </h3>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '160px' }}>
                  {AGE_GROUPS.map((g, i) => {
                    const rate = detailedResult.rates[i];
                    const maxRate = Math.max(...detailedResult.rates, 1);
                    const height = (rate / maxRate) * 140;
                    return (
                      <div key={g.key} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                        <div style={{ fontSize: '11px', fontWeight: 600, color: '#374151' }}>{rate}</div>
                        <div style={{
                          width: '100%',
                          height: `${height}px`,
                          background: '#4b5563',
                          borderRadius: '4px 4px 0 0',
                          minHeight: rate > 0 ? '4px' : '0'
                        }} />
                        <div style={{ fontSize: '10px', color: '#6b7280', textAlign: 'center' }}>{g.label}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Generational Projection */}
            {generationData && (
              <>
                {/* Key Stats */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                  gap: '12px'
                }}>
                  {generationData.isDecline && (
                    <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                      <div style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '6px' }}>Decline Per Generation</div>
                      <div style={{ fontSize: '22px', fontWeight: 700, color: '#ef4444' }}>{generationData.declinePerGen.toFixed(1)}%</div>
                      <div style={{ fontSize: '12px', color: '#9ca3af' }}>every 25 years</div>
                    </div>
                  )}
                  {generationData.isGrowth && (
                    <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                      <div style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '6px' }}>Growth Per Generation</div>
                      <div style={{ fontSize: '22px', fontWeight: 700, color: '#16a34a' }}>+{generationData.growthPerGen.toFixed(1)}%</div>
                      <div style={{ fontSize: '12px', color: '#9ca3af' }}>every 25 years</div>
                    </div>
                  )}
                  {generationData.halvingGens && (
                    <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                      <div style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '6px' }}>Population Halves In</div>
                      <div style={{ fontSize: '22px', fontWeight: 700, color: '#ef4444' }}>{(generationData.halvingGens * 25).toFixed(0)} yrs</div>
                      <div style={{ fontSize: '12px', color: '#9ca3af' }}>{generationData.halvingGens.toFixed(1)} generations</div>
                    </div>
                  )}
                  {generationData.doublingGens && (
                    <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                      <div style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '6px' }}>Population Doubles In</div>
                      <div style={{ fontSize: '22px', fontWeight: 700, color: '#16a34a' }}>{(generationData.doublingGens * 25).toFixed(0)} yrs</div>
                      <div style={{ fontSize: '12px', color: '#9ca3af' }}>{generationData.doublingGens.toFixed(1)} generations</div>
                    </div>
                  )}
                </div>

                {/* Generational Projection Table */}
                <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#1f2937', marginBottom: '16px' }}>
                    Population Projection (per generation)
                  </h3>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                      <thead>
                        <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                          <th style={{ padding: '10px 12px', textAlign: 'left', color: '#6b7280', fontWeight: 600, fontSize: '12px', textTransform: 'uppercase' }}>Generation</th>
                          <th style={{ padding: '10px 12px', textAlign: 'center', color: '#6b7280', fontWeight: 600, fontSize: '12px', textTransform: 'uppercase' }}>Years from Now</th>
                          <th style={{ padding: '10px 12px', textAlign: 'center', color: '#6b7280', fontWeight: 600, fontSize: '12px', textTransform: 'uppercase' }}>Population %</th>
                          <th style={{ padding: '10px 12px', textAlign: 'right', color: '#6b7280', fontWeight: 600, fontSize: '12px', textTransform: 'uppercase' }}>Visual</th>
                        </tr>
                      </thead>
                      <tbody>
                        {generationData.generations.map((g) => (
                          <tr key={g.gen} style={{ borderBottom: '1px solid #f3f4f6' }}>
                            <td style={{ padding: '10px 12px', fontWeight: 600, color: '#374151' }}>
                              {g.gen === 0 ? 'Current' : `Gen ${g.gen}`}
                            </td>
                            <td style={{ padding: '10px 12px', textAlign: 'center', color: '#6b7280' }}>
                              {g.year === 0 ? 'Now' : `+${g.year} yrs`}
                            </td>
                            <td style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700, color: g.multiplier >= 1 ? '#111827' : '#ef4444' }}>
                              {g.popPercent}%
                            </td>
                            <td style={{ padding: '10px 12px' }}>
                              <div style={{
                                height: '12px',
                                width: `${Math.min(100, Math.max(4, g.multiplier * 50))}%`,
                                background: g.multiplier >= 1 ? '#4b5563' : '#ef4444',
                                borderRadius: '3px',
                                marginLeft: 'auto',
                                transition: 'width 0.3s'
                              }} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Recovery TFR (only if declining) */}
                {generationData.recoveryData.length > 0 && (
                  <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#1f2937', marginBottom: '8px' }}>
                      TFR Needed to Recover
                    </h3>
                    <p style={{ fontSize: '13px', color: '#6b7280', marginBottom: '16px' }}>
                      If the current TFR continues, what TFR would be needed to restore population to today's level?
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                      {generationData.recoveryData.map((r) => (
                        <div key={r.declineGens} style={{
                          padding: '16px',
                          background: '#f9fafb',
                          border: '1px solid #e5e7eb',
                          borderRadius: '10px',
                          textAlign: 'center'
                        }}>
                          <div style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '4px' }}>
                            After {r.declineGens} gen ({r.declineYears} yrs)
                          </div>
                          <div style={{ fontSize: '13px', color: '#ef4444', marginBottom: '8px' }}>
                            Population at {r.popAfterDecline}%
                          </div>
                          <div style={{ fontSize: '24px', fontWeight: 700, color: '#111827' }}>
                            TFR {r.recoveryTFR}
                          </div>
                          <div style={{ fontSize: '12px', color: '#9ca3af' }}>
                            needed for {r.recoveryGens} gen to recover
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Reference */}
            <div className="formula-section">
              <h3 className="formula-title">About TFR</h3>
              <div className="formula-description">
                <ul>
                  <li><strong>TFR (Total Fertility Rate):</strong> Average number of children a woman would have over her lifetime at current age-specific rates</li>
                  <li><strong>Replacement Level:</strong> TFR of 2.1 maintains a stable population (accounts for mortality)</li>
                  <li><strong>GRR:</strong> Expected number of daughters per woman (TFR x proportion of female births)</li>
                  <li><strong>NRR:</strong> Expected daughters who survive to childbearing age. NRR = 1 means exact replacement</li>
                  <li><strong>India (2023):</strong> TFR ~ 2.0 (below replacement for the first time)</li>
                  <li><strong>World Average:</strong> TFR ~ 2.3</li>
                </ul>
                <div className="formula-display" style={{ marginTop: '12px' }}>
                  TFR = 5 x (ASFR per 1000) / 1000
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Generation Editor Results */}
        {mode === 'generator' && genEditorResult && (
          <div className="calculator-results">
            {/* Population Trajectory Chart */}
            <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#1f2937', marginBottom: '16px' }}>Population Trajectory</h3>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', height: '180px' }}>
                {genEditorResult.generations.map((g, i) => {
                  const maxPop = Math.max(...genEditorResult.generations.map(x => x.pop));
                  const height = (g.pop / maxPop) * 160;
                  return (
                    <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                      <div style={{ fontSize: '10px', fontWeight: 600, color: '#374151' }}>{g.pop.toFixed(1)}</div>
                      <div style={{
                        width: '100%',
                        height: `${Math.max(4, height)}px`,
                        background: g.pop >= genEditorResult.startPop ? '#4b5563' : '#ef4444',
                        borderRadius: '4px 4px 0 0'
                      }} />
                      <div style={{ fontSize: '9px', color: '#6b7280', textAlign: 'center' }}>
                        {g.gen === 0 ? 'Now' : `G${g.gen}`}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div style={{ textAlign: 'center', fontSize: '12px', color: '#9ca3af', marginTop: '8px' }}>Population in Crores</div>
            </div>

            {/* Generational Table */}
            <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#1f2937', marginBottom: '12px' }}>Generation Breakdown</h3>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                      <th style={{ padding: '8px 12px', textAlign: 'left', fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Gen</th>
                      <th style={{ padding: '8px 12px', textAlign: 'center', fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Year</th>
                      <th style={{ padding: '8px 12px', textAlign: 'center', fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>TFR</th>
                      <th style={{ padding: '8px 12px', textAlign: 'right', fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Population (Cr)</th>
                      <th style={{ padding: '8px 12px', textAlign: 'right', fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Change</th>
                    </tr>
                  </thead>
                  <tbody>
                    {genEditorResult.generations.map((g, i) => {
                      const prev = i > 0 ? genEditorResult.generations[i - 1].pop : g.pop;
                      const change = i === 0 ? 0 : ((g.pop - prev) / prev) * 100;
                      return (
                        <tr key={i} style={{ borderBottom: '1px solid #f3f4f6' }}>
                          <td style={{ padding: '8px 12px', fontWeight: 600, color: '#374151' }}>{g.gen === 0 ? 'Start' : `Gen ${g.gen}`}</td>
                          <td style={{ padding: '8px 12px', textAlign: 'center', color: '#6b7280' }}>{g.year === 0 ? 'Now' : `+${g.year} yrs`}</td>
                          <td style={{ padding: '8px 12px', textAlign: 'center', fontWeight: 600, color: '#111827' }}>{g.tfr !== null ? g.tfr.toFixed(1) : '-'}</td>
                          <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, color: '#111827' }}>{g.pop.toFixed(2)} Cr</td>
                          <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 600, color: change >= 0 ? '#6b7280' : '#ef4444' }}>
                            {i === 0 ? '-' : `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Historical TFR Reference */}
            <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#1f2937', marginBottom: '12px' }}>Historical TFR Decline (Reference)</h3>
              <p style={{ fontSize: '13px', color: '#6b7280', marginBottom: '12px' }}>How fast TFR typically declines in real countries:</p>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                      <th style={{ padding: '8px', textAlign: 'left', fontSize: '11px', color: '#6b7280', fontWeight: 600 }}>Country</th>
                      {HISTORICAL_TFR[0].data.map(d => (
                        <th key={d.year} style={{ padding: '8px', textAlign: 'center', fontSize: '11px', color: '#6b7280', fontWeight: 600 }}>{d.year}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {HISTORICAL_TFR.map(c => (
                      <tr key={c.country} style={{ borderBottom: '1px solid #f3f4f6' }}>
                        <td style={{ padding: '8px', fontWeight: 600, color: '#374151' }}>{c.country}</td>
                        {c.data.map(d => (
                          <td key={d.year} style={{
                            padding: '8px',
                            textAlign: 'center',
                            fontWeight: 600,
                            color: d.tfr < 2.1 ? '#ef4444' : d.tfr < 2.5 ? '#f59e0b' : '#111827'
                          }}>{d.tfr}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '8px' }}>Red = below replacement (2.1)</div>
            </div>
          </div>
        )}

        {/* Threshold Finder Results */}
        {mode === 'threshold' && thresholdResult && (
          <div className="calculator-results">
            {thresholdResult.reachable ? (
              <>
                {/* Hero result */}
                <div style={{
                  background: '#fff',
                  border: '2px solid #ef4444',
                  borderRadius: '12px',
                  padding: '24px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '8px' }}>
                    Population drops below {threshTarget} Cr in
                  </div>
                  <div style={{ fontSize: '42px', fontWeight: 800, color: '#111827' }}>
                    {thresholdResult.years} years
                  </div>
                  <div style={{ fontSize: '15px', color: '#6b7280', marginTop: '4px' }}>
                    {thresholdResult.generations} generations at TFR {threshTfr}
                  </div>
                  <div style={{ fontSize: '14px', color: '#ef4444', fontWeight: 600, marginTop: '8px' }}>
                    Final population: {thresholdResult.finalPop.toFixed(4)} Cr ({(thresholdResult.finalPop * 100).toFixed(2)} Lakhs)
                  </div>
                </div>

                {/* Trajectory Chart */}
                <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#1f2937', marginBottom: '16px' }}>Population Decline Trajectory</h3>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height: '180px' }}>
                    {thresholdResult.trajectory.map((t, i) => {
                      const maxPop = thresholdResult.trajectory[0].pop;
                      const height = (t.pop / maxPop) * 160;
                      const isTarget = i === thresholdResult.trajectory.length - 1;
                      return (
                        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', maxWidth: '40px' }}>
                          <div style={{ fontSize: '9px', fontWeight: 600, color: isTarget ? '#ef4444' : '#374151' }}>
                            {t.pop >= 1 ? t.pop.toFixed(1) : (t.pop * 100).toFixed(1) + 'L'}
                          </div>
                          <div style={{
                            width: '100%',
                            height: `${Math.max(2, height)}px`,
                            background: isTarget ? '#ef4444' : '#4b5563',
                            borderRadius: '3px 3px 0 0'
                          }} />
                          <div style={{ fontSize: '8px', color: '#9ca3af' }}>G{t.gen}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Trajectory Table */}
                <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#1f2937', marginBottom: '12px' }}>Detailed Trajectory</h3>
                  <div style={{ overflowX: 'auto', maxHeight: '300px', overflowY: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                      <thead>
                        <tr style={{ borderBottom: '2px solid #e5e7eb', position: 'sticky', top: 0, background: '#fff' }}>
                          <th style={{ padding: '8px 12px', textAlign: 'left', fontSize: '12px', color: '#6b7280', fontWeight: 600 }}>Gen</th>
                          <th style={{ padding: '8px 12px', textAlign: 'center', fontSize: '12px', color: '#6b7280', fontWeight: 600 }}>Year</th>
                          <th style={{ padding: '8px 12px', textAlign: 'right', fontSize: '12px', color: '#6b7280', fontWeight: 600 }}>Population</th>
                        </tr>
                      </thead>
                      <tbody>
                        {thresholdResult.trajectory.map((t) => (
                          <tr key={t.gen} style={{ borderBottom: '1px solid #f3f4f6' }}>
                            <td style={{ padding: '8px 12px', fontWeight: 600, color: '#374151' }}>{t.gen === 0 ? 'Start' : `Gen ${t.gen}`}</td>
                            <td style={{ padding: '8px 12px', textAlign: 'center', color: '#6b7280' }}>{t.year === 0 ? 'Now' : `+${t.year} yrs`}</td>
                            <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, color: t.pop < parseFloat(threshTarget) ? '#ef4444' : '#111827' }}>
                              {t.pop >= 0.01 ? `${t.pop.toFixed(4)} Cr` : `${(t.pop * 100).toFixed(4)} Lakhs`}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            ) : (
              <div style={{
                background: '#f0fdf4',
                border: '1px solid #bbf7d0',
                borderRadius: '12px',
                padding: '24px',
                textAlign: 'center',
                fontSize: '15px',
                color: '#16a34a',
                fontWeight: 600
              }}>
                {thresholdResult.message}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick Examples */}
      <div className="quick-examples">
        <p className="examples-title">Quick Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => loadExample('india')}>
            India (ASFR)
          </button>
          <button className="example-button" onClick={() => loadExample('japan')}>
            Japan (ASFR)
          </button>
          <button className="example-button" onClick={() => loadExample('nigeria')}>
            Nigeria (ASFR)
          </button>
          <button className="example-button" onClick={() => loadExample('simple-india')}>
            India (Simple)
          </button>
        </div>
      </div>
    </div>
  );
};

export default TFRCalculator;
