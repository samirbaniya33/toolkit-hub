import { useState, useEffect } from 'react';
import './HealthInsuranceCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const HealthInsuranceCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [age, setAge] = useState('');
  const [familyMembers, setFamilyMembers] = useState('1');
  const [cityType, setCityType] = useState('metro'); // metro or tier2
  const [medicalHistory, setMedicalHistory] = useState('no'); // no, minor, major
  const [annualIncome, setAnnualIncome] = useState('');
  const [existingCoverage, setExistingCoverage] = useState('0');
  const [includeParents, setIncludeParents] = useState(false);
  const [parentAge, setParentAge] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (age && familyMembers && annualIncome) {
      const currentAge = parseFormattedNumber(age);
      const members = parseFormattedNumber(familyMembers);
      const income = parseFormattedNumber(annualIncome);
      const coverage = parseFormattedNumber(existingCoverage) || 0;
      const pAge = includeParents ? parseFormattedNumber(parentAge) : 0;

      if (!isNaN(currentAge) && !isNaN(members) && !isNaN(income) &&
          currentAge >= 18 && currentAge <= 80 && members > 0 && income > 0) {
        if (includeParents && (!pAge || pAge < 40 || pAge > 90)) {
          setResult(null);
          return;
        }
        calculateHealthInsurance(currentAge, members, cityType, medicalHistory,
                                  income, coverage, includeParents, pAge);
      } else {
        setResult(null);
      }
    } else {
      setResult(null);
    }
  }, [age, familyMembers, cityType, medicalHistory, annualIncome,
      existingCoverage, includeParents, parentAge]);

  const calculateHealthInsurance = (currentAge, members, city, history, income, coverage, hasParents, pAge) => {
    // Base coverage calculation
    // Recommended: 50% of annual income or ₹5L minimum, whichever is higher
    const incomeBasedCoverage = income * 0.5;
    const minimumCoverage = 500000;
    let baseCoverage = Math.max(incomeBasedCoverage, minimumCoverage);

    // Adjust for city type
    if (city === 'metro') {
      baseCoverage *= 1.5; // Metro cities have higher medical costs
    }

    // Adjust for age brackets
    if (currentAge >= 60) {
      baseCoverage *= 1.3; // Senior citizens need higher coverage
    } else if (currentAge >= 45) {
      baseCoverage *= 1.15;
    }

    // Adjust for family size
    const familyMultiplier = Math.min(1 + (members - 1) * 0.3, 2); // Cap at 2x
    baseCoverage *= familyMultiplier;

    // Adjust for medical history
    if (history === 'major') {
      baseCoverage *= 1.4; // Chronic conditions need higher coverage
    } else if (history === 'minor') {
      baseCoverage *= 1.15;
    }

    // Round to nearest lakh
    baseCoverage = Math.ceil(baseCoverage / 100000) * 100000;

    // Parent coverage (separate policy recommended)
    let parentCoverage = 0;
    let parentPremium = 0;
    if (hasParents && pAge) {
      if (pAge >= 60) {
        parentCoverage = 1000000; // ₹10L for senior citizens
        parentPremium = 35000; // Approximate annual premium for ₹10L
      } else {
        parentCoverage = 500000; // ₹5L for parents under 60
        parentPremium = 18000;
      }
    }

    // Calculate additional coverage needed
    const totalRecommended = baseCoverage + parentCoverage;
    const additionalNeeded = Math.max(0, totalRecommended - coverage);

    // Estimate premium (rough approximation)
    // Base: 1.5% of coverage for age < 35, increasing with age
    let premiumRate = 0.015;
    if (currentAge >= 60) {
      premiumRate = 0.045;
    } else if (currentAge >= 45) {
      premiumRate = 0.03;
    } else if (currentAge >= 35) {
      premiumRate = 0.022;
    }

    // Adjust for medical history
    if (history === 'major') {
      premiumRate *= 1.5;
    } else if (history === 'minor') {
      premiumRate *= 1.2;
    }

    const basePremium = baseCoverage * premiumRate;
    const totalAnnualPremium = basePremium + parentPremium;
    const monthlyPremium = totalAnnualPremium / 12;

    // Room rent limit (1% of sum insured)
    const roomRentLimit = baseCoverage * 0.01;

    // Critical illness recommendation (10% of base coverage)
    const criticalIllnessCoverage = baseCoverage * 0.1;

    setResult({
      error: false,
      age: currentAge,
      familyMembers: members,
      cityType: city,
      medicalHistory: history,
      annualIncome: income,
      recommendedCoverage: baseCoverage,
      parentCoverage,
      totalCoverage: totalRecommended,
      existingCoverage: coverage,
      additionalNeeded,
      estimatedAnnualPremium: totalAnnualPremium,
      estimatedMonthlyPremium: monthlyPremium,
      basePremium,
      parentPremium,
      roomRentLimit,
      criticalIllnessCoverage,
      includeParents: hasParents,
      parentAge: pAge,
      premiumAsPercentOfIncome: (totalAnnualPremium / income) * 100
    });
  };

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  const handleExampleClick = (ageVal, members, city, history, income, parents, pAge) => {
    setAge(ageVal.toString());
    setFamilyMembers(members.toString());
    setCityType(city);
    setMedicalHistory(history);
    setAnnualIncome(income.toString());
    setIncludeParents(parents);
    if (parents) {
      setParentAge(pAge.toString());
    }
  };

  return (
    <div className="health-insurance-calculator">
      <div className="calculator-header">
        <h2>Health Insurance Calculator</h2>
        <p className="calculator-description">
          Calculate the health insurance coverage your family needs
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Your Age</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={age}
                onChange={(e) => setAge(formatIndianNumberInput(e.target.value))}
                placeholder="35"
                className="calculator-input"
                min="18"
                max="80"
              />
              <span className="input-suffix">Years</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Family Members to Cover</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={familyMembers}
                onChange={(e) => setFamilyMembers(formatIndianNumberInput(e.target.value))}
                placeholder="4"
                className="calculator-input"
                min="1"
                max="10"
              />
              <span className="input-suffix">People</span>
            </div>
            <div className="input-hint">Include yourself, spouse, and children</div>
          </div>

          <div className="city-selector-container">
            <label className="input-label">City Type</label>
            <div className="city-selector">
              <button
                className={`city-btn ${cityType === 'metro' ? 'active' : ''}`}
                onClick={() => setCityType('metro')}
              >
                Metro City
                <span className="city-desc">Higher medical costs</span>
              </button>
              <button
                className={`city-btn ${cityType === 'tier2' ? 'active' : ''}`}
                onClick={() => setCityType('tier2')}
              >
                Tier 2/3 City
                <span className="city-desc">Lower medical costs</span>
              </button>
            </div>
          </div>

          <div className="medical-history-container">
            <label className="input-label">Medical History</label>
            <div className="medical-history-selector">
              <button
                className={`history-btn ${medicalHistory === 'no' ? 'active' : ''}`}
                onClick={() => setMedicalHistory('no')}
              >
                No Issues
              </button>
              <button
                className={`history-btn ${medicalHistory === 'minor' ? 'active' : ''}`}
                onClick={() => setMedicalHistory('minor')}
              >
                Minor Issues
              </button>
              <button
                className={`history-btn ${medicalHistory === 'major' ? 'active' : ''}`}
                onClick={() => setMedicalHistory('major')}
              >
                Chronic Conditions
              </button>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Annual Income</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={annualIncome}
                onChange={(e) => setAnnualIncome(formatIndianNumberInput(e.target.value))}
                placeholder="1200000"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Existing Health Insurance (Optional)</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={existingCoverage}
                onChange={(e) => setExistingCoverage(formatIndianNumberInput(e.target.value))}
                placeholder="0"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="parents-toggle-container">
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={includeParents}
                onChange={(e) => setIncludeParents(e.target.checked)}
                className="toggle-checkbox"
              />
              <span className="toggle-text">Include Parents Coverage</span>
            </label>
          </div>

          {includeParents && (
            <div className="input-group">
              <label className="input-label">Parent's Age (Oldest)</label>
              <div className="input-wrapper">
                <input
                  type="text"
                  value={parentAge}
                  onChange={(e) => setParentAge(formatIndianNumberInput(e.target.value))}
                  placeholder="65"
                  className="calculator-input"
                  min="40"
                  max="90"
                />
                <span className="input-suffix">Years</span>
              </div>
              <div className="input-hint">For both parents (separate policy recommended)</div>
            </div>
          )}
        </div>

        {result && !result.error && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Recommended Total Health Coverage</div>
              <div className="result-value primary-value">{formatCurrency(result.totalCoverage)}</div>
              <div className="coverage-badge">
                For {result.familyMembers} family members{result.includeParents ? ' + Parents' : ''}
              </div>
            </div>

            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Your Family Coverage</div>
                <div className="result-value family-value">{formatCurrency(result.recommendedCoverage)}</div>
                <div className="result-meta">Base policy</div>
              </div>

              {result.includeParents && result.parentCoverage > 0 && (
                <div className="result-card">
                  <div className="result-label">Parent Coverage</div>
                  <div className="result-value parent-value">{formatCurrency(result.parentCoverage)}</div>
                  <div className="result-meta">Separate policy recommended</div>
                </div>
              )}

              <div className="result-card">
                <div className="result-label">Additional Coverage Needed</div>
                <div className="result-value needed-value">{formatCurrency(result.additionalNeeded)}</div>
                <div className="result-meta">After existing coverage</div>
              </div>
            </div>

            <div className="breakdown-section">
              <h3 className="breakdown-title">Premium Estimate</h3>
              <div className="premium-details">
                <div className="premium-item">
                  <span className="premium-label">Family Coverage Premium</span>
                  <span className="premium-value">{formatCurrency(result.basePremium)}</span>
                </div>
                {result.includeParents && result.parentPremium > 0 && (
                  <div className="premium-item">
                    <span className="premium-label">Parent Coverage Premium</span>
                    <span className="premium-value">{formatCurrency(result.parentPremium)}</span>
                  </div>
                )}
                <div className="premium-item total">
                  <span className="premium-label">Total Annual Premium</span>
                  <span className="premium-value">{formatCurrency(result.estimatedAnnualPremium)}</span>
                </div>
                <div className="premium-item monthly">
                  <span className="premium-label">Monthly Premium (Approx)</span>
                  <span className="premium-value">{formatCurrency(result.estimatedMonthlyPremium)}</span>
                </div>
              </div>
            </div>

            <div className="breakdown-section">
              <h3 className="breakdown-title">Coverage Recommendations</h3>
              <div className="recommendations-grid">
                <div className="recommendation-item">
                  <div className="recommendation-icon"></div>
                  <div className="recommendation-label">Room Rent Limit</div>
                  <div className="recommendation-value">{formatCurrency(result.roomRentLimit)}/day</div>
                  <div className="recommendation-desc">1% of sum insured</div>
                </div>
                <div className="recommendation-item">
                  <div className="recommendation-icon"></div>
                  <div className="recommendation-label">Critical Illness Cover</div>
                  <div className="recommendation-value">{formatCurrency(result.criticalIllnessCoverage)}</div>
                  <div className="recommendation-desc">Additional rider recommended</div>
                </div>
                <div className="recommendation-item">
                  <div className="recommendation-icon"></div>
                  <div className="recommendation-label">Co-Payment</div>
                  <div className="recommendation-value">0%</div>
                  <div className="recommendation-desc">Avoid if possible</div>
                </div>
                <div className="recommendation-item">
                  <div className="recommendation-icon"></div>
                  <div className="recommendation-label">Waiting Period</div>
                  <div className="recommendation-value">2-4 Years</div>
                  <div className="recommendation-desc">For pre-existing conditions</div>
                </div>
              </div>
            </div>

            <div className="formula-section">
              <h3 className="formula-title">Your Health Insurance Summary</h3>
              <div className="summary-grid">
                <div className="summary-item">
                  <span className="summary-label">Your Age</span>
                  <span className="summary-value">{result.age} years</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Family Members</span>
                  <span className="summary-value">{result.familyMembers} people</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">City Type</span>
                  <span className="summary-value">{result.cityType === 'metro' ? 'Metro' : 'Tier 2/3'}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Medical History</span>
                  <span className="summary-value">
                    {result.medicalHistory === 'no' ? 'No Issues' :
                     result.medicalHistory === 'minor' ? 'Minor' : 'Chronic'}
                  </span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Annual Income</span>
                  <span className="summary-value">{formatCurrency(result.annualIncome)}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Premium as % of Income</span>
                  <span className="summary-value">{result.premiumAsPercentOfIncome.toFixed(2)}%</span>
                </div>
              </div>
            </div>

            <div className="formula-section">
              <h3 className="formula-title">Key Recommendations</h3>
              <div className="formula-description">
                <ul>
                  <li><strong>Individual vs Floater:</strong> Family floater for spouse and kids; separate for parents</li>
                  <li><strong>No Claim Bonus:</strong> Look for policies offering 50-100% increase in sum insured</li>
                  <li><strong>Room Rent:</strong> Choose policies without room rent restrictions or high limits</li>
                  <li><strong>Network Hospitals:</strong> Ensure your preferred hospitals are in the network</li>
                  <li><strong>Restoration Benefit:</strong> Sum insured restores if exhausted during policy year</li>
                  <li><strong>Pre and Post Hospitalization:</strong> Minimum 60-90 days before and after coverage</li>
                  <li><strong>Maternity Cover:</strong> If planning kids, ensure 24-36 month waiting period</li>
                  <li><strong>Daycare Procedures:</strong> Coverage for treatments not requiring 24hr hospitalization</li>
                </ul>
                <div className="formula-note">
                  <strong>Note:</strong> Premium estimates are approximate and vary significantly based on insurer, specific plan features, exact age, medical underwriting, and claim history. Always compare quotes from multiple insurers. Consider portability if switching from an existing policy to retain waiting period benefits.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => handleExampleClick(30, 2, 'metro', 'no', 1200000, false, 0)}>
            Age 30, Couple, Metro
          </button>
          <button className="example-button" onClick={() => handleExampleClick(35, 4, 'metro', 'minor', 1500000, true, 65)}>
            Age 35, Family of 4 + Parents
          </button>
          <button className="example-button" onClick={() => handleExampleClick(28, 1, 'tier2', 'no', 800000, false, 0)}>
            Age 28, Single, Tier 2
          </button>
          <button className="example-button" onClick={() => handleExampleClick(45, 3, 'metro', 'major', 2000000, true, 70)}>
            Age 45, Family + Seniors
          </button>
        </div>
      </div>
    </div>
  );
};

export default HealthInsuranceCalculator;
