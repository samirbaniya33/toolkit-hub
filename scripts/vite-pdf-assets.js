import { readFileSync, readdirSync } from 'node:fs';
import { extname } from 'node:path';

const packageUrl = new URL('.', import.meta.resolve('pdfjs-dist/package.json'));
const { version } = JSON.parse(readFileSync(new URL('package.json', packageUrl), 'utf8'));
const assetDirectory = `pdf-engine/${version}/`;
const mimeTypes = {
  '.mjs': 'text/javascript',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.wasm': 'application/wasm',
};

export function pdfAssets() {
  const files = new Map();
  const runtimeFiles = ['build/pdf.min.mjs', 'build/pdf.worker.min.mjs'];
  const licenseFiles = ['LICENSE'];

  for (const directory of ['cmaps', 'standard_fonts', 'iccs', 'wasm']) {
    for (const name of readdirSync(new URL(`${directory}/`, packageUrl))) {
      const path = `${directory}/${name}`;
      if (name.startsWith('LICENSE')) licenseFiles.push(path);
      else if (!name.startsWith('quickjs-')) runtimeFiles.push(path);
    }
  }

  for (const path of [...runtimeFiles, ...licenseFiles]) {
    files.set(path, readFileSync(new URL(path, packageUrl)));
  }
  files.set('offline-assets.json', JSON.stringify(runtimeFiles));

  return {
    name: 'toolkit-pdf-assets',
    configureServer(server) {
      const basePath = new URL(server.config.base, 'http://localhost').pathname;
      const prefix = `${basePath}${assetDirectory}`;
      server.middlewares.use((request, response, next) => {
        const path = new URL(request.url, 'http://localhost').pathname;
        if (!path.startsWith(prefix)) return next();
        const file = path.slice(prefix.length);
        const data = files.get(file);
        if (!data) return next();
        response.setHeader('Content-Type', mimeTypes[extname(file)] ?? 'application/octet-stream');
        response.end(data);
      });
    },
    generateBundle() {
      for (const [path, source] of files) {
        this.emitFile({ type: 'asset', fileName: `${assetDirectory}${path}`, source });
      }
    },
  };
}
