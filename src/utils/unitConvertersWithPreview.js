import * as converters from './unitConverters';

// Unit conversions work differently - they convert numeric values, not files
// The WithPreview version returns an object with input/output for display

// Helper to create result object
const createConversionResult = (inputValue, inputUnit, outputValue, outputUnit, category) => {
  return {
    inputValue,
    inputUnit,
    outputValue,
    outputUnit,
    category,
    type: 'unit',
    timestamp: new Date().toISOString()
  };
};

// Length Conversions
export const meterToFeetWithPreview = (value) => {
  const result = converters.meterToFeet(value);
  return createConversionResult(value, 'meters', result, 'feet', 'Length');
};

export const feetToMeterWithPreview = (value) => {
  const result = converters.feetToMeter(value);
  return createConversionResult(value, 'feet', result, 'meters', 'Length');
};

export const meterToInchWithPreview = (value) => {
  const result = converters.meterToInch(value);
  return createConversionResult(value, 'meters', result, 'inches', 'Length');
};

export const inchToMeterWithPreview = (value) => {
  const result = converters.inchToMeter(value);
  return createConversionResult(value, 'inches', result, 'meters', 'Length');
};

export const kilometerToMileWithPreview = (value) => {
  const result = converters.kilometerToMile(value);
  return createConversionResult(value, 'kilometers', result, 'miles', 'Length');
};

export const mileToKilometerWithPreview = (value) => {
  const result = converters.mileToKilometer(value);
  return createConversionResult(value, 'miles', result, 'kilometers', 'Length');
};

export const centimeterToInchWithPreview = (value) => {
  const result = converters.centimeterToInch(value);
  return createConversionResult(value, 'centimeters', result, 'inches', 'Length');
};

export const inchToCentimeterWithPreview = (value) => {
  const result = converters.inchToCentimeter(value);
  return createConversionResult(value, 'inches', result, 'centimeters', 'Length');
};

// Weight/Mass Conversions
export const kilogramToPoundWithPreview = (value) => {
  const result = converters.kilogramToPound(value);
  return createConversionResult(value, 'kilograms', result, 'pounds', 'Weight');
};

export const poundToKilogramWithPreview = (value) => {
  const result = converters.poundToKilogram(value);
  return createConversionResult(value, 'pounds', result, 'kilograms', 'Weight');
};

export const gramToOunceWithPreview = (value) => {
  const result = converters.gramToOunce(value);
  return createConversionResult(value, 'grams', result, 'ounces', 'Weight');
};

export const ounceToGramWithPreview = (value) => {
  const result = converters.ounceToGram(value);
  return createConversionResult(value, 'ounces', result, 'grams', 'Weight');
};

export const tonToKilogramWithPreview = (value) => {
  const result = converters.tonToKilogram(value);
  return createConversionResult(value, 'metric tons', result, 'kilograms', 'Weight');
};

export const kilogramToTonWithPreview = (value) => {
  const result = converters.kilogramToTon(value);
  return createConversionResult(value, 'kilograms', result, 'metric tons', 'Weight');
};

// Temperature Conversions
export const celsiusToFahrenheitWithPreview = (value) => {
  const result = converters.celsiusToFahrenheit(value);
  return createConversionResult(value, '°C', result, '°F', 'Temperature');
};

export const fahrenheitToCelsiusWithPreview = (value) => {
  const result = converters.fahrenheitToCelsius(value);
  return createConversionResult(value, '°F', result, '°C', 'Temperature');
};

export const celsiusToKelvinWithPreview = (value) => {
  const result = converters.celsiusToKelvin(value);
  return createConversionResult(value, '°C', result, 'K', 'Temperature');
};

export const kelvinToCelsiusWithPreview = (value) => {
  const result = converters.kelvinToCelsius(value);
  return createConversionResult(value, 'K', result, '°C', 'Temperature');
};

export const fahrenheitToKelvinWithPreview = (value) => {
  const result = converters.fahrenheitToKelvin(value);
  return createConversionResult(value, '°F', result, 'K', 'Temperature');
};

export const kelvinToFahrenheitWithPreview = (value) => {
  const result = converters.kelvinToFahrenheit(value);
  return createConversionResult(value, 'K', result, '°F', 'Temperature');
};

// Area Conversions
export const sqmeterToSqfeetWithPreview = (value) => {
  const result = converters.sqmeterToSqfeet(value);
  return createConversionResult(value, 'm²', result, 'ft²', 'Area');
};

export const sqfeetToSqmeterWithPreview = (value) => {
  const result = converters.sqfeetToSqmeter(value);
  return createConversionResult(value, 'ft²', result, 'm²', 'Area');
};

export const hectareToAcreWithPreview = (value) => {
  const result = converters.hectareToAcre(value);
  return createConversionResult(value, 'hectares', result, 'acres', 'Area');
};

export const acreToHectareWithPreview = (value) => {
  const result = converters.acreToHectare(value);
  return createConversionResult(value, 'acres', result, 'hectares', 'Area');
};

