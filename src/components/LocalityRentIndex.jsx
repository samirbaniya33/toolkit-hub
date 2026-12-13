import { useEffect, useState } from 'react';
import bengaluruRentIndex from '../data/bengaluruRentIndex.json';
import ghoslaRentIndex from '../data/ghoslaRentIndex.json';
import { localityRentSnapshots, localitySaleSnapshots } from '../data/localityPropertySnapshots';
import { lookUpPropertyPin, propertyPinLicense, propertyPinSource } from '../data/propertyPins';
import { formatIndianCurrency, formatIndianNumber } from '../utils/numberFormat';

// These post-office matches help find a locality. The estimates describe the locality.
const pinsByCity = {
  Bengaluru: {
    Banashankari: ['560050', '560070', '560085'],
    Bellandur: ['560103'],
    'Electronic City': ['560100'],
    'HSR Layout': ['560102'],
    Halasuru: ['560008'],
    Hebbal: ['560024'],
    Indiranagar: ['560008', '560038'],
    'JP Nagar': ['560076', '560078'],
    Koramangala: ['560034', '560095'],
    Kundalahalli: ['560037'],
    Marathahalli: ['560037'],
    'RT Nagar': ['560032'],
    Varthur: ['560087'],
    Whitefield: ['560066'],
    Yelahanka: ['560064'],
  },
  Chandigarh: { 'Sector 20A': ['160020'], 'Sector 22B': ['160022'], 'Sector 35D': ['160022'] },
  Hyderabad: { Gachibowli: ['500032'] },
  Indore: { Nipania: ['452010'] },
  Kochi: { Edappally: ['682024'], Kadavanthra: ['682020'] },
  'Mumbai region': {
    'Andheri East': ['400069'],
    'Andheri West': ['400053'],
    'Bandra East': ['400051'],
    'Bandra West': ['400050'],
    'Bhandup West': ['400078'],
    'Borivali East': ['400066'],
    'Borivali West': ['400092'],
    Chembur: ['400071'],
    'Ghatkopar West': ['400086'],
    'Goregaon East': ['400063'],
    'Jogeshwari East': ['400060'],
    Kalwa: ['400605'],
    'Kandivali East': ['400101'],
    'Kandivali West': ['400067'],
    'Malad East': ['400097'],
    'Mulund East': ['400081'],
    'Mulund West': ['400080'],
    Powai: ['400076'],
  },
  Pune: { Aundh: ['411007'], Hinjawadi: ['411057'], Hinjewadi: ['411057'] },
  Surat: { 'Pal / Palanpur': ['395009'] },
};

const postalDistricts = {
  Bengaluru: ['bengaluruurban', 'bangalore'],
  Chandigarh: ['chandigarh'],
  Gurugram: ['gurugram', 'gurgaon'],
  Hyderabad: ['hyderabad', 'medchalmalkajgiri', 'rangareddy'],
  Indore: ['indore'],
  Kochi: ['ernakulam'],
  'Mumbai region': ['mumbai', 'mumbaisuburban', 'thane', 'palghar', 'raigad'],
  Noida: ['gautambuddhanagar'],
  Pune: ['pune'],
  Surat: ['surat'],
  Thiruvananthapuram: ['thiruvananthapuram'],
};

const cityAliases = {
  Bengaluru: 'Bangalore',
  Gurugram: 'Gurgaon',
  Kochi: 'Cochin Ernakulam',
  Thiruvananthapuram: 'Trivandrum',
};

const dateFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'long', timeZone: 'UTC' });
const datasets = [
  {
    ...bengaluruRentIndex,
    cities: { Bengaluru: bengaluruRentIndex.areas },
    range: { label: 'Middle 50%', low: 'p25', high: 'p75' },
    basis: 'Active rental listings',
  },
  {
    ...ghoslaRentIndex,
    range: { label: 'Middle 80%', low: 'p10', high: 'p90' },
    basis: 'Deduplicated owner listings',
  },
];

function normalize(value) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

const locationsByKey = new Map();

