import { useMemo, useState } from 'react';
import './EducationCalculator.css';

const checkStrength = (password) => {
  let score = 0;
  const length = password.length;
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);

  if (length >= 8) score += 1;
  if (length >= 12) score += 1;
  if (hasLower && hasUpper) score += 1;
  if (hasNumber) score += 1;
  if (hasSymbol) score += 1;

  if (/^(.)\1+$/.test(password)) score = Math.max(0, score - 2);
  if (/password|123456|qwerty|letmein/i.test(password)) score = Math.max(0, score - 2);

  const label = score <= 1 ? 'Weak' : score <= 3 ? 'Medium' : 'Strong';
  const suggestions = [];
  if (length < 12) suggestions.push('Use at least 12 characters');
  if (!hasUpper) suggestions.push('Add uppercase letters');
  if (!hasLower) suggestions.push('Add lowercase letters');
  if (!hasNumber) suggestions.push('Add numbers');
  if (!hasSymbol) suggestions.push('Add symbols');

  return { score, label, suggestions };
};

const PasswordStrengthChecker = () => {
  const [password, setPassword] = useState('');

  const result = useMemo(() => checkStrength(password), [password]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Password Strength Checker</h2>
        <p className="calculator-description">Evaluate password strength</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Password</label>
            <div className="input-wrapper">
              <input className="calculator-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
          </div>
        </div>
        {password && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Strength</div>
              <div className="result-value primary-value">{result.label}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Score</div>
              <div className="result-value">{result.score} / 5</div>
            </div>
            {result.suggestions.length > 0 && (
              <div className="result-card">
                <div className="result-label">Suggestions</div>
                <div className="result-value">{result.suggestions.join(', ')}</div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PasswordStrengthChecker;
