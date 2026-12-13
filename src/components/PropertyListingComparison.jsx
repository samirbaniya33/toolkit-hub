import { useState } from 'react';
import { formatIndianCurrency } from '../utils/numberFormat';

const portalAliases = {
  bengaluru: 'bangalore',
  mangaluru: 'mangalore',
  mysuru: 'mysore',
  gurugram: 'gurgaon',
  'chandigarh (tricity)': 'chandigarh',
  vizag: 'visakhapatnam',
};

function magicbricksListings(place, renting) {
  const name = place.toLowerCase();
  const slug = (portalAliases[name] ?? name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (!slug) return 'https://www.magicbricks.com/';
  return renting
    ? `https://www.magicbricks.com/flats-for-rent-in-${slug}-pppfr`
    : `https://www.magicbricks.com/flats-in-${slug}-for-sale-pppfs`;
}

function listingSummary(rows, renting) {
  const values = rows.flatMap(({ price, area }) => {
    const amount = Number(price);
    const size = renting ? 1 : Number(area);
    if (amount <= 0 || size <= 0) return [];
    const value = amount / size;
    return value > 0 && Number.isFinite(value) ? [value] : [];
  }).sort((a, b) => a - b);

  if (!values.length) return null;
  const middle = Math.floor(values.length / 2);
  return {
    count: values.length,
    median: values.length % 2 ? values[middle] : values[middle - 1] / 2 + values[middle] / 2,
    lowest: values[0],
    highest: values[values.length - 1],
  };
}

function emptyListing() {
  return { price: '', area: '' };
}

export default function PropertyListingComparison({ city }) {
  const [mode, setMode] = useState('sale');
  const [place, setPlace] = useState('');
  const [listings, setListings] = useState(() => ({
    sale: Array.from({ length: 3 }, emptyListing),
    rent: Array.from({ length: 3 }, emptyListing),
  }));
  const renting = mode === 'rent';
  const location = place.trim() || city;
  const rows = listings[mode];
  const summary = listingSummary(rows, renting);
  const unit = renting ? 'per month' : 'per sq ft';
  const hasIncomplete = rows.filter(({ price, area }) => price !== '' || (!renting && area !== '')).length > (summary?.count ?? 0);

  function updateRow(index, field, value) {
    setListings((current) => ({
      ...current,
      [mode]: current[mode].map((row, rowIndex) => rowIndex === index ? { ...row, [field]: value } : row),
    }));
  }

  function addRow() {
    setListings((current) => ({ ...current, [mode]: [...current[mode], emptyListing()] }));
  }

  return (
    <section className="result-card property-rates-listings" aria-labelledby="property-listings-title">
      <h3 id="property-listings-title">Market asking prices</h3>
      <div className="property-rates-listing-controls">
        <div className="input-group">
          <label htmlFor="property-listing-mode">Compare listings for</label>
          <select id="property-listing-mode" value={mode} onChange={(event) => setMode(event.target.value)}>
            <option value="sale">Buying</option>
            <option value="rent">Renting</option>
          </select>
        </div>
        <div className="input-group">
          <label htmlFor="property-listing-place">City or town</label>
          <input id="property-listing-place" type="text" value={place} placeholder={city} onChange={(event) => setPlace(event.target.value)} />
        </div>
      </div>

      <div className="property-rates-source">
        <a href={magicbricksListings(location, renting)} target="_blank" rel="noreferrer">Magicbricks listings in {location}</a>
        <a href="https://www.99acres.com/" target="_blank" rel="noreferrer">99acres</a>
        {renting && (
          <a href="https://property.magicbricks.com/microsite/research-insights/rental-index/index.html" target="_blank" rel="noreferrer">Rental market reports</a>
        )}
      </div>
      <p>Enter asking prices for similar homes in the same locality. {renting
        ? 'Compare the same number of bedrooms and furnishing level. Enter rent for one month.'
        : 'Use the same area type for every listing, such as carpet area.'}</p>

      {rows.map(({ price, area }, index) => (
        <fieldset className="property-rates-listing-row" key={index}>
          <legend>Listing {index + 1}</legend>
          <div className="input-group">
            <label htmlFor={`property-asking-price-${index}`}>{renting ? 'Monthly rent (₹)' : 'Asking price (₹)'}</label>
            <input id={`property-asking-price-${index}`} type="number" inputMode="decimal" min="0" step="any"
              value={price} onChange={(event) => updateRow(index, 'price', event.target.value)} />
          </div>
          {!renting && (
            <div className="input-group">
              <label htmlFor={`property-asking-area-${index}`}>Listed area (sq ft)</label>
              <input id={`property-asking-area-${index}`} type="number" inputMode="decimal" min="0" step="any"
                value={area} onChange={(event) => updateRow(index, 'area', event.target.value)} />
            </div>
          )}
        </fieldset>
      ))}
      <button className="edu-action" type="button" onClick={addRow}>Add listing</button>

      <div aria-live="polite">
        {hasIncomplete && <p>Complete each listing with positive values to include it in the comparison.</p>}
        {summary && (
          <div className="property-rates-listing-summary">
            <p><strong>{formatIndianCurrency(summary.median)} {unit}</strong> median asking price</p>
            {summary.count > 1 && (
              <p>Range {formatIndianCurrency(summary.lowest)} to {formatIndianCurrency(summary.highest)} {unit}</p>
            )}
            <p>Based on {summary.count} {summary.count === 1 ? 'listing' : 'listings'} you entered.</p>
          </div>
        )}
      </div>
    </section>
  );
}
