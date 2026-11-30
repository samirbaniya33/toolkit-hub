import { useEffect, useState } from 'react';
import './SalaryTakeHomeCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const SalaryTakeHomeCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [annualGross, setAnnualGross] = useState(formatIndianNumberInput('1200000'));
  const [salaryType, setSalaryType] = useState('gross'); // gross | ctc
  const [basicPercent, setBasicPercent] = useState('40');
  const [employeePfPercent, setEmployeePfPercent] = useState('12');
  const [employerPfPercent, setEmployerPfPercent] = useState('12');
  const [enableEsi, setEnableEsi] = useState(false);
  const [employeeEsiPercent, setEmployeeEsiPercent] = useState('0.75');
  const [employerEsiPercent, setEmployerEsiPercent] = useState('3.25');
  const [esiThreshold, setEsiThreshold] = useState(formatIndianNumberInput('21000'));
  const [regime, setRegime] = useState('new');
  const [section80C, setSection80C] = useState('0');
  const [section80D, setSection80D] = useState('0');
  const [nps, setNps] = useState('0');
  const [country, setCountry] = useState('India');
  const [state, setState] = useState('Maharashtra');
  const [usePtOverride, setUsePtOverride] = useState(false);
  const [ptOverride, setPtOverride] = useState('0');
  const [result, setResult] = useState(null);

  const professionalTaxByState = {
    Maharashtra: 2500,
    Karnataka: 2400,
    TamilNadu: 2400,
    WestBengal: 2400,
    Telangana: 2400,
    Kerala: 2500,
    Delhi: 0,
    Gujarat: 0,
    Other: 0
  };

  useEffect(() => {
    const grossInput = parseFormattedNumber(annualGross);
    const basicPct = parseFormattedNumber(basicPercent);
    const pfPct = parseFormattedNumber(employeePfPercent);
    const employerPfPct = parseFormattedNumber(employerPfPercent);
    const d80c = parseFormattedNumber(section80C) || 0;
    const d80d = parseFormattedNumber(section80D) || 0;
    const npsVal = parseFormattedNumber(nps) || 0;
    const esiEmp = parseFormattedNumber(employeeEsiPercent);
    const esiEmpr = parseFormattedNumber(employerEsiPercent);
    const esiLimit = parseFormattedNumber(esiThreshold);

    if (grossInput > 0 && basicPct >= 0 && pfPct >= 0) {
      const grossAnnual = grossInput;
      const basic = (grossAnnual * basicPct) / 100;
      const employeePf = (basic * pfPct) / 100;
      const employerPf = (basic * (employerPfPct || 0)) / 100;
      const grossBaseForEsi = salaryType === 'ctc' ? grossAnnual - employerPf : grossAnnual;
      const grossMonthly = grossBaseForEsi / 12;

      const esiApplicable = enableEsi && grossMonthly <= (esiLimit || 0);
      const employeeEsi = esiApplicable ? (grossBaseForEsi * (esiEmp || 0)) / 100 : 0;
      const employerEsi = esiApplicable ? (grossBaseForEsi * (esiEmpr || 0)) / 100 : 0;

      const professionalTaxBase = professionalTaxByState[state] ?? 0;
      const professionalTax = usePtOverride ? (parseFormattedNumber(ptOverride) || 0) : professionalTaxBase;

      const grossForTax = salaryType === 'ctc'
        ? grossAnnual - employerPf - employerEsi
        : grossAnnual;

      const tax = calculateIncomeTax({
        gross: grossForTax,
        regime,
        section80C: d80c,
        section80D: d80d,
        nps: npsVal
      });

      const deductions = employeePf + employeeEsi + professionalTax + tax.totalTax;
      const takeHomeAnnual = grossForTax - deductions;
      const takeHomeMonthly = takeHomeAnnual / 12;

      setResult({
        gross: grossForTax,
        ctc: grossAnnual,
        basic,
        employeePf,
        employerPf,
        employeeEsi,
        employerEsi,
        esiApplicable,
        professionalTax,
        tax,
        deductions,
        takeHomeAnnual,
        takeHomeMonthly
      });
    } else {
      setResult(null);
    }
  }, [
    annualGross,
    salaryType,
    basicPercent,
    employeePfPercent,
    employerPfPercent,
    enableEsi,
    employeeEsiPercent,
    employerEsiPercent,
    esiThreshold,
    regime,
    section80C,
    section80D,
    nps,
    state,
    usePtOverride,
    ptOverride
  ]);

  const calculateIncomeTax = ({ gross, regime, section80C, section80D, nps }) => {
    let taxable = gross;
    let deductions = 0;

    if (regime === 'old') {
      const std = 50000;
      taxable -= std;
      deductions += std;
      const d80c = Math.min(section80C, 150000);
      const d80d = Math.min(section80D, 25000);
      const dNps = Math.min(nps, 50000);
      taxable -= d80c + d80d + dNps;
      deductions += d80c + d80d + dNps;
    } else {
      const std = 75000;
      taxable -= std;
      deductions += std;
    }

    taxable = Math.max(0, taxable);
    let tax = 0;

    if (regime === 'new') {
      if (taxable <= 300000) {
        tax = 0;
      } else if (taxable <= 600000) {
        tax = (taxable - 300000) * 0.05;
      } else if (taxable <= 900000) {
        tax = 300000 * 0.05 + (taxable - 600000) * 0.1;
      } else if (taxable <= 1200000) {
        tax = 300000 * 0.05 + 300000 * 0.1 + (taxable - 900000) * 0.15;
      } else if (taxable <= 1500000) {
        tax = 300000 * 0.05 + 300000 * 0.1 + 300000 * 0.15 + (taxable - 1200000) * 0.2;
      } else {
        tax =
          300000 * 0.05 +
          300000 * 0.1 +
          300000 * 0.15 +
          300000 * 0.2 +
          (taxable - 1500000) * 0.3;
      }
    } else {
      if (taxable <= 250000) {
        tax = 0;
      } else if (taxable <= 500000) {
        tax = (taxable - 250000) * 0.05;
      } else if (taxable <= 1000000) {
        tax = 250000 * 0.05 + (taxable - 500000) * 0.2;
      } else {
        tax = 250000 * 0.05 + 500000 * 0.2 + (taxable - 1000000) * 0.3;
      }
    }

    const cess = tax * 0.04;
    const totalTax = tax + cess;

    return { taxable, deductions, tax, cess, totalTax };
  };

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  return (
    <div className="salary-takehome-calculator">
      <div className="calculator-header">
        <h2>Salary Take Home Calculator</h2>
        <p className="calculator-description">
          Estimate monthly in-hand salary after tax, PF, and professional tax
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="location-selector">
            <div className="location-row">
              <div className="location-field">
                <label className="input-label">Country</label>
                <select
                  className="location-select"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                >
                  <option value="India">India</option>
                </select>
              </div>
              <div className="location-field">
                <label className="input-label">State</label>
                <select
                  className="location-select"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                >
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="TamilNadu">Tamil Nadu</option>
                  <option value="Telangana">Telangana</option>
                  <option value="WestBengal">West Bengal</option>
                  <option value="Kerala">Kerala</option>
                  <option value="Delhi">Delhi</option>
                  <option value="Gujarat">Gujarat</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <div className="location-note">
              Professional tax varies by state; using defaults for the selected state.
            </div>
          </div>

          <div className="regime-selector-container">
            <label className="input-label">Tax Regime</label>
            <div className="regime-selector">
              <button
                className={`regime-btn ${regime === 'new' ? 'active' : ''}`}
                onClick={() => setRegime('new')}
              >
                New Regime
                <span className="regime-desc">Lower rates, no deductions</span>
              </button>
              <button
                className={`regime-btn ${regime === 'old' ? 'active' : ''}`}
                onClick={() => setRegime('old')}
              >
                Old Regime
                <span className="regime-desc">Higher rates, with deductions</span>
              </button>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Salary Type</label>
            <div className="input-wrapper">
              <select
                className="calculator-input"
                value={salaryType}
                onChange={(e) => setSalaryType(e.target.value)}
              >
                <option value="gross">Annual Gross</option>
                <option value="ctc">CTC (includes employer contributions)</option>
              </select>
            </div>
            <div className="input-hint">
              If CTC is selected, employer PF/ESI are subtracted to estimate gross.
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">
              {salaryType === 'ctc' ? 'Annual CTC' : 'Annual Gross Salary'}
            </label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={annualGross}
                onChange={(e) => setAnnualGross(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Basic Salary % of Gross</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={basicPercent}
                onChange={(e) => setBasicPercent(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
                step="1"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Employee PF % of Basic</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={employeePfPercent}
                onChange={(e) => setEmployeePfPercent(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
                step="1"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Employer PF % of Basic</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={employerPfPercent}
                onChange={(e) => setEmployerPfPercent(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
                step="1"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Enable ESI</label>
            <div className="toggle-row">
              <label className="toggle-pill">
                <input
                  type="checkbox"
                  checked={enableEsi}
                  onChange={(e) => setEnableEsi(e.target.checked)}
                />
                <span>Apply ESI if eligible</span>
              </label>
              <span className="toggle-hint">
                Applies when monthly gross ≤ {esiThreshold} (default).
              </span>
            </div>
          </div>

          {enableEsi && (
            <>
              <div className="input-group">
                <label className="input-label">ESI Eligibility Threshold (Monthly)</label>
                <div className="input-wrapper">
                  <span className="input-prefix">{currencySymbol}</span>
                  <input
                    type="text"
                    value={esiThreshold}
                    onChange={(e) => setEsiThreshold(formatIndianNumberInput(e.target.value))}
                    className="calculator-input"
                    min="0"
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Employee ESI %</label>
                <div className="input-wrapper">
                  <input
                    type="text"
                    value={employeeEsiPercent}
                    onChange={(e) => setEmployeeEsiPercent(formatIndianNumberInput(e.target.value))}
                    className="calculator-input"
                    min="0"
                    step="0.1"
                  />
                  <span className="input-suffix">%</span>
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Employer ESI %</label>
                <div className="input-wrapper">
                  <input
                    type="text"
                    value={employerEsiPercent}
                    onChange={(e) => setEmployerEsiPercent(formatIndianNumberInput(e.target.value))}
                    className="calculator-input"
                    min="0"
                    step="0.1"
                  />
                  <span className="input-suffix">%</span>
                </div>
              </div>
            </>
          )}

          <div className="input-group">
            <label className="input-label">Professional Tax Override</label>
            <div className="toggle-row">
              <label className="toggle-pill">
                <input
                  type="checkbox"
                  checked={usePtOverride}
                  onChange={(e) => setUsePtOverride(e.target.checked)}
                />
                <span>Use custom PT amount</span>
              </label>
              <span className="toggle-hint">
                Leave off to use default state rules.
              </span>
            </div>
          </div>

          {usePtOverride && (
            <div className="input-group">
              <label className="input-label">Professional Tax (Annual)</label>
              <div className="input-wrapper">
                <span className="input-prefix">{currencySymbol}</span>
                <input
                  type="text"
                  value={ptOverride}
                  onChange={(e) => setPtOverride(formatIndianNumberInput(e.target.value))}
                  className="calculator-input"
                  min="0"
                />
              </div>
            </div>
          )}


          {regime === 'old' && (
            <>
              <div className="input-group">
                <label className="input-label">Section 80C</label>
                <div className="input-wrapper">
                  <span className="input-prefix">{currencySymbol}</span>
                  <input
                    type="text"
                    value={section80C}
                    onChange={(e) => setSection80C(formatIndianNumberInput(e.target.value))}
                    className="calculator-input"
                    min="0"
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Section 80D</label>
                <div className="input-wrapper">
                  <span className="input-prefix">{currencySymbol}</span>
                  <input
                    type="text"
                    value={section80D}
                    onChange={(e) => setSection80D(formatIndianNumberInput(e.target.value))}
                    className="calculator-input"
                    min="0"
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">NPS (80CCD(1B))</label>
                <div className="input-wrapper">
                  <span className="input-prefix">{currencySymbol}</span>
                  <input
                    type="text"
                    value={nps}
                    onChange={(e) => setNps(formatIndianNumberInput(e.target.value))}
                    className="calculator-input"
                    min="0"
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Monthly Take Home</div>
              <div className="result-value primary-value">{formatCurrency(result.takeHomeMonthly)}</div>
            </div>
            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Gross (Tax Base)</div>
                <div className="result-value">{formatCurrency(result.gross)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Annual Take Home</div>
                <div className="result-value">{formatCurrency(result.takeHomeAnnual)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Income Tax</div>
                <div className="result-value">{formatCurrency(result.tax.totalTax)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Employee PF</div>
                <div className="result-value">{formatCurrency(result.employeePf)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Employer PF</div>
                <div className="result-value">{formatCurrency(result.employerPf)}</div>
              </div>
              {result.esiApplicable && (
                <>
                  <div className="result-card">
                    <div className="result-label">Employee ESI</div>
                    <div className="result-value">{formatCurrency(result.employeeEsi)}</div>
                  </div>
                  <div className="result-card">
                    <div className="result-label">Employer ESI</div>
                    <div className="result-value">{formatCurrency(result.employerEsi)}</div>
                  </div>
                </>
              )}
              <div className="result-card">
                <div className="result-label">Professional Tax</div>
                <div className="result-value">{formatCurrency(result.professionalTax)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Taxable Income</div>
                <div className="result-value">{formatCurrency(result.tax.taxable)}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SalaryTakeHomeCalculator;
