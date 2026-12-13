import internetSpeed from '../api/internet-speed.js';
import { speedTestPath } from '../src/utils/speedTestLimits.js';

function registerEndpoint(server) {
  server.middlewares.use((request, response, next) => {
    if (new URL(request.url, 'http://localhost').pathname !== speedTestPath) return next();
    void internetSpeed(request, response).catch(next);
  });
}

export function internetSpeedEndpoint() {
  return {
    name: 'toolkit-internet-speed',
    configureServer: registerEndpoint,
    configurePreviewServer: registerEndpoint,
  };
}
