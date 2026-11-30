import { useState, useEffect } from 'react';
import './EducationCalculator.css';
import { useSettings } from '../contexts/SettingsContext';

const AlimonyCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [husbandIncome, setHusbandIncome] = useState('');
  const [wifeIncome, setWifeIncome] = useState('');
  const [marriageDuration, setMarriageDuration] = useState('');
  const [numberOfChildren, setNumberOfChildren] = useState('0');
  const [childCustody, setChildCustody] = useState('wife');
  const [maintenanceType, setMaintenanceType] = useState('interim');
  const [result, setResult] = useState(null);

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  useEffect(() => {
    calculateAlimony();
  }, [husbandIncome, wifeIncome, marriageDuration, numberOfChildren, childCustody, maintenanceType]);

  const calculateAlimony = () => {
    const hIncome = parseFloat(husbandIncome) || 0;
    const wIncome = parseFloat(wifeIncome) || 0;
    const years = parseFloat(marriageDuration) || 0;
    const children = parseInt(numberOfChildren) || 0;

    if (hIncome <= 0) {
      setResult(null);
      return;
    }

    // Net income difference
    const incomeDifference = hIncome - wIncome;

    // Base calculations based on Indian judicial precedents
    let monthlyMaintenance = 0;
    let childMaintenance = 0;
    let explanation = [];

    // Calculate spouse maintenance
    if (maintenanceType === 'interim') {
      // Interim maintenance under Section 125 CrPC or Section 24 HMA
      // Generally 20-25% of husband's gross income
      const basePercentage = wIncome > 0 ? 0.20 : 0.25;
      monthlyMaintenance = hIncome * basePercentage;

      // Adjust based on wife's income
      if (wIncome > 0) {
        monthlyMaintenance = Math.max(0, monthlyMaintenance - (wIncome * 0.5));
      }

      explanation.push(`Interim maintenance calculated at ${(basePercentage * 100).toFixed(0)}% of husband's income`);
      explanation.push(`Based on Section 125 CrPC / Section 24 HMA guidelines`);

    } else if (maintenanceType === 'permanent') {
      // Permanent alimony under Section 25 HMA
      // Generally 1/5 to 1/3 of husband's income based on marriage duration
      let basePercentage;

      if (years < 5) {
        basePercentage = 0.20; // 20% for short marriages
      } else if (years < 10) {
        basePercentage = 0.25; // 25% for medium duration
      } else if (years < 20) {
        basePercentage = 0.30; // 30% for long marriages
      } else {
        basePercentage = 0.33; // 33% for very long marriages
      }

      monthlyMaintenance = hIncome * basePercentage;

      // Adjust based on wife's earning capacity
      if (wIncome > 0) {
        const adjustmentFactor = Math.min(wIncome / hIncome, 0.5);
        monthlyMaintenance = monthlyMaintenance * (1 - adjustmentFactor);
      }

      explanation.push(`Permanent alimony at ${(basePercentage * 100).toFixed(0)}% based on ${years} years of marriage`);
      explanation.push(`Under Section 25 of Hindu Marriage Act, 1955`);
    }

    // Child maintenance calculation
    if (children > 0 && childCustody === 'wife') {
      // Generally 5-10% per child, capped at reasonable amount
      const perChildPercentage = 0.07; // 7% per child
      childMaintenance = hIncome * perChildPercentage * Math.min(children, 3);

      // Cap child maintenance at 25% of income
      childMaintenance = Math.min(childMaintenance, hIncome * 0.25);

      explanation.push(`Child maintenance: ${(perChildPercentage * 100).toFixed(0)}% per child (max 3 children considered)`);
    }

    // Total maintenance
    const totalMonthly = monthlyMaintenance + childMaintenance;

    // Cap total at 50% of husband's income (common judicial guideline)
    const cappedTotal = Math.min(totalMonthly, hIncome * 0.50);

    if (cappedTotal < totalMonthly) {
      explanation.push(`Total capped at 50% of husband's income as per judicial norms`);
    }

    // Lump sum calculation (for one-time settlement)
    // Generally calculated as monthly maintenance × 12 × remaining years or a multiplier
    const remainingYears = Math.max(15, 60 - years - 25); // Approximate years until retirement
    const lumpSum = cappedTotal * 12 * Math.min(remainingYears, 15);

    setResult({
      monthlySpouseMaintenance: monthlyMaintenance,
      monthlyChildMaintenance: childMaintenance,
      totalMonthly: cappedTotal,
      yearlyMaintenance: cappedTotal * 12,
      estimatedLumpSum: lumpSum,
      percentageOfIncome: ((cappedTotal / hIncome) * 100).toFixed(1),
      explanation,
      husbandIncome: hIncome,
      wifeIncome: wIncome,
      marriageYears: years,
      children,
      maintenanceType
    });
  };

  return (
    <div className="education-calculator">
      <div className="calculator-header">
        <h2>Alimony Calculator (India)</h2>
        <p className="calculator-description">
          Estimate maintenance/alimony based on Indian law guidelines
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          {/* Husband's Income */}
          <div className="input-group">
            <label className="input-label">Husband's Monthly Income</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="number"
                value={husbandIncome}
                onChange={(e) => setHusbandIncome(e.target.value)}
                placeholder="100000"
                className="calculator-input"
              />
            </div>
          </div>

          {/* Wife's Income */}
          <div className="input-group">
            <label className="input-label">Wife's Monthly Income (if any)</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="number"
                value={wifeIncome}
                onChange={(e) => setWifeIncome(e.target.value)}
                placeholder="0"
                className="calculator-input"
              />
            </div>
          </div>

          {/* Marriage Duration */}
          <div className="input-group">
            <label className="input-label">Marriage Duration</label>
            <div className="input-wrapper">
              <input
                type="number"
                value={marriageDuration}
                onChange={(e) => setMarriageDuration(e.target.value)}
                placeholder="10"
                className="calculator-input"
              />
              <span className="input-suffix">Years</span>
            </div>
          </div>

          {/* Maintenance Type */}
          <div className="input-group">
            <label className="input-label">Type of Maintenance</label>
            <div className="input-wrapper">
              <select
                value={maintenanceType}
                onChange={(e) => setMaintenanceType(e.target.value)}
                className="calculator-input"
              >
                <option value="interim">Interim Maintenance (During proceedings)</option>
                <option value="permanent">Permanent Alimony (Post divorce)</option>
              </select>
            </div>
          </div>

          {/* Number of Children */}
          <div className="input-group">
            <label className="input-label">Number of Children</label>
            <div className="input-wrapper">
              <select
                value={numberOfChildren}
                onChange={(e) => setNumberOfChildren(e.target.value)}
                className="calculator-input"
              >
                <option value="0">No Children</option>
                <option value="1">1 Child</option>
                <option value="2">2 Children</option>
                <option value="3">3 Children</option>
                <option value="4">4+ Children</option>
              </select>
            </div>
          </div>

          {/* Child Custody */}
          {numberOfChildren !== '0' && (
            <div className="input-group">
              <label className="input-label">Child Custody With</label>
              <div className="input-wrapper">
                <select
                  value={childCustody}
                  onChange={(e) => setChildCustody(e.target.value)}
                  className="calculator-input"
                >
                  <option value="wife">Wife</option>
                  <option value="husband">Husband</option>
                  <option value="shared">Shared Custody</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Estimated Monthly Maintenance</div>
              <div className="result-value primary-value">{formatCurrency(result.totalMonthly)}</div>
              <div className="result-meta">
                {result.percentageOfIncome}% of husband's income
              </div>
            </div>

            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Spouse Maintenance</div>
                <div className="result-value">{formatCurrency(result.monthlySpouseMaintenance)}</div>
                <div className="result-meta">Per month</div>
              </div>

              {result.children > 0 && (
                <div className="result-card">
                  <div className="result-label">Child Maintenance</div>
                  <div className="result-value">{formatCurrency(result.monthlyChildMaintenance)}</div>
                  <div className="result-meta">For {result.children} child(ren)</div>
                </div>
              )}

              <div className="result-card">
                <div className="result-label">Yearly Maintenance</div>
                <div className="result-value">{formatCurrency(result.yearlyMaintenance)}</div>
                <div className="result-meta">Annual total</div>
              </div>

              <div className="result-card">
                <div className="result-label">Estimated Lump Sum</div>
                <div className="result-value">{formatCurrency(result.estimatedLumpSum)}</div>
                <div className="result-meta">One-time settlement option</div>
              </div>
            </div>

            {/* Breakdown Section */}
            <div className="breakdown-section">
              <h3 className="breakdown-title">Calculation Basis</h3>
              <div style={{
                background: '#f8fafc',
                padding: '16px',
                borderRadius: '10px',
                fontSize: '14px',
                lineHeight: '1.8'
              }}>
                {result.explanation.map((exp, idx) => (
                  <div key={idx} style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '8px',
                    marginBottom: '8px'
                  }}>
                    <span style={{ color: '#4CAF50', fontWeight: 'bold' }}>•</span>
                    <span style={{ color: '#475569' }}>{exp}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Legal Disclaimer */}
            <div style={{
              marginTop: '20px',
              padding: '16px 20px',
              background: '#fef3c7',
              border: '1px solid #f59e0b',
              borderRadius: '10px',
              fontSize: '13px',
              color: '#92400e'
            }}>
              <strong>Important Disclaimer:</strong>
              <ul style={{ margin: '8px 0 0 0', paddingLeft: '20px', lineHeight: '1.6' }}>
                <li>This is an <strong>estimate only</strong> based on general judicial guidelines</li>
                <li>Actual alimony varies based on individual case circumstances</li>
                <li>Courts have full discretion in deciding maintenance amounts</li>
                <li>Factors like lifestyle, health, assets, and liabilities are also considered</li>
                <li>Please consult a qualified family law advocate for accurate advice</li>
              </ul>
            </div>

            {/* Legal Framework Info */}
            <div className="formula-section" style={{ marginTop: '20px' }}>
              <h3 className="formula-title">Applicable Laws in India</h3>
              <div className="formula-description">
                <div style={{ marginBottom: '12px' }}>
                  <strong>Section 125 CrPC:</strong> Maintenance for wife, children & parents (all religions)
                </div>
                <div style={{ marginBottom: '12px' }}>
                  <strong>Hindu Marriage Act, 1955:</strong>
                  <ul style={{ margin: '4px 0 0 20px' }}>
                    <li>Section 24: Interim maintenance during proceedings</li>
                    <li>Section 25: Permanent alimony after divorce</li>
                  </ul>
                </div>
                <div style={{ marginBottom: '12px' }}>
                  <strong>Special Marriage Act, 1954:</strong> Sections 36 & 37
                </div>
                <div>
                  <strong>Key Judgments:</strong> Rajnesh vs. Neha (2020) - Supreme Court guidelines on maintenance
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quick Examples */}
      <div className="quick-examples">
        <p className="examples-title">Quick Examples:</p>
        <div className="examples-grid">
          <button
            className="example-button"
            onClick={() => {
              setHusbandIncome('100000');
              setWifeIncome('0');
              setMarriageDuration('10');
              setNumberOfChildren('1');
              setMaintenanceType('interim');
            }}
          >
            ₹1L income, 10 yrs, 1 child
          </button>
          <button
            className="example-button"
            onClick={() => {
              setHusbandIncome('200000');
              setWifeIncome('50000');
              setMarriageDuration('15');
              setNumberOfChildren('2');
              setMaintenanceType('permanent');
            }}
          >
            ₹2L vs ₹50K, 15 yrs, 2 kids
          </button>
          <button
            className="example-button"
            onClick={() => {
              setHusbandIncome('500000');
              setWifeIncome('0');
              setMarriageDuration('5');
              setNumberOfChildren('0');
              setMaintenanceType('interim');
            }}
          >
            ₹5L income, 5 yrs, no kids
          </button>
          <button
            className="example-button"
            onClick={() => {
              setHusbandIncome('150000');
              setWifeIncome('30000');
              setMarriageDuration('20');
              setNumberOfChildren('2');
              setMaintenanceType('permanent');
            }}
          >
            ₹1.5L vs ₹30K, 20 yrs
          </button>
        </div>
      </div>
    </div>
  );
};

export default AlimonyCalculator;
