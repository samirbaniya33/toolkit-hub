const rasterTypes = {
  avif: 'image/avif', bmp: 'image/bmp', gif: 'image/gif', jpeg: 'image/jpeg', jpg: 'image/jpeg',
  png: 'image/png', svg: 'image/svg+xml', webp: 'image/webp',
};

export function createRasterCanvas(width, height) {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1
    || Math.max(width, height) > 16384 || width * height > 64_000_000) {
    throw new Error('Choose an image size between 1 and 16,384 pixels per side, up to 64 megapixels.');
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

export function encodeRaster(canvas, type = 'image/png', quality = 0.92) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob?.type === type) resolve(blob);
      else reject(new Error('The image could not be encoded.'));
    }, type, quality);
  });
}

async function decodeHeif(file) {
  const { default: runtime } = await import('libheif-js/wasm-bundle.js');
  const heif = await runtime;
  const decoder = new heif.HeifDecoder();
  let images = [];
  try {
    images = decoder.decode(new Uint8Array(await file.arrayBuffer()));
    const image = images.find((candidate) => candidate.is_primary()) ?? images[0];
    if (!image) throw new Error('The HEIC image could not be decoded.');
    const canvas = createRasterCanvas(image.get_width(), image.get_height());
    const context = canvas.getContext('2d');
    const pixels = context.createImageData(canvas.width, canvas.height);
    const decoded = await new Promise((resolve) => image.display(pixels, resolve));
    if (!decoded) throw new Error('The HEIC image could not be decoded.');
    context.putImageData(pixels, 0, 0);
    return canvas;
  } finally {
    for (const image of images) image.free();
    if (decoder.decoder) heif.heif_context_free(decoder.decoder);
  }
}

async function decodeTiff(file) {
  const { default: tiff } = await import('utif');
  const buffer = await file.arrayBuffer();
  const directories = tiff.decode(buffer);
  const page = directories.find((directory) => directory.t256?.[0] && directory.t257?.[0]);
  if (!page) throw new Error('No image was found in the TIFF.');
  const canvas = createRasterCanvas(page.t256[0], page.t257[0]);
  tiff.decodeImage(buffer, page, directories);
  if (!page.data?.length) throw new Error('The TIFF image could not be decoded.');
  const image = new ImageData(new Uint8ClampedArray(tiff.toRGBA8(page)), canvas.width, canvas.height);
  canvas.getContext('2d').putImageData(image, 0, 0);
  return canvas;
}

async function decodeBrowserImage(file, type, size) {
  const url = URL.createObjectURL(type && file.type !== type ? new Blob([file], { type }) : file);
  const image = new Image();
  try {
    image.src = url;
    await image.decode().catch(() => { throw new Error('The browser could not open this image.'); });
    const sourceWidth = image.naturalWidth;
    const sourceHeight = image.naturalHeight;
    const width = size.width || (size.height ? Math.max(1, Math.round(size.height * sourceWidth / sourceHeight)) : sourceWidth);
    const height = size.height || (size.width ? Math.max(1, Math.round(size.width * sourceHeight / sourceWidth)) : sourceHeight);
    const canvas = createRasterCanvas(width, height);
    const scale = Math.min(width / sourceWidth, height / sourceHeight);
    const drawWidth = sourceWidth * scale;
    const drawHeight = sourceHeight * scale;
    canvas.getContext('2d').drawImage(image, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function rasterizeImage(file, size = {}) {
  const extension = file.name.split('.').pop().toLowerCase();
  if (['heic', 'heif'].includes(extension) || /^image\/hei[cf]$/.test(file.type)) return decodeHeif(file);
  if (['tiff', 'tif'].includes(extension) || file.type === 'image/tiff') return decodeTiff(file);
  return decodeBrowserImage(file, rasterTypes[extension], size);
}

export async function convertRasterImage(file, format, options) {
  const canvas = await rasterizeImage(file, typeof options === 'object' ? options : {});
  try {
    if (format === 'jpeg') {
      const context = canvas.getContext('2d');
      context.globalCompositeOperation = 'destination-over';
      context.fillStyle = '#fff';
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
    const blob = await encodeRaster(canvas, `image/${format}`, typeof options === 'number' ? options : undefined);
    const extension = format === 'jpeg' ? 'jpg' : format;
    return { blob, content: blob, outputType: format, filename: `${file.name.replace(/\.[^.]+$/, '')}.${extension}` };
  } finally {
    canvas.width = canvas.height = 0;
  }
}
