import { PageSizes, PDFDocument } from 'pdf-lib';
import { encodeRaster, rasterizeImage } from './rasterImage';

export async function imagesToPdf(files) {
  const document = await PDFDocument.create();
  for (const file of files) {
    let canvas;
    try {
      canvas = await rasterizeImage(file);
      const image = await document.embedPng(await (await encodeRaster(canvas)).arrayBuffer());
      const dimensions = image.width > image.height ? [...PageSizes.A4].reverse() : PageSizes.A4;
      const [width, height] = dimensions;
      const page = document.addPage(dimensions);
      const size = image.scaleToFit(width - 48, height - 48);
      page.drawImage(image, { x: (width - size.width) / 2, y: (height - size.height) / 2, ...size });
    } catch (error) {
      throw new Error(`${file.name}: ${error.message}`, { cause: error });
    } finally {
      if (canvas) canvas.width = canvas.height = 0;
    }
  }
  return new Blob([await document.save()], { type: 'application/pdf' });
}
