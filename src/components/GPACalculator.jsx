import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const GPACalculator = () => {
  const [rows, setRows] = useState([
    { course: 'Course 1', credits: '3', grade: '8' },
    { course: 'Course 2', credits: '4', grade: '7' }
  ]);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const parsed = rows.map((r) => ({
      credits: parseFloat(r.credits) || 0,
      grade: parseFloat(r.grade) || 0
    }));
    const totalCredits = parsed.reduce((sum, r) => sum + r.credits, 0);
    if (totalCredits <= 0) {
      setResult(null);
      return;
    }
    const weighted = parsed.reduce((sum, r) => sum + r.credits * r.grade, 0);
    const gpa = weighted / totalCredits;
    setResult({ gpa, totalCredits });
  }, [rows]);

  const updateRow = (index, key, value) => {
    setRows((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [key]: value };
      return next;
    });
  };

  const addRow = () => setRows((prev) => [...prev, { course: '', credits: '0', grade: '0' }]);
  const removeRow = (index) => setRows((prev) => prev.filter((_, i) => i !== index));

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>GPA / CGPA Calculator</h2>
        <p className="calculator-description">Weighted average of grade points</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-table header">
            <span>Course</span>
            <span>Credits</span>
            <span>Grade</span>
            <span />
          </div>
          {rows.map((row, idx) => (
            <div key={idx} className="edu-table">
              <input className="calculator-input" value={row.course} onChange={(e) => updateRow(idx, 'course', e.target.value)} />
              <input className="calculator-input" type="number" value={row.credits} onChange={(e) => updateRow(idx, 'credits', e.target.value)} />
              <input className="calculator-input" type="number" value={row.grade} onChange={(e) => updateRow(idx, 'grade', e.target.value)} />
              <button type="button" onClick={() => removeRow(idx)}>Remove</button>
            </div>
          ))}
          <button className="edu-action" type="button" onClick={addRow}>+ Add Course</button>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">GPA / CGPA</div>
              <div className="result-value primary-value">{result.gpa.toFixed(2)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Total Credits</div>
              <div className="result-value">{result.totalCredits}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GPACalculator;
