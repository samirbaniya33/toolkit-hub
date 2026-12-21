export function getVideoExportType() {
  if (!window.MediaRecorder || !window.AudioContext || !HTMLCanvasElement.prototype.captureStream) return '';

  return ['video/mp4;codecs=avc1,mp4a.40.2', 'video/webm', 'video/mp4']
    .find((type) => MediaRecorder.isTypeSupported(type)) || '';
}

export function getAudioExportType() {
  if (!window.MediaRecorder || !window.AudioContext) return '';
  return ['audio/mp4;codecs=mp4a.40.2', 'audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4', 'audio/webm']
    .find((type) => MediaRecorder.isTypeSupported(type)) || '';
}

function waitForVideo(video, event, signal, update) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => finish(new Error('The video took too long to load or seek.')), 15000);
    const ready = () => finish();
    const failed = () => finish(new Error('Your browser could not read this video.'));
    const cancelled = () => finish(signal.reason);

    function finish(error) {
      clearTimeout(timeout);
      video.removeEventListener(event, ready);
      video.removeEventListener('error', failed);
      signal.removeEventListener('abort', cancelled);
      if (error) reject(error);
      else resolve();
    }

    if (signal.aborted) {
      cancelled();
      return;
    }

    video.addEventListener(event, ready, { once: true });
    video.addEventListener('error', failed, { once: true });
    signal.addEventListener('abort', cancelled, { once: true });
    update();
  });
}

function recordClip(video, drawFrame, recorder, { start, end, signal, onProgress, rate }) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let frame;
    let timeout;

    function finish(error) {
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      signal.removeEventListener('abort', cancel);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      video.removeEventListener('ended', stop);
      video.removeEventListener('error', fail);
      recorder.ondataavailable = null;
      recorder.onerror = null;
      recorder.onstop = null;
      video.pause();
      if (recorder.state !== 'inactive') recorder.stop();
      if (error) reject(error);
      else resolve(new Blob(chunks, { type: recorder.mimeType }));
    }

    function cancel() {
      finish(signal.reason);
    }

    function fail() {
      finish(new Error('Video export was interrupted.'));
    }

    function onVisibilityChange() {
      if (document.hidden) finish(new Error('Keep this tab active while exporting and try again.'));
    }

    function stop() {
      cancelAnimationFrame(frame);
      video.pause();
      if (recorder.state !== 'inactive') recorder.stop();
    }

    function draw() {
      if (video.currentTime >= end || video.ended) {
        stop();
        return;
      }

      drawFrame?.();
      onProgress(Math.max(0, (video.currentTime - start) / (end - start)));
      frame = requestAnimationFrame(draw);
    }

    if (signal.aborted) {
      cancel();
      return;
    }

    if (document.hidden) {
      onVisibilityChange();
      return;
    }

    signal.addEventListener('abort', cancel, { once: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    video.addEventListener('ended', stop, { once: true });
    video.addEventListener('error', fail, { once: true });
    recorder.ondataavailable = ({ data }) => {
      if (data.size) chunks.push(data);
    };
    recorder.onerror = fail;
    recorder.onstop = () => {
      finish(chunks.length ? null : new Error('The browser produced an empty clip.'));
    };
    timeout = setTimeout(fail, ((end - start) / rate + 15) * 1000);

    try {
      recorder.start();
      drawFrame?.();
      video.play().then(() => {
        if (!signal.aborted && recorder.state === 'recording') frame = requestAnimationFrame(draw);
      }, fail);
    } catch {
      fail();
    }
  });
}

export async function trimVideo({ url, mimeType, start, end, onProgress, signal, rate = 1, audioOnly = false }) {
  const video = document.createElement('video');
  video.playsInline = true;
  video.preload = 'auto';
  const audio = new AudioContext();
  let stream;

  try {
    await Promise.all([
      audio.resume(),
      waitForVideo(video, 'loadeddata', signal, () => { video.src = url; }),
    ]);
    if (start > 0) {
      await waitForVideo(video, 'seeked', signal, () => { video.currentTime = start; });
    }
    signal.throwIfAborted();

    if (audioOnly && video.audioTracks?.length === 0) throw new Error('This video has no audio track.');
    video.playbackRate = rate;
    video.preservesPitch = true;
    const outputAudio = audio.createMediaStreamDestination();
    audio.createMediaElementSource(video).connect(outputAudio);
    stream = outputAudio.stream;

    let drawFrame;
    if (!audioOnly) {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (!context || !canvas.width || !canvas.height) throw new Error('No video track was available for export.');
      stream = canvas.captureStream(30);
      outputAudio.stream.getAudioTracks().forEach((track) => stream.addTrack(track));
      drawFrame = () => context.drawImage(video, 0, 0, canvas.width, canvas.height);
    }
    const recorder = new MediaRecorder(stream, { mimeType });

    return await recordClip(video, drawFrame, recorder, { start, end, signal, onProgress, rate });
  } finally {
    video.pause();
    video.removeAttribute('src');
    video.load();
    stream?.getTracks().forEach((track) => track.stop());
    void audio.close().catch(() => {});
  }
}
