#!/usr/bin/env node
// Builds the offline dictionary data in public/dictionary/ from free sources:
//   English: Princeton WordNet 3.1           (WordNet license, see en/LICENSE.txt)
//   Hindi:   English Wiktionary via kaikki.org (CC BY-SA 4.0)
//   Marathi: English Wiktionary via kaikki.org (CC BY-SA 4.0)
//
// Usage: npm run build:dictionary
// Sources are downloaded once into node_modules/.cache/dictionary-sources/.
// The generated files are committed, so the app itself never needs the network.

import { createReadStream, createWriteStream, existsSync } from 'node:fs';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { execFileSync } from 'node:child_process';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { foldRoman, normalizeWord, romanShardKey, shardKey } from '../src/utils/dictionaryData.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, 'node_modules/.cache/dictionary-sources');
const OUT = path.join(ROOT, 'public/dictionary');

const SOURCES = {
  wordnet: 'https://wordnetcode.princeton.edu/wn3.1.dict.tar.gz',
  hi: 'https://kaikki.org/dictionary/Hindi/kaikki.org-dictionary-Hindi.jsonl',
  mr: 'https://kaikki.org/dictionary/Marathi/kaikki.org-dictionary-Marathi.jsonl',
};

const MAX_SYNONYMS = 12;
const MAX_EXAMPLES = 2;