export const sqkmToSqmileWithPreview = (value) => {
  const result = converters.sqkmToSqmile(value);
  return createConversionResult(value, 'km²', result, 'mi²', 'Area');
};

export const sqmileToSqkmWithPreview = (value) => {
  const result = converters.sqmileToSqkm(value);
  return createConversionResult(value, 'mi²', result, 'km²', 'Area');
};

// Volume Conversions
export const literToGallonWithPreview = (value) => {
  const result = converters.literToGallon(value);
  return createConversionResult(value, 'liters', result, 'gallons', 'Volume');
};

export const gallonToLiterWithPreview = (value) => {
  const result = converters.gallonToLiter(value);
  return createConversionResult(value, 'gallons', result, 'liters', 'Volume');
};

export const mlToFlozWithPreview = (value) => {
  const result = converters.mlToFloz(value);
  return createConversionResult(value, 'ml', result, 'fl oz', 'Volume');
};

export const flozToMlWithPreview = (value) => {
  const result = converters.flozToMl(value);
  return createConversionResult(value, 'fl oz', result, 'ml', 'Volume');
};

export const cubicmeterToLiterWithPreview = (value) => {
  const result = converters.cubicmeterToLiter(value);
  return createConversionResult(value, 'm³', result, 'liters', 'Volume');
};

export const literToCubicmeterWithPreview = (value) => {
  const result = converters.literToCubicmeter(value);
  return createConversionResult(value, 'liters', result, 'm³', 'Volume');
};

// Speed Conversions
export const kmhToMphWithPreview = (value) => {
  const result = converters.kmhToMph(value);
  return createConversionResult(value, 'km/h', result, 'mph', 'Speed');
};

export const mphToKmhWithPreview = (value) => {
  const result = converters.mphToKmh(value);
  return createConversionResult(value, 'mph', result, 'km/h', 'Speed');
};

export const msToKmhWithPreview = (value) => {
  const result = converters.msToKmh(value);
  return createConversionResult(value, 'm/s', result, 'km/h', 'Speed');
};

export const kmhToMsWithPreview = (value) => {
  const result = converters.kmhToMs(value);
  return createConversionResult(value, 'km/h', result, 'm/s', 'Speed');
};

// Time Conversions
export const secondToMinuteWithPreview = (value) => {
  const result = converters.secondToMinute(value);
  return createConversionResult(value, 'seconds', result, 'minutes', 'Time');
};

export const minuteToSecondWithPreview = (value) => {
  const result = converters.minuteToSecond(value);
  return createConversionResult(value, 'minutes', result, 'seconds', 'Time');
};

export const minuteToHourWithPreview = (value) => {
  const result = converters.minuteToHour(value);
  return createConversionResult(value, 'minutes', result, 'hours', 'Time');
};

export const hourToMinuteWithPreview = (value) => {
  const result = converters.hourToMinute(value);
  return createConversionResult(value, 'hours', result, 'minutes', 'Time');
};

export const hourToDayWithPreview = (value) => {
  const result = converters.hourToDay(value);
  return createConversionResult(value, 'hours', result, 'days', 'Time');
};

export const dayToHourWithPreview = (value) => {
  const result = converters.dayToHour(value);
  return createConversionResult(value, 'days', result, 'hours', 'Time');
};

// Data/Storage Conversions
export const byteToKilobyteWithPreview = (value) => {
  const result = converters.byteToKilobyte(value);
  return createConversionResult(value, 'bytes', result, 'KB', 'Data');
};

export const kilobyteToByteWithPreview = (value) => {
  const result = converters.kilobyteToByte(value);
  return createConversionResult(value, 'KB', result, 'bytes', 'Data');
};

export const kilobytToMegabyteWithPreview = (value) => {
  const result = converters.kilobytToMegabyte(value);
  return createConversionResult(value, 'KB', result, 'MB', 'Data');
};

export const megabyteToKilobyteWithPreview = (value) => {
  const result = converters.megabyteToKilobyte(value);
  return createConversionResult(value, 'MB', result, 'KB', 'Data');
};

export const megabyteToGigabyteWithPreview = (value) => {
  const result = converters.megabyteToGigabyte(value);
  return createConversionResult(value, 'MB', result, 'GB', 'Data');
};

export const gigabyteToMegabyteWithPreview = (value) => {
  const result = converters.gigabyteToMegabyte(value);
  return createConversionResult(value, 'GB', result, 'MB', 'Data');
};

export const gigabyteToTerabyteWithPreview = (value) => {
  const result = converters.gigabyteToTerabyte(value);
  return createConversionResult(value, 'GB', result, 'TB', 'Data');
};

export const terabyteToGigabyteWithPreview = (value) => {
  const result = converters.terabyteToGigabyte(value);
  return createConversionResult(value, 'TB', result, 'GB', 'Data');
};

// Energy Conversions
export const jouleToCalorieWithPreview = (value) => {
  const result = converters.jouleToCalorie(value);
  return createConversionResult(value, 'joules', result, 'calories', 'Energy');
};

