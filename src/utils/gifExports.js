import { decompressFrame, parseGIF } from 'gifuct-js';
import { createRasterCanvas, encodeRaster } from './rasterImage';

async function readAnimation(file) {
  const data = await file.arrayBuffer();
  const signature = new TextDecoder().decode(data.slice(0, 6));
  if (signature !== 'GIF87a' && signature !== 'GIF89a') throw new Error('Choose a valid GIF file.');
  const gif = parseGIF(data);
  const frames = gif.frames.filter((frame) => frame.image);
  if (!frames.length) throw new Error('The GIF contains no image frames.');
  return { gif, frames, canvas: createRasterCanvas(gif.lsd.width, gif.lsd.height) };
}

async function drawFrames({ gif, frames, canvas }, writeFrame) {
  const context = canvas.getContext('2d', { willReadFrequently: frames.some((frame) => frame.gce?.extras.disposal === 3) });
  const patch = createRasterCanvas(1, 1);
  const patchContext = patch.getContext('2d');
  const background = gif.gct?.[gif.lsd.backgroundColorIndex];

  function restoreBackground(frame, x, y, width, height) {
    if (frame.transparentIndex !== undefined || !background) {
      context.clearRect(x, y, width, height);
    } else {
      context.fillStyle = `rgb(${background.join(',')})`;
      context.fillRect(x, y, width, height);
    }
  }

  try {
    for (const [index, raw] of frames.entries()) {
      const { left, top, width, height } = raw.image.descriptor;
      if (left + width > canvas.width || top + height > canvas.height || width < 1 || height < 1) {
        throw new Error(`GIF frame ${index + 1} has invalid dimensions.`);
      }
      const frame = decompressFrame(raw, gif.gct, true);
      if (index === 0) restoreBackground(frame, 0, 0, canvas.width, canvas.height);
      const previous = frame.disposalType === 3 ? context.getImageData(left, top, width, height) : null;
      patch.width = width;
      patch.height = height;
      patchContext.putImageData(new ImageData(frame.patch, width, height), 0, 0);
      context.drawImage(patch, left, top);
      await writeFrame(canvas, index, (frame.delay || 100) / 1000);
      if (previous) context.putImageData(previous, left, top);
      if (frame.disposalType === 2) restoreBackground(frame, left, top, width, height);
    }
  } finally {
    patch.width = patch.height = 0;
    canvas.width = canvas.height = 0;
  }
}

export async function exportGifFrames(file) {
  const { default: JSZip } = await import('jszip');
  const animation = await readAnimation(file);
  const archive = new JSZip();
  const digits = String(animation.frames.length).length;
  let preview;
  await drawFrames(animation, async (canvas, index) => {
    const blob = await encodeRaster(canvas);
    if (index === 0) preview = blob;
    archive.file(`frame-${String(index + 1).padStart(digits, '0')}.png`, blob);
  });
  const blob = await archive.generateAsync({ type: 'blob' });
  return {
    blob, content: preview, outputType: 'zip', previewType: 'png',
    previewTitle: `Frame 1 of ${animation.frames.length}`,
    filename: file.name.replace(/\.gif$/i, '') + '-frames.zip',
  };
}

export async function exportGifVideo(file) {
  const { BufferTarget, CanvasSource, Mp4OutputFormat, Output, Quality, WebMOutputFormat, canEncodeVideo } = await import('mediabunny');
  const animation = await readAnimation(file);
  // AVC encoders commonly require even dimensions.
  const canvas = createRasterCanvas(Math.ceil(animation.canvas.width / 2) * 2, Math.ceil(animation.canvas.height / 2) * 2);
  const { width, height } = canvas;
  const context = canvas.getContext('2d');
  const quality = new Quality('high');
  const options = { width, height, quality };
  let output;
  try {
    const avc = await canEncodeVideo('avc', options);
    if (!avc && !await canEncodeVideo('vp8', options)) throw new Error('Video export is unavailable in this browser. You can still export the PNG frames.');
    const target = new BufferTarget();
    output = new Output({ target, format: avc ? new Mp4OutputFormat() : new WebMOutputFormat() });
    const source = new CanvasSource(canvas, { codec: avc ? 'avc' : 'vp8', quality });
    output.addVideoTrack(source);
    await output.start();

    let timestamp = 0;
    await drawFrames(animation, async (frame, index, duration) => {
      context.fillStyle = '#fff';
      context.fillRect(0, 0, width, height);
      context.drawImage(frame, 0, 0);
      await source.add(timestamp, duration, { keyFrame: index === 0 });
      timestamp += duration;
    });
    await output.finalize();
    const extension = avc ? 'mp4' : 'webm';
    const blob = new Blob([target.buffer], { type: `video/${extension}` });
    return { blob, content: blob, outputType: extension, filename: file.name.replace(/\.gif$/i, '') + '.' + extension };
  } catch (error) {
    if (output) await output.cancel().catch(() => {});
    throw error;
  } finally {
    canvas.width = canvas.height = 0;
    animation.canvas.width = animation.canvas.height = 0;
  }
}