function getPlace(city, area) {
  const areaKey = normalize(area);
  const id = `${city}/${areaKey}`;
  if (!locationsByKey.has(id)) {
    locationsByKey.set(id, {
      id, city, area, areaKey,
      searchText: normalize(`${area} ${city} ${cityAliases[city] ?? ''}`),
      pins: pinsByCity[city]?.[area] ?? [],
      snapshots: [],
    });
  }
  return locationsByKey.get(id);
}

for (const dataset of datasets) {
  for (const [city, areas] of Object.entries(dataset.cities)) {
    for (const [area, rows] of Object.entries(areas)) {
      getPlace(city, area).snapshots.push({
        rows,
        source: dataset.source,
        date: dateFormat.format(new Date(dataset.asOf)),
        range: dataset.range,
        basis: dataset.basis,
      });
    }
  }
}

for (const snapshot of localityRentSnapshots) {
  getPlace(snapshot.city, snapshot.area).snapshots.push(snapshot);
}
for (const snapshot of localitySaleSnapshots) {
  getPlace(snapshot.city, snapshot.area).sale = snapshot;
}

const places = [...locationsByKey.values()]
  .sort((a, b) => a.city.localeCompare(b.city) || a.area.localeCompare(b.area));
const cities = [...new Set(places.map(({ city }) => city))];
const rentPlaces = places.filter(({ snapshots }) => snapshots.length);
const rentCityCount = new Set(rentPlaces.map(({ city }) => city)).size;
const salePlaceCount = places.filter(({ sale }) => sale).length;

