// Helper function to download files
export const downloadFile = (blob, filename) => {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  // Delay revoke to avoid premature cancellation in some browsers.
  setTimeout(() => {
    window.URL.revokeObjectURL(url);
  }, 1000);
};

// Helper function to create text file from conversion result
const createResultFile = (inputValue, inputUnit, outputValue, outputUnit, category) => {
  const content = `Unit Conversion Result
Category: ${category}
Input: ${inputValue} ${inputUnit}
Output: ${outputValue} ${outputUnit}
Converted at: ${new Date().toLocaleString()}`;

  const blob = new Blob([content], { type: 'text/plain' });
  return blob;
};

// Length Conversions
export const meterToFeet = (value) => value * 3.28084;
export const feetToMeter = (value) => value / 3.28084;
export const meterToInch = (value) => value * 39.3701;
export const inchToMeter = (value) => value / 39.3701;
export const kilometerToMile = (value) => value * 0.621371;
export const mileToKilometer = (value) => value / 0.621371;
export const centimeterToInch = (value) => value * 0.393701;
export const inchToCentimeter = (value) => value / 0.393701;

// Weight/Mass Conversions
export const kilogramToPound = (value) => value * 2.20462;
export const poundToKilogram = (value) => value / 2.20462;
export const gramToOunce = (value) => value * 0.035274;
export const ounceToGram = (value) => value / 0.035274;
export const tonToKilogram = (value) => value * 1000;
export const kilogramToTon = (value) => value / 1000;

// Temperature Conversions
export const celsiusToFahrenheit = (value) => (value * 9/5) + 32;
export const fahrenheitToCelsius = (value) => (value - 32) * 5/9;
export const celsiusToKelvin = (value) => value + 273.15;
export const kelvinToCelsius = (value) => value - 273.15;
export const fahrenheitToKelvin = (value) => (value - 32) * 5/9 + 273.15;
export const kelvinToFahrenheit = (value) => (value - 273.15) * 9/5 + 32;

// Area Conversions
export const sqmeterToSqfeet = (value) => value * 10.7639;
export const sqfeetToSqmeter = (value) => value / 10.7639;
export const hectareToAcre = (value) => value * 2.47105;
export const acreToHectare = (value) => value / 2.47105;
export const sqkmToSqmile = (value) => value * 0.386102;
export const sqmileToSqkm = (value) => value / 0.386102;

// Volume Conversions
export const literToGallon = (value) => value * 0.264172;
export const gallonToLiter = (value) => value / 0.264172;
export const mlToFloz = (value) => value * 0.033814;
export const flozToMl = (value) => value / 0.033814;
export const cubicmeterToLiter = (value) => value * 1000;
export const literToCubicmeter = (value) => value / 1000;

// Speed Conversions
export const kmhToMph = (value) => value * 0.621371;
export const mphToKmh = (value) => value / 0.621371;
export const msToKmh = (value) => value * 3.6;
export const kmhToMs = (value) => value / 3.6;

// Time Conversions
export const secondToMinute = (value) => value / 60;
export const minuteToSecond = (value) => value * 60;
export const minuteToHour = (value) => value / 60;
export const hourToMinute = (value) => value * 60;
export const hourToDay = (value) => value / 24;
export const dayToHour = (value) => value * 24;

// Data/Storage Conversions
export const byteToKilobyte = (value) => value / 1024;
export const kilobyteToByte = (value) => value * 1024;
export const kilobytToMegabyte = (value) => value / 1024;
export const megabyteToKilobyte = (value) => value * 1024;
export const megabyteToGigabyte = (value) => value / 1024;
export const gigabyteToMegabyte = (value) => value * 1024;
export const gigabyteToTerabyte = (value) => value / 1024;
export const terabyteToGigabyte = (value) => value * 1024;

// Energy Conversions
export const jouleToCalorie = (value) => value * 0.239006;
export const calorieToJoule = (value) => value / 0.239006;
export const kwhToJoule = (value) => value * 3600000;
export const jouleToKwh = (value) => value / 3600000;

// Pressure Conversions
export const pascalToBar = (value) => value / 100000;
export const barToPascal = (value) => value * 100000;
export const psiToPascal = (value) => value * 6894.76;
export const pascalToPsi = (value) => value / 6894.76;

// Note: Unit conversions work differently - they don't take File objects
// Instead, they take numeric values and return converted numeric values
// The "WithPreview" versions will handle UI integration