async function download(url) {
  const file = path.join(CACHE, path.basename(new URL(url).pathname));
  if (existsSync(file)) return file;
  console.log(`Downloading ${url}`);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Download failed (${response.status}): ${url}`);
  await pipeline(Readable.fromWeb(response.body), createWriteStream(`${file}.part`));
  execFileSync('mv', [`${file}.part`, file]);
  return file;
}

function addUnique(list, values, max) {
  for (const value of values) {
    if (value && !list.includes(value) && list.length < max) list.push(value);
  }
}

// ---------- English (WordNet) ----------

const WORDNET_POS = { n: 'noun', v: 'verb', a: 'adjective', s: 'adjective', r: 'adverb' };
const WORDNET_FILES = { noun: 'noun', verb: 'verb', adj: 'adjective', adv: 'adverb' };

function cleanLemma(raw) {
  return raw.replace(/_/g, ' ').replace(/\((a|p|ip)\)$/, '');
}

function parseGloss(gloss) {
  const examples = [...gloss.matchAll(/"([^"]+)"/g)].map((match) => match[1].trim()).filter(Boolean);
  const definition = gloss.replace(/"[^"]*"/g, '').replace(/(\s*;\s*)+/g, '; ').replace(/^[;\s]+|[;\s]+$/g, '');
  return { definition, examples };
}

async function buildEnglish() {
  const archive = await download(SOURCES.wordnet);
  const dictDir = path.join(CACHE, 'dict');
  if (!existsSync(path.join(dictDir, 'data.noun'))) execFileSync('tar', ['-xzf', archive, '-C', CACHE]);

  // Synsets: "pos:offset" -> { words, definition, examples, antonyms: [[sourceIdx, targetKey, targetIdx]] }
  const synsets = new Map();
  for (const file of Object.keys(WORDNET_FILES)) {
    const text = await readFile(path.join(dictDir, `data.${file}`), 'utf8');
    for (const line of text.split('\n')) {
      if (!line || line.startsWith('  ')) continue;
      const [head, ...glossParts] = line.split(' | ');
      const fields = head.trim().split(' ');
      const offset = fields[0];
      const ssType = fields[2];
      const wordCount = parseInt(fields[3], 16);
      let i = 4;
      const words = [];
      for (let w = 0; w < wordCount; w++, i += 2) words.push(cleanLemma(fields[i]));
      const pointerCount = parseInt(fields[i++], 10);
      const antonyms = [];
      for (let p = 0; p < pointerCount; p++, i += 4) {
        const [symbol, targetOffset, targetPos, sourceTarget] = fields.slice(i, i + 4);
        if (symbol !== '!') continue;
        const pos = targetPos === 's' ? 'a' : targetPos;
        antonyms.push([parseInt(sourceTarget.slice(0, 2), 16), `${pos}:${targetOffset}`, parseInt(sourceTarget.slice(2), 16)]);
      }
      const pos = ssType === 's' ? 'a' : ssType;
      synsets.set(`${pos}:${offset}`, { words, pos: WORDNET_POS[ssType], ...parseGloss(glossParts.join(' | ')), antonyms });
    }
  }

  const records = new Map();
  for (const file of Object.keys(WORDNET_FILES)) {
    const posLetter = { noun: 'n', verb: 'v', adj: 'a', adv: 'r' }[file];
    const text = await readFile(path.join(dictDir, `index.${file}`), 'utf8');
    for (const line of text.split('\n')) {
      if (!line || line.startsWith('  ')) continue;
      const fields = line.trim().split(' ');
      const lemma = cleanLemma(fields[0]);
      const senseCount = parseInt(fields[2], 10);
      const offsets = fields.slice(-senseCount); // ordered most common sense first
      const key = normalizeWord('en', lemma);

      const entry = { w: lemma, p: WORDNET_POS[posLetter], s: [], y: [], a: [] };
      for (const offset of offsets) {
        const synset = synsets.get(`${posLetter}:${offset}`);
        if (!synset) continue;
        const sense = { d: synset.definition };
        if (synset.examples.length) sense.x = synset.examples.slice(0, MAX_EXAMPLES).map((example) => [example]);
        entry.s.push(sense);

        const memberIndex = synset.words.findIndex((word) => word.toLowerCase() === key);
        if (memberIndex >= 0 && synset.words[memberIndex] !== lemma && entry.w === lemma) entry.w = synset.words[memberIndex];
        addUnique(entry.y, synset.words.filter((word) => word.toLowerCase() !== key), MAX_SYNONYMS);
        for (const [sourceIdx, targetKey, targetIdx] of synset.antonyms) {
          if (sourceIdx !== 0 && sourceIdx - 1 !== memberIndex) continue;
          const target = synsets.get(targetKey);
          if (!target) continue;
          addUnique(entry.a, targetIdx ? [target.words[targetIdx - 1]] : target.words, MAX_SYNONYMS);
        }
      }
      if (!entry.s.length) continue;
      if (!entry.y.length) delete entry.y;
      if (!entry.a.length) delete entry.a;
      if (!records.has(key)) records.set(key, []);
      records.get(key).push(entry);
    }
  }

  // Irregular forms ("ran" -> "run", "geese" -> "goose") become redirects.
  let redirects = 0;
  for (const file of Object.keys(WORDNET_FILES)) {
    const text = await readFile(path.join(dictDir, `${file}.exc`), 'utf8');
    for (const line of text.split('\n')) {
      const [inflected, ...bases] = line.trim().split(' ').map((word) => normalizeWord('en', cleanLemma(word)));
      if (!inflected || !bases.length || records.has(inflected)) continue;
      const known = bases.filter((base) => Array.isArray(records.get(base)));
      if (!known.length) continue;
      records.set(inflected, { f: known });
      redirects++;
    }
  }

  const license = (await readFile(path.join(dictDir, 'data.noun'), 'utf8'))
    .split('\n').filter((line) => line.startsWith('  ')).map((line) => line.replace(/^\s+\d+\s?/, '').trimEnd()).join('\n');

  return { records, extraFiles: { 'LICENSE.txt': `${license.trim()}\n` }, stats: { redirects } };
}

// ---------- Hindi & Marathi (Wiktionary via kaikki.org) ----------

// "घर (ghar)" -> "घर"
function cleanWord(word) {
  return word?.replace(/\s*\([^)]*\)\s*$/, '').trim();
}

function senseText(sense) {
  const glosses = sense.glosses ?? sense.raw_glosses;
  if (!glosses?.length) return '';
  return glosses.reduce((text, gloss) => (text ? `${text}${text.endsWith(':') ? ' ' : '; '}${gloss}` : gloss), '');
}

async function buildWiktionary(lang) {
  const file = await download(SOURCES[lang]);
  const records = new Map();
  const roman = new Map();
  const formsOf = new Map();
  const lines = createInterface({ input: createReadStream(file), crlfDelay: Infinity });

  for await (const line of lines) {
    if (!line) continue;
    const item = JSON.parse(line);
    if (item.lang_code !== lang || !item.word) continue;
    const key = normalizeWord(lang, item.word);

    const entry = { w: item.word, p: item.pos, s: [], y: [], a: [] };
    const ipa = item.sounds?.find((sound) => sound.ipa)?.ipa;
    if (ipa) entry.i = ipa;
    const romanization = item.forms?.find((form) => form.tags?.includes('romanization'))?.form;
    if (romanization) entry.r = romanization;

    for (const sense of item.senses ?? []) {
      const definition = senseText(sense);
      if (!definition) continue;
      const out = { d: definition };
      const examples = (sense.examples ?? [])
        .filter((example) => example.text && example.type !== 'quotation')
        .slice(0, MAX_EXAMPLES)
        .map((example) => (example.english ? [example.text, example.english] : [example.text]));
      if (examples.length) out.x = examples;
      const linked = sense.form_of?.[0]?.word ?? sense.alt_of?.[0]?.word;
      if (linked && linked !== item.word) out.l = linked;
      entry.s.push(out);
      addUnique(entry.y, (sense.synonyms ?? []).map((s) => cleanWord(s.word)), MAX_SYNONYMS);
      addUnique(entry.a, (sense.antonyms ?? []).map((s) => cleanWord(s.word)), MAX_SYNONYMS);
    }
    addUnique(entry.y, (item.synonyms ?? []).map((s) => cleanWord(s.word)), MAX_SYNONYMS);
    addUnique(entry.a, (item.antonyms ?? []).map((s) => cleanWord(s.word)), MAX_SYNONYMS);
    entry.y = entry.y.filter((word) => word !== item.word);
    if (!entry.s.length) continue;
    if (!entry.y.length) delete entry.y;
    if (!entry.a.length) delete entry.a;

    // Words that are only inflections ("inflection of आना") become redirects to the base word.
    if (entry.s.every((sense) => sense.l && !sense.x)) {
      if (!formsOf.has(key)) formsOf.set(key, []);
      addUnique(formsOf.get(key), entry.s.map((sense) => normalizeWord(lang, sense.l)), MAX_SYNONYMS);
      continue;
    }

    if (!records.has(key)) records.set(key, []);
    records.get(key).push(entry);

    const folded = romanization && foldRoman(romanization);
    if (folded) {
      if (!roman.has(folded)) roman.set(folded, []);
      if (!roman.get(folded).includes(key)) roman.get(folded).push(key);
    }
  }

  // Romanized search: show the most fully described word first ("pani" -> पानी before पाणी).
  const senseCount = (word) => (Array.isArray(records.get(word)) ? records.get(word).reduce((sum, e) => sum + e.s.length, 0) : 0);
  for (const words of roman.values()) words.sort((a, b) => senseCount(b) - senseCount(a));

  let redirects = 0;
  for (const [word, bases] of formsOf) {
    if (records.has(word)) continue;
    const known = bases.filter((base) => records.has(base));
    if (!known.length) continue;
    records.set(word, { f: known });
    redirects++;
  }

  const extraFiles = {
    'LICENSE.txt': `Hindi/Marathi dictionary data is derived from English Wiktionary (https://en.wiktionary.org),
extracted by Wiktextract / kaikki.org (https://kaikki.org).
Wiktionary content is available under the Creative Commons Attribution-ShareAlike 4.0 License
(https://creativecommons.org/licenses/by-sa/4.0/) and the GNU Free Documentation License.
This derived data is shared under the same CC BY-SA 4.0 license.
`,
  };
  return { records, roman, extraFiles, stats: { romanized: roman.size, redirects } };
}

// ---------- Output ----------

async function writeLanguage(lang, { records, roman, extraFiles }) {
  const dir = path.join(OUT, lang);
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });

  const shards = new Map();
  for (const [word, record] of records) {
    const key = shardKey(lang, word);
    if (!shards.has(key)) shards.set(key, {});
    shards.get(key)[word] = record;
  }
  let bytes = 0;
  for (const [key, shard] of shards) {
    const json = JSON.stringify(shard);
    bytes += Buffer.byteLength(json);
    await writeFile(path.join(dir, `${key}.json`), json);
  }

  if (roman) {
    await mkdir(path.join(dir, 'roman'));
    const romanShards = new Map();
    for (const [folded, words] of roman) {
      const key = romanShardKey(folded);
      if (!romanShards.has(key)) romanShards.set(key, {});
      romanShards.get(key)[folded] = words;
    }
    for (const [key, shard] of romanShards) {
      const json = JSON.stringify(shard);
      bytes += Buffer.byteLength(json);
      await writeFile(path.join(dir, 'roman', `${key}.json`), json);
    }
  }

  for (const [name, content] of Object.entries(extraFiles)) await writeFile(path.join(dir, name), content);
  const words = [...records.values()].filter(Array.isArray).length;
  return { words, shards: shards.size, megabytes: +(bytes / 1e6).toFixed(1) };
}

async function main() {
  const only = process.argv.slice(2);
  const langs = only.length ? only : ['en', 'hi', 'mr'];
  await mkdir(CACHE, { recursive: true });

  for (const lang of langs) {
    console.log(`Building ${lang}…`);
    const data = lang === 'en' ? await buildEnglish() : await buildWiktionary(lang);
    const summary = await writeLanguage(lang, data);
    console.log(`  ${lang}: ${summary.words.toLocaleString()} words, ${summary.shards} files, ${summary.megabytes} MB`, data.stats);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
