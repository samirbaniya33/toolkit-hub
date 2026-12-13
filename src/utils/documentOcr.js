import { createWorker, OEM, PSM } from 'tesseract.js';
import { ocrCoreUrl, ocrLanguagePath, ocrWorkerUrl } from './documentOcrAssets';
import { renderScanPage } from './documentScan';

export async function recognizeScanPages(pages, { signal, onProgress, onPage }) {
  signal.throwIfAborted();
  let rejectJob;
  const interrupted = new Promise((_, reject) => { rejectJob = reject; });
  const abort = () => rejectJob(signal.reason);
  signal.addEventListener('abort', abort, { once: true });

  let worker;
  let currentPage = 0;
  try {
    const initialize = createWorker('eng', OEM.LSTM_ONLY, {
      workerPath: ocrWorkerUrl,
      corePath: ocrCoreUrl,
      langPath: ocrLanguagePath,
      workerBlobURL: false,
      cacheMethod: 'none',
      errorHandler: (reason) => rejectJob(new Error(String(reason))),
      logger: ({ status, progress }) => {
        if (status === 'recognizing text') onProgress(currentPage, progress);
      },
    }).then(async (instance) => {
      if (signal.aborted) await instance.terminate();
      return instance;
    });
    worker = await Promise.race([initialize, interrupted]);
    signal.throwIfAborted();
    await Promise.race([worker.setParameters({ tessedit_pageseg_mode: PSM.AUTO }), interrupted]);

    for (const [index, page] of pages.entries()) {
      currentPage = index;
      onProgress(index, 0);
      const canvas = await renderScanPage(page);
      signal.throwIfAborted();
      const result = await Promise.race([worker.recognize(canvas, {}, { text: true, blocks: true }), interrupted]);
      signal.throwIfAborted();

      const lines = (result.data.blocks ?? []).flatMap((block) => block.paragraphs)
        .flatMap((paragraph) => paragraph.lines)
        .filter((line) => line.text.trim())
        .map(({ text, bbox }) => ({
          text: text.trim(),
          left: bbox.x0 / canvas.width,
          top: bbox.y0 / canvas.height,
          right: bbox.x1 / canvas.width,
          bottom: bbox.y1 / canvas.height,
        }));
      onPage(page.id, {
        text: lines.length ? lines.map(({ text }) => text).join('\n') : result.data.text.trim(),
        lines,
      });
    }
  } finally {
    signal.removeEventListener('abort', abort);
    await worker?.terminate();
  }
}
