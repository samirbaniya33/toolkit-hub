const kochiReport = 'https://bhkscanner.com/kochi/rent-report/';
const trivandrumReport = 'https://bhkscanner.com/trivandrum/rent-report/';
const suratRentGuide = 'https://suratvrproperties.com/flat-for-rent-in-surat/';

function scannerRents(city, url, records) {
  return Object.entries(records).map(([area, rents]) => ({
    city, area,
    date: 'August 2026',
    source: { label: `BHK Scanner ${city} Rent Report`, url },
    basis: 'Median asking rents from deduplicated listings. Each published cell had at least five listings.',
    rows: rents.flatMap((median, index) => median ? [{ configuration: `${index + 1}BHK`, median }] : []),
  }));
}

function ghoslaRents(city, slug, records) {
  return records.map(([area, path, figures]) => ({
    city, area,
    date: 'December 2026',
    source: { label: 'Ghosla locality snapshot', url: `https://findghosla.com/${path}-${slug}` },
    range: { label: 'Published range', low: 'low', high: 'high' },
    basis: 'Deduplicated listings seen in the prior 60 days. The mix varies by home size.',
    rows: figures.map(([bhk, median, low, high, listings, ownerOnly]) => ({
      configuration: `${bhk}BHK`, median, low, high, listings, sample: ownerOnly ? 'owner' : 'all',
    })),
  }));
}

export const localityRentSnapshots = [
  ...scannerRents('Kochi', kochiReport, {
    Kakkanad: [18000, 23000, 30000],
    Kadavanthra: [12000, 18000, 32500],
    'Panampilly Nagar': [14000, 35000, 35000],
    'Marine Drive': [null, null, 70000],
    Edappally: [16000, 20000, 35000],
    Padamugal: [16250, 20000, 25000],
    Vyttila: [31000, 26500, 25000],
    Vazhakkala: [14500, 18500],
    Kaloor: [14000, 21000, 35000],
    Thevara: [12000, 18500, 27500],
  }),
  ...scannerRents('Thiruvananthapuram', trivandrumReport, {
    Pattom: [7500, 14000, 20000],
    Vazhuthacaud: [null, 15000, 20000],
    Karamana: [null, 15000, 20000],
    Akkulam: [null, 32000, 40000],
    Technopark: [null, 15000],
    Pettah: [null, 15500],
    Kuravankonam: [null, null, 30000],
    Ulloor: [null, 18000, 22500],
    Kesavadasapuram: [null, 20000, 22000],
    Kowdiar: [null, 21000, 20000],
  }),
  ...ghoslaRents('Chandigarh', 'chandigarh', [
    ['Sector 20A', 'flats-for-rent-in-sector-20a', [[1, 14250, 6500, 16000, 8], [2, 24000, 6000, 43999, 11, true], [3, 35000, 24000, 60000, 6]]],
    ['Sector 21', 'flats-for-rent-in-sector-21', [[1, 13500, 10000, 25000, 32], [2, 26000, 16000, 32000, 35], [3, 60000, 32000, 150000, 70]]],
    ['Sector 22', 'flats-for-rent-in-sector-22', [[1, 8000, 5500, 25000, 14, true], [2, 30000, 20000, 40000, 25], [3, 50000, 40000, 80000, 9]]],
    ['Sector 22B', 'flats-for-rent-in-sector-22b', [[1, 15000, 8700, 18000, 12], [2, 27500, 17000, 38000, 14]]],
    ['Sector 35', 'flats-for-rent-in-sector-35', [[1, 22000, 10500, 25000, 23], [2, 35000, 18000, 52000, 21], [3, 65000, 33000, 150000, 48], [4, 83000, 70000, 95000, 7]]],
    ['Sector 35D', 'flats-for-rent-in-sector-35d', [[1, 15000, 9500, 18500, 11], [2, 35000, 22000, 40000, 11], [3, 62500, 40000, 90000, 6]]],
  ]),
  ...ghoslaRents('Indore', 'indore', [
    ['Vijay Nagar', 'owner-flats-for-rent-in-vijay-nagar', [[1, 12500, 6500, 20000, 279, true], [2, 20000, 4500, 30000, 57, true], [3, 30000, 21000, 50000, 20, true]]],
    ['Nipania', 'owner-flats-for-rent-in-nipania', [[1, 12000, 7000, 20000, 63, true], [2, 20000, 15000, 32000, 61, true], [3, 34000, 20000, 50000, 23, true]]],
    ['Mahalaxmi Nagar', 'flats-for-rent-in-mahalaxmi-nagar', [[1, 15000, 7000, 22000, 41, true], [2, 20000, 5250, 26000, 24, true], [3, 35000, 25000, 50000, 30]]],
    ['Bhawarkua', 'flats-for-rent-in-bhawarkua', [[1, 8000, 3500, 12500, 24], [2, 17000, 15000, 20000, 7]]],
    ['Khajrana', 'flats-for-rent-in-khajrana', [[1, 9000, 4000, 15000, 21, true], [2, 18000, 12000, 22000, 13, true], [3, 32000, 28500, 37000, 5]]],
    ['Lasudia Mori', 'flats-for-rent-in-lasudia-mori', [[1, 7500, 6000, 15000, 11, true], [2, 25000, 15000, 45000, 21], [3, 43500, 24000, 55000, 14]]],
    ['Palasia', 'flats-for-rent-in-palasia', [[1, 16850, 13500, 18000, 10], [2, 24000, 21200, 31000, 13], [3, 35000, 30000, 160000, 14]]],
    ['Rau', 'flats-for-rent-in-rau', [[1, 6700, 5000, 12000, 35, true], [2, 14990, 9000, 18000, 33, true], [3, 18000, 14000, 26000, 17]]],
  ]),
  ...[
    ['Adajan', [[10000, 14000], [15000, 22000], [22000, 35000]]],
    ['Althan', [[9000, 13000], [14000, 20000], [20000, 30000]]],
    ['Citylight', [[14000, 20000], [20000, 35000], [35000, 55000]]],
    ['Pal / Palanpur', [[7000, 12000], [12000, 18000], [18000, 25000]]],
    ['Vesu', [[14000, 20000], [22000, 65000], [45000, 100000]]],
  ].map(([area, rents]) => ({
    city: 'Surat', area,
    date: '2026 edition',
    source: { label: 'Surat VR Properties rental guide', url: suratRentGuide },
    range: { label: 'Indicative rent / month', low: 'low', high: 'high' },
    basis: area === 'Vesu'
      ? 'Local brokerage estimates for the Vesu / VIP Road zone across furnishing levels.'
      : 'Local brokerage estimates across furnishing levels. Sample counts are unavailable.',
    rows: rents.map(([low, high], index) => ({ configuration: `${index + 2}BHK`, low, high })),
  })),
];

