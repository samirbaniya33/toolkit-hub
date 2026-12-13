import { formatIndianCurrency, formatIndianNumber } from '../utils/numberFormat';

// Quoted figures from the November 2026 Razorent India Rent Index.
// The portal's city medians are based on its owner listings across home sizes.
const cityRents = [
  { city: 'Ahmedabad', median: 23000, p25: 21500, p75: 25000, listings: 9 },
  { city: 'Bhubaneswar', median: 12000, p25: 9500, p75: 16000, listings: 5 },
  { city: 'Chennai', median: 18000, p25: 14000, p75: 23000, listings: 13 },
  { city: 'Ghaziabad', median: 7000, p25: 6500, p75: 10000, listings: 6 },
  { city: 'Jaipur', median: 15000, p25: 8000, p75: 15000, listings: 8 },
  { city: 'Kolkata', median: 15000, p25: 8000, p75: 18000, listings: 5 },
  { city: 'Lucknow', median: 13000, p25: 8000, p75: 15000, listings: 6 },
  { city: 'Nagpur', median: 23000, p25: 15000, p75: 25000, listings: 5 },
  { city: 'Patna', median: 16000, p25: 6000, p75: 32000, listings: 8 },
  { city: 'Thane', median: 23000, p25: 20000, p75: 25000, listings: 5 },
];

// Selected city figures from the Housewise India Rent Index 2026.
const twoBedroomRents = [
  { city: 'Bhopal', low: 12000, high: 18000 },
  { city: 'Chandigarh', low: 18000, high: 30000 },
  { city: 'Coimbatore', low: 14000, high: 22000 },
  { city: 'Greater Noida', low: 15000, high: 25000 },
  { city: 'Indore', low: 12000, high: 20000 },
  { city: 'Kochi', low: 16000, high: 28000 },
  { city: 'Palghar', low: 12000, high: 20000 },
  { city: 'Visakhapatnam (Vizag)', low: 13000, high: 22000 },
];

// Published home-rental medians and their sample counts, excluding other rental listings.
const decemberRents = [
  { city: 'Amritsar', slug: 'amritsar', median: 7000, homes: 14 },
  { city: 'Bathinda', slug: 'bathinda', median: 7000, homes: 5 },
  { city: 'Jalandhar', slug: 'jalandhar', median: 7500, homes: 19 },
  { city: 'Ludhiana', slug: 'ludhiana', median: 4500, homes: 11 },
  { city: 'Mohali', slug: 'mohali', median: 19000, homes: 11 },
  { city: 'Surat', slug: 'surat', median: 14500, homes: 39 },
];

export default function CityRentSnapshots() {
  return (
    <section className="result-card property-rates-locality" aria-labelledby="property-city-rent-title">
      <h3 id="property-city-rent-title">City-wide asking rents</h3>
      <p>November 2026 snapshot of Razorent owner listings across home sizes.</p>
      <div className="property-rates-locality-table">
        <table>
          <thead>
            <tr>
              <th scope="col">City</th>
              <th scope="col">Median / month</th>
              <th scope="col">Middle 50%</th>
              <th scope="col">Listings</th>
            </tr>
          </thead>
          <tbody>
            {cityRents.map(({ city, median, p25, p75, listings }) => (
              <tr key={city}>
                <th scope="row">{city}</th>
                <td>{formatIndianCurrency(median)}</td>
                <td>{formatIndianCurrency(p25)}–{formatIndianCurrency(p75)}</td>
                <td>{formatIndianNumber(listings)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="property-rates-locality-note">
        <a href="https://razorent.com/rent-index" target="_blank" rel="noreferrer">Source: Razorent India Rent Index</a>
      </p>
      <h4 id="property-two-bedroom-rents">Typical 2 BHK asking rents</h4>
      <p id="property-two-bedroom-rents-note">Mid-2026 estimates for semi-furnished flats in established residential areas. Housewise used public listings and observations from its property management work.</p>
      <div className="property-rates-locality-table">
        <table aria-labelledby="property-two-bedroom-rents" aria-describedby="property-two-bedroom-rents-note">
          <thead>
            <tr><th scope="col">City</th><th scope="col">Typical range / month</th></tr>
          </thead>
          <tbody>
            {twoBedroomRents.map(({ city, low, high }) => (
              <tr key={city}>
                <th scope="row">{city}</th>
                <td>{formatIndianCurrency(low)}–{formatIndianCurrency(high)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="property-rates-locality-note">
        <a href="https://housewise.in/blog/india-rent-index-rent-deposit-agreement-cost/" target="_blank" rel="noreferrer">Housewise India Rent Index 2026</a>
      </p>
      <h4 id="property-december-rents">December 2026 listing snapshot</h4>
      <p id="property-december-rents-note">BuySellProperty asking rents for homes of all sizes listed on 1 December 2026.</p>
      <div className="property-rates-locality-table">
        <table aria-labelledby="property-december-rents" aria-describedby="property-december-rents-note">
          <thead>
            <tr><th scope="col">City</th><th scope="col">Median / month</th><th scope="col">Homes</th></tr>
          </thead>
          <tbody>
            {decemberRents.map(({ city, slug, median, homes }) => (
              <tr key={slug}>
                <th scope="row">
                  <a href={`https://buysellproperty.in/reports/${slug}/2026-12`} target="_blank" rel="noreferrer" aria-label={`${city} · BuySellProperty city report`}>{city}</a>
                </th>
                <td>{formatIndianCurrency(median)}</td>
                <td>{formatIndianNumber(homes)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h4>Chennai 2 BHK · rent reported by tenants</h4>
      <p>Median {formatIndianCurrency(25000)} per month based on 308 renter reports as of 12 December 2026.</p>
      <p className="property-rates-locality-note">
        <a href="https://vaadagai.homes/chennai-rent-report" target="_blank" rel="noreferrer">Source: Vaadagai Chennai Rent Report and locality breakdown</a>
      </p>
    </section>
  );
}