export const calorieToJouleWithPreview = (value) => {
  const result = converters.calorieToJoule(value);
  return createConversionResult(value, 'calories', result, 'joules', 'Energy');
};

export const kwhToJouleWithPreview = (value) => {
  const result = converters.kwhToJoule(value);
  return createConversionResult(value, 'kWh', result, 'joules', 'Energy');
};

export const jouleToKwhWithPreview = (value) => {
  const result = converters.jouleToKwh(value);
  return createConversionResult(value, 'joules', result, 'kWh', 'Energy');
};

// Pressure Conversions
export const pascalToBarWithPreview = (value) => {
  const result = converters.pascalToBar(value);
  return createConversionResult(value, 'Pa', result, 'bar', 'Pressure');
};

export const barToPascalWithPreview = (value) => {
  const result = converters.barToPascal(value);
  return createConversionResult(value, 'bar', result, 'Pa', 'Pressure');
};

export const psiToPascalWithPreview = (value) => {
  const result = converters.psiToPascal(value);
  return createConversionResult(value, 'psi', result, 'Pa', 'Pressure');
};

export const pascalToPsiWithPreview = (value) => {
  const result = converters.pascalToPsi(value);
  return createConversionResult(value, 'Pa', result, 'psi', 'Pressure');
};

// Export map for easy access
export const unitConvertersWithPreview = {
  // Length
  'meter-feet': meterToFeetWithPreview,
  'feet-meter': feetToMeterWithPreview,
  'meter-inch': meterToInchWithPreview,
  'inch-meter': inchToMeterWithPreview,
  'kilometer-mile': kilometerToMileWithPreview,
  'mile-kilometer': mileToKilometerWithPreview,
  'centimeter-inch': centimeterToInchWithPreview,
  'inch-centimeter': inchToCentimeterWithPreview,

  // Weight
  'kilogram-pound': kilogramToPoundWithPreview,
  'pound-kilogram': poundToKilogramWithPreview,
  'gram-ounce': gramToOunceWithPreview,
  'ounce-gram': ounceToGramWithPreview,
  'ton-kilogram': tonToKilogramWithPreview,
  'kilogram-ton': kilogramToTonWithPreview,

  // Temperature
  'celsius-fahrenheit': celsiusToFahrenheitWithPreview,
  'fahrenheit-celsius': fahrenheitToCelsiusWithPreview,
  'celsius-kelvin': celsiusToKelvinWithPreview,
  'kelvin-celsius': kelvinToCelsiusWithPreview,
  'fahrenheit-kelvin': fahrenheitToKelvinWithPreview,
  'kelvin-fahrenheit': kelvinToFahrenheitWithPreview,

  // Area
  'sqmeter-sqfeet': sqmeterToSqfeetWithPreview,
  'sqfeet-sqmeter': sqfeetToSqmeterWithPreview,
  'hectare-acre': hectareToAcreWithPreview,
  'acre-hectare': acreToHectareWithPreview,
  'sqkm-sqmile': sqkmToSqmileWithPreview,
  'sqmile-sqkm': sqmileToSqkmWithPreview,

  // Volume
  'liter-gallon': literToGallonWithPreview,
  'gallon-liter': gallonToLiterWithPreview,
  'ml-floz': mlToFlozWithPreview,
  'floz-ml': flozToMlWithPreview,
  'cubicmeter-liter': cubicmeterToLiterWithPreview,
  'liter-cubicmeter': literToCubicmeterWithPreview,

  // Speed
  'kmh-mph': kmhToMphWithPreview,
  'mph-kmh': mphToKmhWithPreview,
  'ms-kmh': msToKmhWithPreview,
  'kmh-ms': kmhToMsWithPreview,

  // Time
  'second-minute': secondToMinuteWithPreview,
  'minute-second': minuteToSecondWithPreview,
  'minute-hour': minuteToHourWithPreview,
  'hour-minute': hourToMinuteWithPreview,
  'hour-day': hourToDayWithPreview,
  'day-hour': dayToHourWithPreview,

  // Data
  'byte-kilobyte': byteToKilobyteWithPreview,
  'kilobyte-byte': kilobyteToByteWithPreview,
  'kilobyte-megabyte': kilobytToMegabyteWithPreview,
  'megabyte-kilobyte': megabyteToKilobyteWithPreview,
  'megabyte-gigabyte': megabyteToGigabyteWithPreview,
  'gigabyte-megabyte': gigabyteToMegabyteWithPreview,
  'gigabyte-terabyte': gigabyteToTerabyteWithPreview,
  'terabyte-gigabyte': terabyteToGigabyteWithPreview,

  // Energy
  'joule-calorie': jouleToCalorieWithPreview,
  'calorie-joule': calorieToJouleWithPreview,
  'kwh-joule': kwhToJouleWithPreview,
  'joule-kwh': jouleToKwhWithPreview,

  // Pressure
  'pascal-bar': pascalToBarWithPreview,
  'bar-pascal': barToPascalWithPreview,
  'psi-pascal': psiToPascalWithPreview,
  'pascal-psi': pascalToPsiWithPreview,
};
