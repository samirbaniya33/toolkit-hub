import { useState, useEffect } from 'react';
import './UnitConverter.css';

const UnitConverter = ({ conversionKey, conversionInfo, converter }) => {
  const [inputValue, setInputValue] = useState('');
  const [result, setResult] = useState(null);

  // Real-time conversion as user types
  useEffect(() => {
    if (inputValue && inputValue.trim() !== '') {
      const value = parseFloat(inputValue);
      if (!isNaN(value)) {
        try {
          const conversionResult = converter(value);
          setResult(conversionResult);
        } catch (error) {
          setResult(null);
        }
      } else {
        setResult(null);
      }
    } else {
      setResult(null);
    }
  }, [inputValue, converter]);

  return (
    <div className="unit-converter">
      <div className="unit-converter-header">
        <h2>{conversionInfo.label}</h2>
        <p className="conversion-description">
          Convert {conversionInfo.inputLabel} to {conversionInfo.outputLabel}
        </p>
      </div>

      <div className="unit-converter-body">
        {/* Input Section */}
        <div className="unit-input-section">
          <label className="unit-label">Enter value</label>
          <div className="unit-input-wrapper">
            <input
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="0"
              className="unit-input"
              autoFocus
            />
            <span className="unit-suffix">{conversionInfo.inputLabel}</span>
          </div>
        </div>

        {/* Equals Sign */}
        <div className="equals-sign-vertical">=</div>

        {/* Output Section */}
        <div className="unit-input-section">
          <label className="unit-label">Result</label>
          <div className="unit-input-wrapper unit-result-wrapper">
            <span className="unit-result-value">
              {result ? (
                typeof result.outputValue === 'number'
                  ? result.outputValue.toLocaleString('en-US', {
                      maximumFractionDigits: 8,
                      minimumFractionDigits: 0
                    })
                  : result.outputValue
              ) : '—'}
            </span>
            <span className="unit-suffix">{conversionInfo.outputLabel}</span>
          </div>
        </div>
      </div>

      {/* Additional Info */}
      {result && (
        <div className="conversion-info">
          <div className="info-badge">{conversionInfo.category}</div>
          <div className="formula-display">
            {inputValue} {conversionInfo.inputLabel} = {' '}
            {typeof result.outputValue === 'number'
              ? result.outputValue.toFixed(6)
              : result.outputValue
            } {conversionInfo.outputLabel}
          </div>
        </div>
      )}

      {/* Quick Examples */}
      <div className="quick-examples">
        <p className="examples-title">Quick examples:</p>
        <div className="examples-grid">
          {getQuickExamples(conversionInfo).map((example, idx) => (
            <button
              key={idx}
              className="example-button"
              onClick={() => setInputValue(example.toString())}
            >
              {example}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// Helper function to generate quick example values
const getQuickExamples = (conversionInfo) => {
  const category = conversionInfo.category;

  switch (category) {
    case 'Length':
      return [1, 10, 100, 1000];
    case 'Weight':
      return [1, 10, 50, 100];
    case 'Temperature':
      return [0, 25, 37, 100];
    case 'Area':
      return [1, 10, 100, 1000];
    case 'Volume':
      return [1, 5, 10, 100];
    case 'Speed':
      return [10, 50, 100, 120];
    case 'Time':
      return [60, 120, 300, 3600];
    case 'Data':
      return [1024, 2048, 4096, 8192];
    case 'Energy':
      return [100, 500, 1000, 5000];
    case 'Pressure':
      return [1, 10, 100, 1000];
    default:
      return [1, 10, 100, 1000];
  }
};

export default UnitConverter;
