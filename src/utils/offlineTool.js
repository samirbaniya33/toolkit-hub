const appUrl = new URL(import.meta.env.BASE_URL, window.location.origin);

export const canSaveOfflineTool = import.meta.env.PROD && 'serviceWorker' in navigator && 'caches' in window;

function offlineAssets(tool, dataUrls) {
  const assets = document.querySelectorAll('script[type="module"][src], link[rel="modulepreload"], link[rel="stylesheet"], link[rel="icon"]');
  const toolUrl = new URL(`?tool=${tool}`, appUrl);
  return [toolUrl.href, ...dataUrls, ...Array.from(assets, (asset) => asset.href || asset.src)]
    .filter((url) => new URL(url).origin === appUrl.origin);
}

export async function isOfflineToolSaved(tool, dataUrls = []) {
  if (!await navigator.serviceWorker.getRegistration(appUrl)) return false;
  const cache = await caches.open(`toolkit-${tool}`);
  return (await Promise.all(offlineAssets(tool, dataUrls).map((url) => cache.match(url)))).every(Boolean);
}

export async function saveOfflineTool(tool, dataUrls = []) {
  // Keep the existing worker URL so already saved Constitution readers can update.
  await navigator.serviceWorker.register(new URL('constitution-offline.js', appUrl));
  await navigator.serviceWorker.ready;
  const cache = await caches.open(`toolkit-${tool}`);
  const current = new Set(offlineAssets(tool, dataUrls));
  await cache.addAll([...current]);
  await Promise.all((await cache.keys()).filter(({ url }) => !current.has(url)).map((request) => cache.delete(request)));
}
