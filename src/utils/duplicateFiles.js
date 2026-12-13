const chunkSize = 1024 * 1024;

function filePath(file) {
  return file.webkitRelativePath || file.name;
}

async function readChunk(file, start, signal, unreadable) {
  signal.throwIfAborted();
  const end = Math.min(start + chunkSize, file.size);
  try {
    const bytes = new Uint8Array(await file.slice(start, end).arrayBuffer());
    signal.throwIfAborted();
    if (bytes.length === end - start) return bytes;
  } catch {
    signal.throwIfAborted();
  }
  unreadable.add(file);
  return null;
}

// This fingerprint only narrows the candidates. Every match is verified byte for byte.
async function fingerprint(file, signal, unreadable) {
  let hash = 2166136261;
  for (let start = 0; start < file.size; start += chunkSize) {
    const bytes = await readChunk(file, start, signal, unreadable);
    if (!bytes) return null;
    for (const byte of bytes) {
      hash = Math.imul(hash ^ byte, 16777619);
    }
  }
  return hash;
}

async function sameContents(first, second, signal, unreadable) {
  for (let start = 0; start < first.size; start += chunkSize) {
    const [a, b] = await Promise.all([
      readChunk(first, start, signal, unreadable),
      readChunk(second, start, signal, unreadable),
    ]);
    if (!a || !b) return false;

    const wordCount = Math.floor(a.length / 4);
    const firstWords = new Uint32Array(a.buffer, 0, wordCount);
    const secondWords = new Uint32Array(b.buffer, 0, wordCount);
    for (let index = 0; index < wordCount; index++) {
      if (firstWords[index] !== secondWords[index]) return false;
    }
    for (let index = wordCount * 4; index < a.length; index++) {
      if (a[index] !== b[index]) return false;
    }
  }
  return true;
}

async function addToVerifiedGroup(file, groups, signal, unreadable) {
  for (const group of groups) {
    for (const member of group) {
      if (unreadable.has(member)) continue;
      if (await sameContents(file, member, signal, unreadable)) {
        group.push(file);
        return;
      }
      if (unreadable.has(file)) return;
      // If a prior member can no longer be read, try another copy from that group.
      if (!unreadable.has(member)) break;
    }
  }
  groups.push([file]);
}

export async function findDuplicateFiles(files, signal, onProgress) {
  const bySize = new Map();
  const unreadable = new Set();
  const verified = [];

  for (const file of files) {
    if (!bySize.has(file.size)) bySize.set(file.size, []);
    bySize.get(file.size).push(file);
  }

  const candidates = [...bySize.values()].filter((bucket) => bucket.length > 1);
  const total = candidates.reduce((count, bucket) => count + bucket.length, 0);
  let inspected = 0;
  onProgress({ label: 'Comparing files', done: inspected, total });

  for (const bucket of candidates) {
    const byFingerprint = new Map();
    for (const file of bucket) {
      signal.throwIfAborted();
      const hash = await fingerprint(file, signal, unreadable);
      if (hash !== null) {
        if (!byFingerprint.has(hash)) byFingerprint.set(hash, []);
        byFingerprint.get(hash).push(file);
      }
      onProgress({ label: 'Comparing files', done: ++inspected, total });
    }

    for (const equalFingerprints of byFingerprint.values()) {
      if (equalFingerprints.length < 2) continue;
      onProgress({ label: 'Verifying identical contents', done: inspected, total });
      const groups = [];
      for (const file of equalFingerprints) {
        signal.throwIfAborted();
        await addToVerifiedGroup(file, groups, signal, unreadable);
      }
      verified.push(...groups);
    }
  }

  const groups = verified
    .map((group) => group.filter((file) => !unreadable.has(file)))
    .filter((group) => group.length > 1)
    .map((group) => ({
      bytes: group[0].size,
      paths: group.map(filePath).sort((a, b) => a.localeCompare(b)),
    }))
    .sort((a, b) => (b.paths.length - 1) * b.bytes - (a.paths.length - 1) * a.bytes
      || a.paths[0].localeCompare(b.paths[0]));

  return { groups, unreadable: [...unreadable].map(filePath).sort((a, b) => a.localeCompare(b)) };
}
