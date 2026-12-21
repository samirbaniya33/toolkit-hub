export const morseAlphabet = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....',
  I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.',
  Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
  Y: '-.--', Z: '--..',
  0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....',
  6: '-....', 7: '--...', 8: '---..', 9: '----.',
  '.': '.-.-.-', ',': '--..--', '?': '..--..', "'": '.----.', '/': '-..-.',
  '(': '-.--.', ')': '-.--.-', ':': '---...', '=': '-...-', '+': '.-.-.',
  '-': '-....-', '"': '.-..-.', '@': '.--.-.', É: '..-..',
};

const charactersByCode = new Map(Object.entries(morseAlphabet).map(([character, code]) => [code, character]));

export function textToMorse(input) {
  const unknown = new Set();
  const words = input.trim().split(/\s+/u).map((word) => Array.from(word).flatMap((character) => {
    const code = morseAlphabet[character.toUpperCase()];
    if (code) return [code];
    unknown.add(character);
    return [];
  })).filter((word) => word.length);
  const morse = words.map((word) => word.join(' ')).join(' / ');
  return { output: morse, morse, unknown: [...unknown] };
}

export function morseToText(input) {
  const normalized = input.trim().replace(/[·•]/gu, '.').replace(/[–—−]/gu, '-');
  const unknown = new Set();
  const words = normalized.split(/\/|[ \t]{3,}|\r?\n/u)
    .map((word) => word.trim().split(/\s+/u).filter(Boolean)).filter((word) => word.length);
  const output = words.map((word) => word.map((code) => {
    if (charactersByCode.has(code)) return charactersByCode.get(code);
    unknown.add(code);
    return '�';
  }).join('')).join(' ');
  return { output, morse: words.map((word) => word.join(' ')).join(' / '), unknown: [...unknown] };
}

export function makeMorseAudio(morse, wordsPerMinute) {
  const words = morse.split(' / ').filter(Boolean);
  const sampleRate = 12000;
  const dotSamples = Math.round(sampleRate * 1.2 / wordsPerMinute);
  const segments = [];

  words.forEach((word, wordIndex) => {
    if (wordIndex) segments.push(-7);
    word.split(' ').forEach((letter, letterIndex) => {
      if (letterIndex) segments.push(-3);
      Array.from(letter).forEach((mark, index) => {
        if (index) segments.push(-1);
        segments.push(mark === '-' ? 3 : 1);
      });
    });
  });

  const sampleCount = dotSamples * segments.reduce((total, units) => total + Math.abs(units), 0);
  if (sampleCount > sampleRate * 180) throw new Error('Audio is limited to three minutes. Shorten the message or increase the speed.');

  const data = new ArrayBuffer(44 + sampleCount * 2);
  const header = new DataView(data);
  for (const [offset, label] of [[0, 'RIFF'], [8, 'WAVE'], [12, 'fmt '], [36, 'data']]) {
    Array.from(label).forEach((character, index) => header.setUint8(offset + index, character.charCodeAt(0)));
  }
  header.setUint32(4, data.byteLength - 8, true);
  header.setUint32(16, 16, true);
  header.setUint16(20, 1, true);
  header.setUint16(22, 1, true);
  header.setUint32(24, sampleRate, true);
  header.setUint32(28, sampleRate * 2, true);
  header.setUint16(32, 2, true);
  header.setUint16(34, 16, true);
  header.setUint32(40, sampleCount * 2, true);

  let offset = 44;
  for (const units of segments) {
    const length = Math.abs(units) * dotSamples;
    if (units > 0) {
      for (let i = 0; i < length; i++) {
        const envelope = Math.min(1, i / 48, (length - 1 - i) / 48);
        header.setInt16(offset + i * 2, Math.sin(2 * Math.PI * 650 * i / sampleRate) * envelope * 10000, true);
      }
    }
    offset += length * 2;
  }
  return new Blob([data], { type: 'audio/wav' });
}
