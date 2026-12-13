import workerAsset from 'tesseract.js/dist/worker.min.js?url';
import coreAsset from 'tesseract.js-core/tesseract-core-lstm.wasm.js?url';
import fontKitAsset from '@pdf-lib/fontkit/dist/fontkit.umd.min.js?url';

const base = new URL(import.meta.env.BASE_URL, window.location.origin);
const assetUrl = (path) => new URL(path, base).href;

export const ocrWorkerUrl = assetUrl(workerAsset);
export const ocrCoreUrl = assetUrl(coreAsset);
export const ocrLanguagePath = assetUrl('scanner-ocr/tessdata-4.1.0');
export const ocrFontUrl = assetUrl('scanner-ocr/NotoSans-Regular.ttf');
export const ocrFontKitUrl = assetUrl(fontKitAsset);
export const ocrOfflineAssets = [ocrWorkerUrl, ocrCoreUrl, `${ocrLanguagePath}/eng.traineddata.gz`, ocrFontUrl, ocrFontKitUrl];
