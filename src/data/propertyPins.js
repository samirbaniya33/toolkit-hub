export const propertyPinAssets = Array.from('123456789', (prefix) => (
  new URL(`property-pins/${prefix}.json`, new URL(import.meta.env.BASE_URL, window.location.origin)).href
));

export const propertyPinSource = 'https://data.gov.in/resource/all-india-pincode-directory-till-last-month';
export const propertyPinLicense = 'https://www.data.gov.in/Godl';

const directoryRequests = new Map();

export async function lookUpPropertyPin(pin) {
  const url = propertyPinAssets[Number(pin[0]) - 1];
  if (!url) return [];

  if (!directoryRequests.has(url)) {
    directoryRequests.set(url, fetch(url).then((response) => {
      if (!response.ok) throw new Error('PIN directory is unavailable');
      return response.json();
    }).catch((error) => {
      directoryRequests.delete(url);
      throw error;
    }));
  }

  return (await directoryRequests.get(url))[pin] ?? [];
}