function matchesPostalOffice(place, [office, district, state]) {
  const inRegion = place.city === 'Delhi'
    ? normalize(state) === 'delhi'
    : postalDistricts[place.city]?.includes(normalize(district));
  if (!inRegion) return false;

  const locality = office
    .replace(/\s+(?:[BSH]\.?O\.?)(?=\s|\(|$)/gi, '')
    .replace(/^sec\s+(?=\d)/i, 'sector ')
    .replace(/(?:\s*\(|\s*\)|\s*)(?:chandigarh|noida)$/i, '')
    .replace(/\s+colony$/i, '');
  return place.areaKey === normalize(office) || place.areaKey === normalize(locality);
}

function RentSnapshot({ place, snapshot }) {
  const { source, date, range, basis, rows } = snapshot;
  const showMedian = rows.some((row) => row.median != null);
  const showCounts = rows.some((row) => row.listings != null);

  return (
    <div className="property-rates-locality-snapshot">
      <div className="property-rates-locality-table">
        <table>
          <caption>{place.area}, {place.city} · {date}</caption>
          <thead>
            <tr>
              <th scope="col">Home size</th>
              {showMedian && <th scope="col">Median / month</th>}
              {range && <th scope="col">{range.label}</th>}
              {showCounts && <th scope="col">Listings</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.configuration}>
                <th scope="row">{row.configuration.replace(/^(\d+)/, '$1 ')}</th>
                {showMedian && <td>{row.median == null ? '—' : formatIndianCurrency(row.median)}</td>}
                {range && <td>{formatIndianCurrency(row[range.low])}–{formatIndianCurrency(row[range.high])}</td>}
                {showCounts && <td>{formatIndianNumber(row.listings)}{row.sample && ` ${row.sample}`}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="property-rates-source property-rates-locality-note">
        <span>{basis}</span>
        <a href={source.url} target="_blank" rel="noreferrer">Source: {source.label}</a>
        {source.licenseUrl && <a href={source.licenseUrl} target="_blank" rel="noreferrer">CC BY 4.0</a>}
      </div>
    </div>
  );
}

function PostalMatches({ pin, result }) {
  if (result?.pin !== pin) return <p role="status">Looking up PIN {pin}…</p>;
  if (result.failed) return <p role="status">PIN lookup couldn’t load. Reconnect or reopen the saved offline tool.</p>;
  if (!result.offices.length) return <p role="status">PIN {pin} is absent from this directory snapshot.</p>;

  return (
    <details className="property-rates-postal-matches" key={pin}>
      <summary>PIN {pin} · {result.offices.length} {result.offices.length === 1 ? 'post office' : 'post offices'}</summary>
      <ul>
        {result.offices.map(([name, district, state]) => (
          <li key={JSON.stringify([name, district, state])}>{[name, district, state].filter(Boolean).join(' · ')}</li>
        ))}
      </ul>
    </details>
  );
}

export default function LocalityRentIndex() {
  const [query, setQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [placeId, setPlaceId] = useState('Bengaluru/whitefield');
  const [pinResult, setPinResult] = useState(null);
  const term = query.trim().replace(/[ -]/g, '');
  const pin = /^\d{6}$/.test(term) ? term : '';
  const tokens = query.trim().split(/\s+/).map(normalize).filter(Boolean);
  const offices = pin && pinResult?.pin === pin ? pinResult.offices : [];

  useEffect(() => {
    if (!pin) return;
    let active = true;
    lookUpPropertyPin(pin).then((offices) => {
      if (active) setPinResult({ pin, offices });
    }).catch(() => {
      if (active) setPinResult({ pin, offices: [], failed: true });
    });
    return () => { active = false; };
  }, [pin]);

  const matches = places.filter((place) => (
    (!cityFilter || place.city === cityFilter)
    && (pin
      ? place.pins.includes(pin) || offices.some((office) => matchesPostalOffice(place, office))
      : tokens.every((token) => place.searchText.includes(token)))
  ));
  const activePlace = matches.find((place) => place.id === placeId) ?? matches[0];

  return (
    <section className="result-card property-rates-locality" aria-labelledby="property-locality-title">
      <h3 id="property-locality-title">Neighbourhood rent and buying prices</h3>
      <p>{rentPlaces.length} locality rent entries across {rentCityCount} city regions and {salePlaceCount} locality buying rates.</p>
      <div className="property-rates-listing-controls property-rates-locality-controls">
        <div className="input-group">
          <label htmlFor="rent-index-city">City region</label>
          <select id="rent-index-city" value={cityFilter} onChange={(event) => setCityFilter(event.target.value)}>
            <option value="">All covered cities</option>
            {cities.map((city) => <option key={city}>{city}</option>)}
          </select>
        </div>
        <div className="input-group">
          <label htmlFor="rent-index-search">Search locality or PIN code</label>
          <input id="rent-index-search" type="search" value={query} placeholder="e.g. Andheri West or 400053"
            onChange={(event) => setQuery(event.target.value)} />
        </div>
        <div className="input-group">
          <label htmlFor="rent-index-locality">Locality</label>
          <select id="rent-index-locality" disabled={!matches.length} value={activePlace?.id ?? ''}
            onChange={(event) => setPlaceId(event.target.value)}>
            {!matches.length && <option value="">No matching locality</option>}
            {matches.map(({ id, area, city }) => (
              <option key={id} value={id}>{cityFilter ? area : `${area}, ${city}`}</option>
            ))}
          </select>
        </div>
      </div>

      {pin && <PostalMatches pin={pin} result={pinResult} />}
      {activePlace ? (
        <>
          <h4>Monthly asking rent</h4>
          {activePlace.snapshots.length ? activePlace.snapshots.map((snapshot) => (
            <RentSnapshot key={snapshot.source.label} place={activePlace} snapshot={snapshot} />
          )) : <p>Monthly rent figures are unavailable for {activePlace.area}.</p>}
          {activePlace.sale ? (
            <>
              <h4>Buying price for {activePlace.area}, {activePlace.city}</h4>
              <p className="property-rates-amount">{formatIndianCurrency(activePlace.sale.perSqFt)} <span>/ sq ft</span></p>
              <p>{activePlace.sale.basis}</p>
              <p className="property-rates-locality-note">
                <a href={activePlace.sale.url} target="_blank" rel="noreferrer">{activePlace.sale.label}</a>
                {' · '}{activePlace.sale.date}
              </p>
            </>
          ) : <p className="property-rates-locality-note">Buying prices are unavailable for {activePlace.area}.</p>}
        </>
      ) : (!pin || pinResult?.pin === pin) && <p role="status">No locality in the bundled property data matches that search.</p>}

      <p className="property-rates-locality-note">
        PIN lookup shows post offices and links them to covered neighbourhoods where names or verified mappings match.
        {' '}<a href={propertyPinSource} target="_blank" rel="noreferrer">India Post directory · 3 Oct 2025</a>
        {' · '}<a href={propertyPinLicense} target="_blank" rel="noreferrer">GODL–India</a>
      </p>
    </section>
  );
}
