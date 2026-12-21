const rasterFormats = [
  ['heic', 'HEIC'], ['avif', 'AVIF'], ['tiff', 'TIFF'], ['bmp', 'BMP'], ['svg', 'SVG'],
];
const rasterRoutes = rasterFormats.flatMap(([from, label]) =>
  (from === 'svg' ? ['png'] : ['jpeg', 'png']).map((to) => ({
    key: `${from}-${to}`, label: `${label} to ${to === 'jpeg' ? 'JPG' : 'PNG'}`,
    fromType: from, toType: to, hasQuality: to === 'jpeg',
    description: { heic: 'Exports the primary photo.', tiff: 'Exports the first image in the TIFF.' }[from],
    convert: async (file, options) => (await import('./rasterImage')).convertRasterImage(file, to, options),
  }))
);
const routes = [
  ...rasterRoutes,
  {
    key: 'gif-frames', label: 'GIF to PNG Frames', fromType: 'gif', toType: 'zip',
    description: 'Download a ZIP with one PNG per frame.',
    convert: async (file) => (await import('./gifExports')).exportGifFrames(file),
  },
  {
    key: 'gif-video', label: 'GIF to Video', fromType: 'gif', toType: 'video',
    description: 'Export one playthrough as MP4 or WebM, depending on browser support.',
    convert: async (file) => (await import('./gifExports')).exportGifVideo(file),
  },
];

export const extraImagePreviews = Object.fromEntries(routes.map(({ key, convert }) => [key, convert]));
export const extraImageConversionMap = Object.fromEntries(routes.map(({ key, convert, ...metadata }) => [
  key, { ...metadata, handler: async (file, options) => (await convert(file, options)).blob },
]));

export const imagesToPdfTool = {
  key: 'images-pdf', label: 'Multiple Images to PDF', fromType: 'images', toType: 'pdf',
  category: 'Image Conversions',
};