function saleRates(city, label, url, date, basis, areas) {
  return Object.entries(areas).map(([area, perSqFt]) => ({ city, area, label, url, date, basis, perSqFt }));
}

function apartmentPrices(city, slug, areas) {
  return saleRates(city, `Housing.com ${city} apartment price trends`,
    `https://housing.com/price-trends/property-rates-for-buy-in-${slug}`,
    'Checked 14 Dec 2026', 'Average apartment asking price. Area basis unspecified.', areas);
}

export const localitySaleSnapshots = [
  ...saleRates('Mumbai region', 'Real Estate Mumbai market review',
    'https://www.realestatemumbai.com/mumbai-property-market-review/november-2026',
    '12 Oct–8 Nov 2026', 'Average flat asking price. Area basis unspecified in this report.', {
      'Andheri East': 38133, 'Andheri West': 40827, 'Bandra West': 67515, 'Borivali East': 37941,
      'Goregaon East': 36343, 'Goregaon West': 36428, Juhu: 61754, 'Kandivali East': 32435,
      'Khar West': 60381, 'Lower Parel': 62185, 'Malad West': 32907, Powai: 38307,
      Prabhadevi: 74173, 'Santacruz West': 60403, Worli: 70472,
    }),
  ...saleRates('Mumbai region', 'Real Estate Mumbai Bandra East',
    'https://www.realestatemumbai.com/property-rates-in-bandra-east',
    '13 Dec 2026', 'Median flat asking price per sq ft of carpet area.', { 'Bandra East': 59800 }),
  ...saleRates('Delhi', 'BuySellProperty December city report', 'https://buysellproperty.in/reports/delhi/2026-12',
    '1 Dec 2026', 'Median home asking price per sq ft of built-up area.', {
      Dwarka: 13132, Rohini: 11709, 'Kirti Nagar': 18712, Saket: 26105,
      'Greater Kailash': 38730, 'Mayur Vihar Phase 1': 14228, Janakpuri: 14507, 'Vasant Kunj': 25882,
    }),
  ...saleRates('Chandigarh', 'BuySellProperty December city report',
    'https://buysellproperty.in/reports/chandigarh/2026-12',
    '1 Dec 2026', 'Median home asking price per sq ft of built-up area.', { 'Sector 35': 18773 }),
  ...saleRates('Bengaluru', 'Magicbricks Bengaluru PropIndex',
    'https://property.magicbricks.com/microsite/research-insights/src/pdf/MBPropIndex_Jul_Sep_2026_Bengaluru.pdf#page=9',
    'Jul–Sep 2026', 'Average residential asking price. Area basis unspecified in the table.', {
      Whitefield: 14481, 'Sarjapur Road': 12838, 'Electronic City': 10468, 'JP Nagar': 13126,
    }),
  ...apartmentPrices('Surat', 'surat_gujarat-P20drlq24mltepds2', {
    Adajan: 4000, Althan: 4429, Vesu: 8414,
  }),
  ...apartmentPrices('Indore', 'indore_madhya_pradesh-P3fo3o3llgtfbceum', {
    'Vijay Nagar': 6533, Nipania: 7280, 'Mahalaxmi Nagar': 5521, Palasia: 11785, Rau: 3426, 'Lasudia Mori': 6643,
  }),
  ...apartmentPrices('Kochi', 'kochi_kerala-P6csluld04d6wzjhd', {
    Kakkanad: 7077, Edappally: 8184, Vyttila: 8452, Kaloor: 8679,
    'Marine Drive': 12555, Kadavanthra: 8817,
  }),
  ...apartmentPrices('Pune', 'pune_maharashtra-P2r4v3l939lxd541t', {
    Baner: 12017, Kharadi: 11495, Wakad: 8715, Hadapsar: 10570, Kothrud: 14247, Hinjawadi: 9229,
  }),
  ...apartmentPrices('Hyderabad', 'hyderabad_telangana-P679xe73u28050522', {
    Gachibowli: 11719, Kondapur: 9343, Kukatpally: 8828, Miyapur: 7176, Kokapet: 11393,
  }),
  ...apartmentPrices('Gurugram', 'gurgaon_haryana-P1od1w26jrfqap1jl', {
    'Sector 89': 11145, 'Sector 102': 13399, 'Sector 92': 9728, 'Sector 67': 15464,
  }),
];
