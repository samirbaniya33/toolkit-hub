import { useState, useEffect } from 'react';
import './EducationCalculator.css';

const ScientificCalculator = () => {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [history, setHistory] = useState([]);
  const [memory, setMemory] = useState(0);
  const [angleMode, setAngleMode] = useState('deg'); // deg or rad
  const [secondMode, setSecondMode] = useState(false);

  const factorial = (n) => {
    if (n < 0 || n !== Math.floor(n)) return NaN;
    if (n > 170) return Infinity;
    let r = 1;
    for (let i = 2; i <= n; i++) r *= i;
    return r;
  };

  const toRad = (deg) => angleMode === 'deg' ? (deg * Math.PI / 180) : deg;
  const fromRad = (rad) => angleMode === 'deg' ? (rad * 180 / Math.PI) : rad;

  const evaluate = (expr) => {
    try {
      // Replace symbols
      let jsExpr = expr
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/−/g, '-')
        .replace(/π/g, 'Math.PI')
        .replace(/(?<![a-zA-Z])e(?![a-zA-Z])/g, 'Math.E')
        .replace(/\^/g, '**');

      // Handle trig functions with angle conversion
      jsExpr = jsExpr.replace(/sin\(/g, `Math.sin((${angleMode === 'deg' ? 'Math.PI/180*' : ''}`);
      jsExpr = jsExpr.replace(/cos\(/g, `Math.cos((${angleMode === 'deg' ? 'Math.PI/180*' : ''}`);
      jsExpr = jsExpr.replace(/tan\(/g, `Math.tan((${angleMode === 'deg' ? 'Math.PI/180*' : ''}`);
      jsExpr = jsExpr.replace(/asin\(/g, `(${angleMode === 'deg' ? '180/Math.PI*' : ''}Math.asin(`);
      jsExpr = jsExpr.replace(/acos\(/g, `(${angleMode === 'deg' ? '180/Math.PI*' : ''}Math.acos(`);
      jsExpr = jsExpr.replace(/atan\(/g, `(${angleMode === 'deg' ? '180/Math.PI*' : ''}Math.atan(`);

      jsExpr = jsExpr.replace(/log\(/g, 'Math.log10(');
      jsExpr = jsExpr.replace(/ln\(/g, 'Math.log(');
      jsExpr = jsExpr.replace(/sqrt\(/g, 'Math.sqrt(');
      jsExpr = jsExpr.replace(/exp\(/g, 'Math.exp(');
      jsExpr = jsExpr.replace(/abs\(/g, 'Math.abs(');

      // Factorial: replace n! with factorial(n)
      jsExpr = jsExpr.replace(/(\d+)!/g, 'factorial($1)');

      // eslint-disable-next-line no-new-func
      const result = new Function('factorial', `return ${jsExpr};`)(factorial);
      if (!isFinite(result)) return 'Error';
      return Number(result.toPrecision(12)).toString();
    } catch {
      return 'Error';
    }
  };

  const append = (val) => {
    if (display === '0' || display === 'Error') {
      setDisplay(val);
      setExpression(val);
    } else {
      setDisplay(display + val);
      setExpression(expression + val);
    }
  };

  const clear = () => {
    setDisplay('0');
    setExpression('');
  };

  const clearEntry = () => {
    if (display.length > 1) {
      const newDisplay = display.slice(0, -1);
      setDisplay(newDisplay);
      setExpression(expression.slice(0, -1));
    } else {
      setDisplay('0');
      setExpression('');
    }
  };

  const calculate = () => {
    if (!expression) return;
    const result = evaluate(expression);
    if (result !== 'Error') {
      setHistory(prev => [{ expr: expression, result }, ...prev.slice(0, 9)]);
    }
    setDisplay(result);
    setExpression(result === 'Error' ? '' : result);
  };

  const applyFunction = (fn) => {
    if (display === '0' || display === 'Error') {
      setDisplay(fn + '(');
      setExpression(fn + '(');
    } else {
      setDisplay(display + fn + '(');
      setExpression(expression + fn + '(');
    }
  };

  const handleKey = (e) => {
    const key = e.key;
    if (/[0-9]/.test(key)) append(key);
    else if (key === '.') append('.');
    else if (key === '+') append('+');
    else if (key === '-') append('-');
    else if (key === '*') append('*');
    else if (key === '/') { e.preventDefault(); append('/'); }
    else if (key === '(') append('(');
    else if (key === ')') append(')');
    else if (key === 'Enter' || key === '=') { e.preventDefault(); calculate(); }
    else if (key === 'Backspace') clearEntry();
    else if (key === 'Escape') clear();
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [display, expression]);

  // Memory operations
  const memStore = () => setMemory(parseFloat(display) || 0);
  const memRecall = () => append(memory.toString());
  const memClear = () => setMemory(0);
  const memAdd = () => setMemory(memory + (parseFloat(display) || 0));
  const memSub = () => setMemory(memory - (parseFloat(display) || 0));

  const btnStyle = (variant = 'default') => {
    const base = {
      padding: '14px 0',
      border: 'none',
      borderRadius: '8px',
      fontSize: '15px',
      fontWeight: 600,
      cursor: 'pointer',
      transition: 'background 0.15s',
    };
    if (variant === 'op') return { ...base, background: '#6b7280', color: '#fff' };
    if (variant === 'fn') return { ...base, background: '#e5e7eb', color: '#374151', fontSize: '13px' };
    if (variant === 'eq') return { ...base, background: '#4b5563', color: '#fff' };
    if (variant === 'clear') return { ...base, background: '#fef2f2', color: '#ef4444' };
    if (variant === 'mem') return { ...base, background: '#f0f9ff', color: '#0369a1', fontSize: '12px' };
    return { ...base, background: '#f9fafb', color: '#111827' };
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Scientific Calculator</h2>
        <p className="calculator-description">Full-featured calculator with trig, log, and memory functions</p>
      </div>

      <div className="calculator-body">
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '14px', padding: '20px', maxWidth: '500px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
          {/* Display */}
          <div style={{
            background: '#1f2937',
            color: '#fff',
            padding: '20px 16px',
            borderRadius: '10px',
            marginBottom: '12px',
            textAlign: 'right',
            fontFamily: "'SF Mono', 'Monaco', monospace"
          }}>
            <div style={{ fontSize: '12px', color: '#9ca3af', minHeight: '14px', wordBreak: 'break-all' }}>
              {expression}
            </div>
            <div style={{ fontSize: '32px', fontWeight: 700, marginTop: '4px', wordBreak: 'break-all' }}>
              {display}
            </div>
          </div>

          {/* Mode Toggle Row */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', gap: '8px' }}>
            <div style={{ display: 'inline-flex', border: '1px solid #e5e7eb', borderRadius: '8px', overflow: 'hidden' }}>
              <button onClick={() => setAngleMode('deg')} style={{ padding: '6px 14px', border: 'none', background: angleMode === 'deg' ? '#4b5563' : 'transparent', color: angleMode === 'deg' ? '#fff' : '#6b7280', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}>DEG</button>
              <button onClick={() => setAngleMode('rad')} style={{ padding: '6px 14px', border: 'none', background: angleMode === 'rad' ? '#4b5563' : 'transparent', color: angleMode === 'rad' ? '#fff' : '#6b7280', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}>RAD</button>
            </div>
            <button onClick={() => setSecondMode(!secondMode)} style={{ padding: '6px 14px', border: '1px solid #e5e7eb', borderRadius: '8px', background: secondMode ? '#4b5563' : '#f9fafb', color: secondMode ? '#fff' : '#6b7280', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}>2nd</button>
            <div style={{ fontSize: '11px', color: '#9ca3af' }}>M: {memory}</div>
          </div>

          {/* Memory Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '6px', marginBottom: '8px' }}>
            <button onClick={memClear} style={btnStyle('mem')}>MC</button>
            <button onClick={memRecall} style={btnStyle('mem')}>MR</button>
            <button onClick={memAdd} style={btnStyle('mem')}>M+</button>
            <button onClick={memSub} style={btnStyle('mem')}>M-</button>
            <button onClick={memStore} style={btnStyle('mem')}>MS</button>
          </div>

          {/* Functions Row 1 */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '6px', marginBottom: '6px' }}>
            <button onClick={() => applyFunction(secondMode ? 'asin' : 'sin')} style={btnStyle('fn')}>{secondMode ? 'asin' : 'sin'}</button>
            <button onClick={() => applyFunction(secondMode ? 'acos' : 'cos')} style={btnStyle('fn')}>{secondMode ? 'acos' : 'cos'}</button>
            <button onClick={() => applyFunction(secondMode ? 'atan' : 'tan')} style={btnStyle('fn')}>{secondMode ? 'atan' : 'tan'}</button>
            <button onClick={() => applyFunction('log')} style={btnStyle('fn')}>log</button>
            <button onClick={() => applyFunction('ln')} style={btnStyle('fn')}>ln</button>
          </div>

          {/* Functions Row 2 */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '6px', marginBottom: '6px' }}>
            <button onClick={() => append('^')} style={btnStyle('fn')}>x^y</button>
            <button onClick={() => append('^2')} style={btnStyle('fn')}>x²</button>
            <button onClick={() => applyFunction('sqrt')} style={btnStyle('fn')}>√</button>
            <button onClick={() => applyFunction('exp')} style={btnStyle('fn')}>eˣ</button>
            <button onClick={() => append('!')} style={btnStyle('fn')}>n!</button>
          </div>

          {/* Functions Row 3 */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '6px', marginBottom: '6px' }}>
            <button onClick={() => append('π')} style={btnStyle('fn')}>π</button>
            <button onClick={() => append('e')} style={btnStyle('fn')}>e</button>
            <button onClick={() => append('(')} style={btnStyle('fn')}>(</button>
            <button onClick={() => append(')')} style={btnStyle('fn')}>)</button>
            <button onClick={() => applyFunction('abs')} style={btnStyle('fn')}>|x|</button>
          </div>

          {/* Number Pad */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
            <button onClick={clear} style={btnStyle('clear')}>C</button>
            <button onClick={clearEntry} style={btnStyle('clear')}>CE</button>
            <button onClick={() => append('%')} style={btnStyle('op')}>%</button>
            <button onClick={() => append('÷')} style={btnStyle('op')}>÷</button>

            <button onClick={() => append('7')} style={btnStyle()}>7</button>
            <button onClick={() => append('8')} style={btnStyle()}>8</button>
            <button onClick={() => append('9')} style={btnStyle()}>9</button>
            <button onClick={() => append('×')} style={btnStyle('op')}>×</button>

            <button onClick={() => append('4')} style={btnStyle()}>4</button>
            <button onClick={() => append('5')} style={btnStyle()}>5</button>
            <button onClick={() => append('6')} style={btnStyle()}>6</button>
            <button onClick={() => append('−')} style={btnStyle('op')}>−</button>

            <button onClick={() => append('1')} style={btnStyle()}>1</button>
            <button onClick={() => append('2')} style={btnStyle()}>2</button>
            <button onClick={() => append('3')} style={btnStyle()}>3</button>
            <button onClick={() => append('+')} style={btnStyle('op')}>+</button>

            <button onClick={() => append('0')} style={{ ...btnStyle(), gridColumn: 'span 2' }}>0</button>
            <button onClick={() => append('.')} style={btnStyle()}>.</button>
            <button onClick={calculate} style={btnStyle('eq')}>=</button>
          </div>
        </div>

        {/* History */}
        {history.length > 0 && (
          <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px', maxWidth: '500px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#1f2937', margin: 0 }}>History</h3>
              <button onClick={() => setHistory([])} style={{ padding: '4px 10px', border: 'none', background: 'transparent', color: '#ef4444', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}>Clear</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '200px', overflowY: 'auto' }}>
              {history.map((h, i) => (
                <div
                  key={i}
                  onClick={() => { setDisplay(h.result); setExpression(h.result); }}
                  style={{
                    padding: '8px 12px',
                    background: '#f9fafb',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontFamily: "'SF Mono', monospace",
                    fontSize: '13px'
                  }}
                >
                  <div style={{ color: '#6b7280' }}>{h.expr} =</div>
                  <div style={{ color: '#111827', fontWeight: 700 }}>{h.result}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ScientificCalculator;
