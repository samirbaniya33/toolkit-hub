import { useState, useEffect } from 'react';
import './EducationCalculator.css';

const ResistorColorCode = () => {
    const [bands, setBands] = useState(4); // 4, 5, 6
    const [colors, setColors] = useState(['brown', 'black', 'red', 'gold', 'brown', 'red']);
    // Band 1, 2, 3(mult/digit), 4(tol/mult), 5(ppm/tol), 6(ppm)
    // Structure: 
    // 4 band: Digit, Digit, Multiplier, Tolerance
    // 5 band: Digit, Digit, Digit, Multiplier, Tolerance
    // 6 band: Digit, Digit, Digit, Multiplier, Tolerance, PPM

    const colorMap = {
        black: { val: 0, mult: 1, tol: null, ppm: null, hex: '#000000', text: '#fff' },
        brown: { val: 1, mult: 10, tol: 1, ppm: 100, hex: '#8B4513', text: '#fff' },
        red: { val: 2, mult: 100, tol: 2, ppm: 50, hex: '#FF0000', text: '#fff' },
        orange: { val: 3, mult: 1000, tol: null, ppm: 15, hex: '#FF8C00', text: '#000' },
        yellow: { val: 4, mult: 10000, tol: null, ppm: 25, hex: '#FFD700', text: '#000' },
        green: { val: 5, mult: 100000, tol: 0.5, ppm: null, hex: '#008000', text: '#fff' },
        blue: { val: 6, mult: 1000000, tol: 0.25, ppm: 10, hex: '#0000FF', text: '#fff' },
        violet: { val: 7, mult: 10000000, tol: 0.1, ppm: 5, hex: '#EE82EE', text: '#000' },
        grey: { val: 8, mult: null, tol: 0.05, ppm: null, hex: '#808080', text: '#fff' },
        white: { val: 9, mult: null, tol: null, ppm: null, hex: '#FFFFFF', text: '#000' },
        gold: { val: null, mult: 0.1, tol: 5, ppm: null, hex: '#DAA520', text: '#000' },
        silver: { val: null, mult: 0.01, tol: 10, ppm: null, hex: '#C0C0C0', text: '#000' },
        none: { val: null, mult: null, tol: 20, ppm: null, hex: 'transparent', text: '#000' } // for tolerance only
    };

    // Valid colors for each position
    const validColors = {
        digit: ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white'],
        multiplier: ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'gold', 'silver'],
        tolerance: ['brown', 'red', 'green', 'blue', 'violet', 'grey', 'gold', 'silver', 'none'],
        ppm: ['brown', 'red', 'orange', 'yellow', 'blue', 'violet']
    };

    const [result, setResult] = useState(null);

    const calculate = () => {
        let resistance = 0;
        let tolerance = 0;
        let ppm = 0;

        const c1 = colorMap[colors[0]];
        const c2 = colorMap[colors[1]];
        const c3 = colorMap[colors[2]];
        const c4 = colorMap[colors[3]];
        const c5 = colorMap[colors[4]];
        const c6 = colorMap[colors[5]];

        if (bands === 4) {
            // Digit, Digit, Multiplier, Tolerance
            const val = (c1.val * 10) + c2.val;
            resistance = val * c3.mult;
            tolerance = c4.tol;
        } else if (bands === 5) {
            // Digit, Digit, Digit, Multiplier, Tolerance
            const val = (c1.val * 100) + (c2.val * 10) + c3.val;
            resistance = val * c4.mult;
            tolerance = c5.tol;
        } else if (bands === 6) {
            // Digit, Digit, Digit, Multiplier, Tolerance, PPM
            const val = (c1.val * 100) + (c2.val * 10) + c3.val;
            resistance = val * c4.mult;
            tolerance = c5.tol;
            ppm = c6.ppm;
        }

        setResult({ resistance, tolerance, ppm });
    };

    useEffect(() => {
        calculate();
    }, [colors, bands]);

    const handleColorChange = (index, color) => {
        const newColors = [...colors];
        newColors[index] = color;
        setColors(newColors);
    };

    const formatResistance = (r) => {
        if (r >= 1000000) return (r / 1000000).toFixed(2).replace(/\.00$/, '') + ' MΩ';
        if (r >= 1000) return (r / 1000).toFixed(2).replace(/\.00$/, '') + ' kΩ';
        return r.toFixed(2).replace(/\.00$/, '') + ' Ω';
    };

    // Render a band selector
    const renderSelector = (index, type, label) => (
        <div className="input-group">
            <label>{label}</label>
            <select
                value={colors[index]}
                onChange={(e) => handleColorChange(index, e.target.value)}
                style={{
                    border: `2px solid ${colorMap[colors[index]].hex}40`,
                    borderBottom: `3px solid ${colorMap[colors[index]].hex}`,
                    fontWeight: 'bold',
                    borderRadius: '10px',
                    background: `${colorMap[colors[index]].hex}08`
                }}
            >
                {validColors[type].map(c => (
                    <option key={c} value={c} style={{ color: colorMap[c].hex === '#FFFFFF' ? '#000' : colorMap[c].hex, fontWeight: 'bold' }}>
                        {c.charAt(0).toUpperCase() + c.slice(1)}
                    </option>
                ))}
            </select>
        </div>
    );

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2> Resistor Color Code</h2>
                <div className="mode-toggle">
                    <button className={bands === 4 ? 'active' : ''} onClick={() => setBands(4)}>4 Bands</button>
                    <button className={bands === 5 ? 'active' : ''} onClick={() => setBands(5)}>5 Bands</button>
                    <button className={bands === 6 ? 'active' : ''} onClick={() => setBands(6)}>6 Bands</button>
                </div>
            </div>

            <div className="calculator-body">
                {/* Resistor Visual */}
                <div style={{
                    position: 'relative',
                    height: '100px',
                    background: '#e5e7eb',
                    margin: '20px 0',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    {/* Wire */}
                    <div style={{ position: 'absolute', width: '90%', height: '8px', background: '#9ca3af', zIndex: 1 }}></div>

                    {/* Resistor Body */}
                    <div style={{
                        position: 'relative',
                        width: '200px',
                        height: '60px',
                        background: '#f3e8d6', // beige body
                        borderRadius: '30px',
                        border: '2px solid #d1d5db',
                        zIndex: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-evenly',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                    }}>
                        {/* Bands */}
                        {/* Band 1 */}
                        <div style={{ width: '12px', height: '60px', background: colorMap[colors[0]].hex }}></div>
                        {/* Band 2 */}
                        <div style={{ width: '12px', height: '60px', background: colorMap[colors[1]].hex }}></div>

                        {/* Band 3 (Digit for 5/6 band, Multiplier for 4 band) */}
                        <div style={{ width: '12px', height: '60px', background: colorMap[colors[2]].hex }}></div>

                        {/* Band 4 (Multiplier for 5/6 band, Tolerance for 4 band) */}
                        <div style={{ width: '12px', height: '60px', background: colorMap[colors[3]].hex }}></div>

                        {/* Band 5 (Tolerance for 5/6 band, hidden for 4 band) */}
                        {bands > 4 &&
                            <div style={{ width: '12px', height: '60px', background: colorMap[colors[4]].hex }}></div>
                        }
                        {/* Band 6 (PPM for 6 band, hidden for 4/5 band) */}
                        {bands > 5 &&
                            <div style={{ width: '12px', height: '60px', background: colorMap[colors[5]].hex }}></div>
                        }
                    </div>
                </div>

                <div className="calculator-inputs">
                    <div className="edu-row">
                        {renderSelector(0, 'digit', '1st Band')}
                        {renderSelector(1, 'digit', '2nd Band')}
                    </div>
                    <div className="edu-row">
                        {bands === 4
                            ? renderSelector(2, 'multiplier', 'Multiplier')
                            : renderSelector(2, 'digit', '3rd Band')}
                        {bands === 4
                            ? renderSelector(3, 'tolerance', 'Tolerance')
                            : renderSelector(3, 'multiplier', 'Multiplier')}
                    </div>
                    {bands > 4 && (
                        <div className="edu-row">
                            {renderSelector(4, 'tolerance', 'Tolerance')}
                            {bands > 5 && renderSelector(5, 'ppm', 'PPM')}
                        </div>
                    )}
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="result-card primary" style={{ width: '100%', textAlign: 'center' }}>
                            <div className="result-label" style={{ fontSize: '1rem' }}>Resistance Value</div>
                            <div className="result-value primary-value" style={{ fontSize: '2.5rem' }}>
                                {formatResistance(result.resistance)}
                            </div>
                            <div className="result-meta" style={{ fontSize: '1.2rem', marginTop: '5px' }}>
                                ±{result.tolerance}% {result.ppm ? `(${result.ppm} ppm/K)` : ''}
                            </div>
                        </div>

                        <div className="edu-grid" style={{ marginTop: '15px' }}>
                            <div className="result-card">
                                <div className="result-label">Min Value</div>
                                <div className="result-value">{formatResistance(result.resistance * (1 - result.tolerance / 100))}</div>
                            </div>
                            <div className="result-card">
                                <div className="result-label">Max Value</div>
                                <div className="result-value">{formatResistance(result.resistance * (1 + result.tolerance / 100))}</div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ResistorColorCode;
