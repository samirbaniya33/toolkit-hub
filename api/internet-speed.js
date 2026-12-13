import { randomBytes } from 'node:crypto';
import {
  maximumTestBytes, minimumTestBytes, speedTestByteCount, speedTestMarker,
} from '../src/utils/speedTestLimits.js';

let downloadPayload;

function requestedBytes(request) {
  const url = new URL(request.url, 'http://localhost');
  const bytes = Number(url.searchParams.get('bytes'));
  return Number.isSafeInteger(bytes) && bytes >= minimumTestBytes && bytes <= maximumTestBytes ? bytes : 0;
}

export default async function internetSpeed(request, response) {
  response.setHeader('Cache-Control', 'no-store, no-transform');
  response.setHeader(speedTestMarker, '1');

  if (request.method === 'HEAD') {
    response.statusCode = 204;
    response.end();
    return;
  }

  if (request.method !== 'GET' && request.method !== 'POST') {
    response.setHeader('Allow', 'GET, HEAD, POST');
    response.statusCode = 405;
    response.end();
    return;
  }

  const bytes = requestedBytes(request);
  if (!bytes) {
    response.statusCode = 400;
    response.end();
    return;
  }

  if (request.method === 'GET') {
    // An incompressible payload keeps the byte count representative of the transfer.
    downloadPayload ??= randomBytes(maximumTestBytes);
    response.setHeader('Content-Type', 'application/octet-stream');
    response.setHeader('Content-Length', bytes);
    response.end(downloadPayload.subarray(0, bytes));
    return;
  }

  if (request.headers['content-type'] !== 'application/octet-stream') {
    response.statusCode = 415;
    response.end();
    return;
  }

  const contentLength = request.headers['content-length'];
  if (contentLength != null && Number(contentLength) !== bytes) {
    response.statusCode = 400;
    response.end();
    return;
  }

  let received = 0;
  try {
    for await (const chunk of request) {
      received += chunk.length;
      if (received > bytes) {
        response.statusCode = 413;
        response.end();
        return;
      }
    }
  } catch {
    if (!response.destroyed) {
      response.statusCode = 400;
      response.end();
    }
    return;
  }

  if (received !== bytes) {
    response.statusCode = 400;
    response.end();
    return;
  }

  response.setHeader(speedTestByteCount, received);
  response.statusCode = 204;
  response.end();
}
