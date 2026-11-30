import * as converters from './unitConverters';

// Unit conversion map - different from file conversions
// These work with numeric input rather than file uploads
export const unitConversionMap = {
  // Length Conversions
  'meter-feet': {
    label: 'Meter to Feet',
    handler: converters.meterToFeet,
    fromType: 'meter',
    toType: 'feet',
    category: 'Length',
    inputLabel: 'meters',
    outputLabel: 'feet'
  },
  'feet-meter': {
    label: 'Feet to Meter',
    handler: converters.feetToMeter,
    fromType: 'feet',
    toType: 'meter',
    category: 'Length',
    inputLabel: 'feet',
    outputLabel: 'meters'
  },
  'meter-inch': {
    label: 'Meter to Inch',
    handler: converters.meterToInch,
    fromType: 'meter',
    toType: 'inch',
    category: 'Length',
    inputLabel: 'meters',
    outputLabel: 'inches'
  },
  'inch-meter': {
    label: 'Inch to Meter',
    handler: converters.inchToMeter,
    fromType: 'inch',
    toType: 'meter',
    category: 'Length',
    inputLabel: 'inches',
    outputLabel: 'meters'
  },
  'kilometer-mile': {
    label: 'Kilometer to Mile',
    handler: converters.kilometerToMile,
    fromType: 'kilometer',
    toType: 'mile',
    category: 'Length',
    inputLabel: 'kilometers',
    outputLabel: 'miles'
  },
  'mile-kilometer': {
    label: 'Mile to Kilometer',
    handler: converters.mileToKilometer,
    fromType: 'mile',
    toType: 'kilometer',
    category: 'Length',
    inputLabel: 'miles',
    outputLabel: 'kilometers'
  },
  'centimeter-inch': {
    label: 'Centimeter to Inch',
    handler: converters.centimeterToInch,
    fromType: 'centimeter',
    toType: 'inch',
    category: 'Length',
    inputLabel: 'centimeters',
    outputLabel: 'inches'
  },
  'inch-centimeter': {
    label: 'Inch to Centimeter',
    handler: converters.inchToCentimeter,
    fromType: 'inch',
    toType: 'centimeter',
    category: 'Length',
    inputLabel: 'inches',
    outputLabel: 'centimeters'
  },

  // Weight Conversions
  'kilogram-pound': {
    label: 'Kilogram to Pound',
    handler: converters.kilogramToPound,
    fromType: 'kilogram',
    toType: 'pound',
    category: 'Weight',
    inputLabel: 'kilograms',
    outputLabel: 'pounds'
  },
  'pound-kilogram': {
    label: 'Pound to Kilogram',
    handler: converters.poundToKilogram,
    fromType: 'pound',
    toType: 'kilogram',
    category: 'Weight',
    inputLabel: 'pounds',
    outputLabel: 'kilograms'
  },
  'gram-ounce': {
    label: 'Gram to Ounce',
    handler: converters.gramToOunce,
    fromType: 'gram',
    toType: 'ounce',
    category: 'Weight',
    inputLabel: 'grams',
    outputLabel: 'ounces'
  },
  'ounce-gram': {
    label: 'Ounce to Gram',
    handler: converters.ounceToGram,
    fromType: 'ounce',
    toType: 'gram',
    category: 'Weight',
    inputLabel: 'ounces',
    outputLabel: 'grams'
  },
  'ton-kilogram': {
    label: 'Ton to Kilogram',
    handler: converters.tonToKilogram,
    fromType: 'ton',
    toType: 'kilogram',
    category: 'Weight',
    inputLabel: 'metric tons',
    outputLabel: 'kilograms'
  },
  'kilogram-ton': {
    label: 'Kilogram to Ton',
    handler: converters.kilogramToTon,
    fromType: 'kilogram',
    toType: 'ton',
    category: 'Weight',
    inputLabel: 'kilograms',
    outputLabel: 'metric tons'
  },

  // Temperature Conversions
  'celsius-fahrenheit': {
    label: 'Celsius to Fahrenheit',
    handler: converters.celsiusToFahrenheit,
    fromType: 'celsius',
    toType: 'fahrenheit',
    category: 'Temperature',
    inputLabel: '°C',
    outputLabel: '°F'
  },
  'fahrenheit-celsius': {
    label: 'Fahrenheit to Celsius',
    handler: converters.fahrenheitToCelsius,
    fromType: 'fahrenheit',
    toType: 'celsius',
    category: 'Temperature',
    inputLabel: '°F',
    outputLabel: '°C'
  },
  'celsius-kelvin': {
    label: 'Celsius to Kelvin',
    handler: converters.celsiusToKelvin,
    fromType: 'celsius',
    toType: 'kelvin',
    category: 'Temperature',
    inputLabel: '°C',
    outputLabel: 'K'
  },
  'kelvin-celsius': {
    label: 'Kelvin to Celsius',
    handler: converters.kelvinToCelsius,
    fromType: 'kelvin',
    toType: 'celsius',
    category: 'Temperature',
    inputLabel: 'K',
    outputLabel: '°C'
  },
  'fahrenheit-kelvin': {
    label: 'Fahrenheit to Kelvin',
    handler: converters.fahrenheitToKelvin,
    fromType: 'fahrenheit',
    toType: 'kelvin',
    category: 'Temperature',
    inputLabel: '°F',
    outputLabel: 'K'
  },
  'kelvin-fahrenheit': {
    label: 'Kelvin to Fahrenheit',
    handler: converters.kelvinToFahrenheit,
    fromType: 'kelvin',
    toType: 'fahrenheit',
    category: 'Temperature',
    inputLabel: 'K',
    outputLabel: '°F'
  },

  // Area Conversions
  'sqmeter-sqfeet': {
    label: 'Square Meter to Square Feet',
    handler: converters.sqmeterToSqfeet,
    fromType: 'sqmeter',
    toType: 'sqfeet',
    category: 'Area',
    inputLabel: 'm²',
    outputLabel: 'ft²'
  },
  'sqfeet-sqmeter': {
    label: 'Square Feet to Square Meter',
    handler: converters.sqfeetToSqmeter,
    fromType: 'sqfeet',
    toType: 'sqmeter',
    category: 'Area',
    inputLabel: 'ft²',
    outputLabel: 'm²'
  },
  'hectare-acre': {
    label: 'Hectare to Acre',
    handler: converters.hectareToAcre,
    fromType: 'hectare',
    toType: 'acre',
    category: 'Area',
    inputLabel: 'hectares',
    outputLabel: 'acres'
  },
  'acre-hectare': {
    label: 'Acre to Hectare',
    handler: converters.acreToHectare,
    fromType: 'acre',
    toType: 'hectare',
    category: 'Area',
    inputLabel: 'acres',
    outputLabel: 'hectares'
  },
  'sqkm-sqmile': {
    label: 'Square Kilometer to Square Mile',
    handler: converters.sqkmToSqmile,
    fromType: 'sqkm',
    toType: 'sqmile',
    category: 'Area',
    inputLabel: 'km²',
    outputLabel: 'mi²'
  },
  'sqmile-sqkm': {
    label: 'Square Mile to Square Kilometer',
    handler: converters.sqmileToSqkm,
    fromType: 'sqmile',
    toType: 'sqkm',
    category: 'Area',
    inputLabel: 'mi²',
    outputLabel: 'km²'
  },

  // Volume Conversions
  'liter-gallon': {
    label: 'Liter to Gallon',
    handler: converters.literToGallon,
    fromType: 'liter',
    toType: 'gallon',
    category: 'Volume',
    inputLabel: 'liters',
    outputLabel: 'gallons'
  },
  'gallon-liter': {
    label: 'Gallon to Liter',
    handler: converters.gallonToLiter,
    fromType: 'gallon',
    toType: 'liter',
    category: 'Volume',
    inputLabel: 'gallons',
    outputLabel: 'liters'
  },
  'ml-floz': {
    label: 'Milliliter to Fluid Ounce',
    handler: converters.mlToFloz,
    fromType: 'ml',
    toType: 'floz',
    category: 'Volume',
    inputLabel: 'ml',
    outputLabel: 'fl oz'
  },
  'floz-ml': {
    label: 'Fluid Ounce to Milliliter',
    handler: converters.flozToMl,
    fromType: 'floz',
    toType: 'ml',
    category: 'Volume',
    inputLabel: 'fl oz',
    outputLabel: 'ml'
  },
  'cubicmeter-liter': {
    label: 'Cubic Meter to Liter',
    handler: converters.cubicmeterToLiter,
    fromType: 'cubicmeter',
    toType: 'liter',
    category: 'Volume',
    inputLabel: 'm³',
    outputLabel: 'liters'
  },
  'liter-cubicmeter': {
    label: 'Liter to Cubic Meter',
    handler: converters.literToCubicmeter,
    fromType: 'liter',
    toType: 'cubicmeter',
    category: 'Volume',
    inputLabel: 'liters',
    outputLabel: 'm³'
  },

  // Speed Conversions
  'kmh-mph': {
    label: 'Kilometers/Hour to Miles/Hour',
    handler: converters.kmhToMph,
    fromType: 'kmh',
    toType: 'mph',
    category: 'Speed',
    inputLabel: 'km/h',
    outputLabel: 'mph'
  },
  'mph-kmh': {
    label: 'Miles/Hour to Kilometers/Hour',
    handler: converters.mphToKmh,
    fromType: 'mph',
    toType: 'kmh',
    category: 'Speed',
    inputLabel: 'mph',
    outputLabel: 'km/h'
  },
  'ms-kmh': {
    label: 'Meters/Second to Kilometers/Hour',
    handler: converters.msToKmh,
    fromType: 'ms',
    toType: 'kmh',
    category: 'Speed',
    inputLabel: 'm/s',
    outputLabel: 'km/h'
  },
  'kmh-ms': {
    label: 'Kilometers/Hour to Meters/Second',
    handler: converters.kmhToMs,
    fromType: 'kmh',
    toType: 'ms',
    category: 'Speed',
    inputLabel: 'km/h',
    outputLabel: 'm/s'
  },

  // Time Conversions
  'second-minute': {
    label: 'Seconds to Minutes',
    handler: converters.secondToMinute,
    fromType: 'second',
    toType: 'minute',
    category: 'Time',
    inputLabel: 'seconds',
    outputLabel: 'minutes'
  },
  'minute-second': {
    label: 'Minutes to Seconds',
    handler: converters.minuteToSecond,
    fromType: 'minute',
    toType: 'second',
    category: 'Time',
    inputLabel: 'minutes',
    outputLabel: 'seconds'
  },
  'minute-hour': {
    label: 'Minutes to Hours',
    handler: converters.minuteToHour,
    fromType: 'minute',
    toType: 'hour',
    category: 'Time',
    inputLabel: 'minutes',
    outputLabel: 'hours'
  },
  'hour-minute': {
    label: 'Hours to Minutes',
    handler: converters.hourToMinute,
    fromType: 'hour',
    toType: 'minute',
    category: 'Time',
    inputLabel: 'hours',
    outputLabel: 'minutes'
  },
  'hour-day': {
    label: 'Hours to Days',
    handler: converters.hourToDay,
    fromType: 'hour',
    toType: 'day',
    category: 'Time',
    inputLabel: 'hours',
    outputLabel: 'days'
  },
  'day-hour': {
    label: 'Days to Hours',
    handler: converters.dayToHour,
    fromType: 'day',
    toType: 'hour',
    category: 'Time',
    inputLabel: 'days',
    outputLabel: 'hours'
  },

  // Data/Storage Conversions
  'byte-kilobyte': {
    label: 'Byte to Kilobyte',
    handler: converters.byteToKilobyte,
    fromType: 'byte',
    toType: 'kilobyte',
    category: 'Data',
    inputLabel: 'bytes',
    outputLabel: 'KB'
  },
  'kilobyte-byte': {
    label: 'Kilobyte to Byte',
    handler: converters.kilobyteToByte,
    fromType: 'kilobyte',
    toType: 'byte',
    category: 'Data',
    inputLabel: 'KB',
    outputLabel: 'bytes'
  },
  'kilobyte-megabyte': {
    label: 'Kilobyte to Megabyte',
    handler: converters.kilobytToMegabyte,
    fromType: 'kilobyte',
    toType: 'megabyte',
    category: 'Data',
    inputLabel: 'KB',
    outputLabel: 'MB'
  },
  'megabyte-kilobyte': {
    label: 'Megabyte to Kilobyte',
    handler: converters.megabyteToKilobyte,
    fromType: 'megabyte',
    toType: 'kilobyte',
    category: 'Data',
    inputLabel: 'MB',
    outputLabel: 'KB'
  },
  'megabyte-gigabyte': {
    label: 'Megabyte to Gigabyte',
    handler: converters.megabyteToGigabyte,
    fromType: 'megabyte',
    toType: 'gigabyte',
    category: 'Data',
    inputLabel: 'MB',
    outputLabel: 'GB'
  },
  'gigabyte-megabyte': {
    label: 'Gigabyte to Megabyte',
    handler: converters.gigabyteToMegabyte,
    fromType: 'gigabyte',
    toType: 'megabyte',
    category: 'Data',
    inputLabel: 'GB',
    outputLabel: 'MB'
  },
  'gigabyte-terabyte': {
    label: 'Gigabyte to Terabyte',
    handler: converters.gigabyteToTerabyte,
    fromType: 'gigabyte',
    toType: 'terabyte',
    category: 'Data',
    inputLabel: 'GB',
    outputLabel: 'TB'
  },
  'terabyte-gigabyte': {
    label: 'Terabyte to Gigabyte',
    handler: converters.terabyteToGigabyte,
    fromType: 'terabyte',
    toType: 'gigabyte',
    category: 'Data',
    inputLabel: 'TB',
    outputLabel: 'GB'
  },

  // Energy Conversions
  'joule-calorie': {
    label: 'Joule to Calorie',
    handler: converters.jouleToCalorie,
    fromType: 'joule',
    toType: 'calorie',
    category: 'Energy',
    inputLabel: 'joules',
    outputLabel: 'calories'
  },
  'calorie-joule': {
    label: 'Calorie to Joule',
    handler: converters.calorieToJoule,
    fromType: 'calorie',
    toType: 'joule',
    category: 'Energy',
    inputLabel: 'calories',
    outputLabel: 'joules'
  },
  'kwh-joule': {
    label: 'Kilowatt-hour to Joule',
    handler: converters.kwhToJoule,
    fromType: 'kwh',
    toType: 'joule',
    category: 'Energy',
    inputLabel: 'kWh',
    outputLabel: 'joules'
  },
  'joule-kwh': {
    label: 'Joule to Kilowatt-hour',
    handler: converters.jouleToKwh,
    fromType: 'joule',
    toType: 'kwh',
    category: 'Energy',
    inputLabel: 'joules',
    outputLabel: 'kWh'
  },

  // Pressure Conversions
  'pascal-bar': {
    label: 'Pascal to Bar',
    handler: converters.pascalToBar,
    fromType: 'pascal',
    toType: 'bar',
    category: 'Pressure',
    inputLabel: 'Pa',
    outputLabel: 'bar'
  },
  'bar-pascal': {
    label: 'Bar to Pascal',
    handler: converters.barToPascal,
    fromType: 'bar',
    toType: 'pascal',
    category: 'Pressure',
    inputLabel: 'bar',
    outputLabel: 'Pa'
  },
  'psi-pascal': {
    label: 'PSI to Pascal',
    handler: converters.psiToPascal,
    fromType: 'psi',
    toType: 'pascal',
    category: 'Pressure',
    inputLabel: 'psi',
    outputLabel: 'Pa'
  },
  'pascal-psi': {
    label: 'Pascal to PSI',
    handler: converters.pascalToPsi,
    fromType: 'pascal',
    toType: 'psi',
    category: 'Pressure',
    inputLabel: 'Pa',
    outputLabel: 'psi'
  },
};

// Helper to get available unit conversions by category
export const getUnitConversionsByCategory = () => {
  const categories = {};
  Object.entries(unitConversionMap).forEach(([key, value]) => {
    const category = value.category;
    if (!categories[category]) {
      categories[category] = [];
    }
    categories[category].push({ key, ...value });
  });
  return categories;
};

// Helper to get all supported categories
export const getSupportedCategories = () => {
  const categories = new Set();
  Object.values(unitConversionMap).forEach((conv) => {
    categories.add(conv.category);
  });
  return Array.from(categories);
};
