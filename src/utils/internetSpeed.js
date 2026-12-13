import {
  maximumTestBytes, minimumTestBytes, speedTestByteCount, speedTestMarker, speedTestPath,
} from './speedTestLimits';

const maximumParallel = 3;
const timeoutMs = 20_000;
const targetTransferMs = 1500;

function requestUrl(bytes) {
  const url = new URL(speedTestPath, window.location.origin);
  url.searchParams.set('sample', `${Date.now()}-${Math.random().toString(36).slice(2)}`);
  if (bytes) url.searchParams.set('bytes', String(bytes));
  return url;
}

async function testRequest(url, options) {
  const response = await fetch(url, { cache: 'no-store', redirect: 'error', ...options });
  if (!response.ok || response.headers.get(speedTestMarker) !== '1') {
    await response.body?.cancel();
    throw new Error('The Toolkit Hub test endpoint is unavailable on this site.');
  }
  return response;
}

function randomPayload(bytes) {
  const data = new Uint8Array(bytes);
  for (let offset = 0; offset < data.length; offset += 65536) {
    crypto.getRandomValues(data.subarray(offset, offset + 65536));
  }
  return data;
}

async function checkDownload(bytes, signal) {
  const response = await testRequest(requestUrl(bytes), { signal });
  const received = (await response.arrayBuffer()).byteLength;
  if (received !== bytes) throw new Error('The download sample was incomplete.');
}

async function checkUpload(payload, signal) {
  const response = await testRequest(requestUrl(payload.byteLength), {
    method: 'POST',
    headers: { 'Content-Type': 'application/octet-stream' },
    body: payload,
    signal,
  });
  if (Number(response.headers.get(speedTestByteCount)) !== payload.byteLength) {
    throw new Error('The server did not confirm the complete upload.');
  }
}

async function measureTransfer(direction, bytes, count, signal) {
  const payload = direction === 'upload' ? randomPayload(bytes) : null;
  const batch = new AbortController();
  const deadline = AbortSignal.any([signal, batch.signal, AbortSignal.timeout(timeoutMs)]);
  const start = performance.now();
  try {
    await Promise.all(Array.from({ length: count }, () => (
      payload ? checkUpload(payload, deadline) : checkDownload(bytes, deadline)
    )));
  } finally {
    batch.abort();
  }
  return Math.max(1, performance.now() - start);
}

async function measureSpeed(direction, signal) {
  const probeMs = await measureTransfer(direction, minimumTestBytes, 1, signal);
  const estimate = Math.ceil(minimumTestBytes * targetTransferMs / probeMs);
  const target = Math.max(minimumTestBytes, Math.min(estimate, maximumTestBytes * maximumParallel));
  const count = Math.ceil(target / maximumTestBytes);
  const bytes = Math.min(maximumTestBytes, Math.ceil(target / count));
  const elapsed = await measureTransfer(direction, bytes, count, signal);
  return bytes * count * 8 / (elapsed * 1000);
}

export async function measureInternetSpeed(signal, onMeasurement) {
  // Establish the connection before collecting response times.
  await testRequest(requestUrl(), {
    method: 'HEAD', signal: AbortSignal.any([signal, AbortSignal.timeout(timeoutMs)]),
  });

  const timings = [];
  for (let sample = 0; sample < 5; sample++) {
    const start = performance.now();
    await testRequest(requestUrl(), {
      method: 'HEAD', signal: AbortSignal.any([signal, AbortSignal.timeout(timeoutMs)]),
    });
    timings.push(performance.now() - start);
  }
  timings.sort((a, b) => a - b);
  onMeasurement('response', timings[2]);
  onMeasurement('download', await measureSpeed('download', signal));
  onMeasurement('upload', await measureSpeed('upload', signal));
}
