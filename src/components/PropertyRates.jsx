import { useEffect, useState } from 'react';
import { propertyBenchmarks, propertyBenchmarkQuarter, propertyBenchmarkSource } from '../data/propertyBenchmarks';
import { propertyPinAssets } from '../data/propertyPins';
import { formatIndianCurrency, formatIndianNumber } from '../utils/numberFormat';
import { canSaveOfflineTool, isOfflineToolSaved, saveOfflineTool } from '../utils/offlineTool';
import LocalityRentIndex from './LocalityRentIndex';
import CityRentSnapshots from './CityRentSnapshots';
import PropertyListingComparison from './PropertyListingComparison';
import './EducationCalculator.css';
import './PropertyRates.css';

const tool = 'property-rates';
const cities = Object.keys(propertyBenchmarks);

export default function PropertyRates() {
  const [city, setCity] = useState('Mumbai');
  const [area, setArea] = useState('');
  const [offline, setOffline] = useState('ready');
  const carpetArea = Number(area);
  const rate = propertyBenchmarks[city];
  const estimate = carpetArea * rate;
  const hasEstimate = estimate > 0 && Number.isFinite(estimate);

  useEffect(() => {
    if (!canSaveOfflineTool) return;
    let active = true;
    isOfflineToolSaved(tool, propertyPinAssets).then((saved) => {
      if (active && saved) setOffline('saved');
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  async function saveOffline() {
    setOffline('saving');
    try {
      await saveOfflineTool(tool, propertyPinAssets);
      setOffline('saved');
    } catch {
      setOffline('error');
    }
  }

  return (
    <div className="edu-calculator property-rates">
      <div className="calculator-header">
        <h2>Indian Property Rates</h2>
        <p className="calculator-description">Compare city benchmarks and asking prices for buying or renting.</p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs property-rates-inputs">
          <div className="input-group">
            <label htmlFor="property-rates-city">City</label>
            <select id="property-rates-city" value={city} onChange={(event) => setCity(event.target.value)}>
              {cities.map((name) => <option key={name}>{name}</option>)}
            </select>
          </div>
          <div className="input-group">
            <label htmlFor="property-rates-area">Carpet area (sq ft)</label>
            <input id="property-rates-area" type="number" inputMode="decimal" min="0" step="any"
              placeholder="e.g. 750" value={area} onChange={(event) => setArea(event.target.value)} />
          </div>
        </div>

        <section className="result-card property-rates-result" aria-live="polite">
          <h3>{city} city benchmark</h3>
          <p className="property-rates-amount">{formatIndianCurrency(rate)} <span>/ sq ft of carpet area</span></p>
          {hasEstimate && (
            <p className="property-rates-total">Estimated benchmark for {formatIndianNumber(carpetArea, { maximumFractionDigits: 6 })} sq ft <strong>{formatIndianCurrency(estimate)}</strong></p>
          )}
          {area !== '' && !hasEstimate && <p>Enter a valid carpet area greater than zero.</p>}
          <p>Rounded lender-assessed values for the quarter ended {propertyBenchmarkQuarter}. Locality and building prices can vary.</p>
        </section>

        <LocalityRentIndex />

        <CityRentSnapshots />

        <PropertyListingComparison city={city} />

        <details className="result-card property-rates-comparison">
          <summary>Compare all {cities.length} cities</summary>
          <table>
            <thead>
              <tr><th scope="col">City</th><th scope="col">₹ per sq ft</th></tr>
            </thead>
            <tbody>
              {cities.map((name) => <tr key={name}><th scope="row">{name}</th><td>{formatIndianCurrency(propertyBenchmarks[name])}</td></tr>)}
            </tbody>
          </table>
        </details>

        <div className="property-rates-source">
          <a href={propertyBenchmarkSource} target="_blank" rel="noreferrer">Source: NHB RESIDEX assessment prices</a>
          {canSaveOfflineTool && (
            <button className="edu-action" type="button" onClick={saveOffline} disabled={offline === 'saving' || offline === 'saved'}>
              {offline === 'saved' ? 'Saved offline' : offline === 'saving' ? 'Saving…' : 'Save for offline use'}
            </button>
          )}
        </div>
        {offline === 'error' && <p role="alert">Could not save for offline use. Reconnect and try again.</p>}
      </div>
    </div>
  );
}
