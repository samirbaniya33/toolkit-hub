import { useEffect, useRef, useState } from 'react';
import { DICTIONARY_LANGUAGES, lookupWord, suggestWords } from '../utils/dictionaryData';
import './EducationCalculator.css';
import './Dictionary.css';

const LANG_KEY = 'dictionary-language';
const RECENT_KEY = 'dictionary-recent';
const MAX_RECENT = 8;
const DEFINITIONS_SHOWN = 6;

const PLACEHOLDERS = {
  en: 'Type a word, e.g. serendipity',
  hi: 'शब्द लिखें, जैसे पानी — या रोमन में: pani',
  mr: 'शब्द लिहा, उदा. घर — किंवा रोमनमध्ये: ghar',
};

const CREDITS = {
  en: { text: 'Princeton WordNet 3.1', license: 'WordNet License' },
  hi: { text: 'Wiktionary (via kaikki.org)', license: 'CC BY-SA 4.0' },
  mr: { text: 'Wiktionary (via kaikki.org)', license: 'CC BY-SA 4.0' },
};

function readStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
}

function initialLanguage() {
  const saved = readStorage(LANG_KEY, 'en');
  return DICTIONARY_LANGUAGES[saved] ? saved : 'en';
}

function initialRecent() {
  const saved = readStorage(RECENT_KEY, []);
  return Array.isArray(saved)
    ? saved.filter((item) => item && DICTIONARY_LANGUAGES[item.lang] && typeof item.word === 'string')
    : [];
}

// Read-aloud uses the voices installed on the device, so it also works offline.
function useSpeechVoice(speechLang) {
  const [voice, setVoice] = useState(null);

  useEffect(() => {
    if (!('speechSynthesis' in window)) return undefined;
    const prefix = speechLang.split('-')[0];
    const pick = () => {
      const voices = window.speechSynthesis.getVoices();
      setVoice(voices.find((v) => v.lang === speechLang) || voices.find((v) => v.lang.startsWith(prefix)) || null);
    };
    pick();
    window.speechSynthesis.addEventListener('voiceschanged', pick);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', pick);
  }, [speechLang]);

  return voice;
}

function ChipList({ label, words, onSelect }) {
  if (!words?.length) return null;
  return (
    <div className="dictionary-word-list">
      <span className="dictionary-word-list-label">{label}:</span>
      {words.map((word) => (
        <button key={word} type="button" className="dictionary-chip" onClick={() => onSelect(word)}>{word}</button>
      ))}
    </div>
  );
}

function Entry({ entry, showHeader, onSelect }) {
  const [expanded, setExpanded] = useState(false);
  const hidden = entry.s.length - DEFINITIONS_SHOWN;
  const senses = expanded ? entry.s : entry.s.slice(0, DEFINITIONS_SHOWN);

  return (
    <section className="dictionary-meaning">
      <h4>
        {entry.p}
        {showHeader && entry.r && <span className="dictionary-entry-roman">{entry.r}</span>}
        {showHeader && entry.i && <span className="dictionary-entry-ipa">{entry.i}</span>}
      </h4>
      <ol>
        {senses.map((sense, index) => (
          <li key={index}>
            {sense.d}
            {sense.l && (
              <button type="button" className="dictionary-link" onClick={() => onSelect(sense.l)}>→ {sense.l}</button>
            )}
            {sense.x?.map(([text, translation], i) => (
              <p key={i} className="dictionary-example">
                “{text}”
                {translation && <span className="dictionary-translation">{translation}</span>}
              </p>
            ))}
          </li>
        ))}
      </ol>
      {hidden > 0 && (
        <button type="button" className="dictionary-more" onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Show fewer' : `Show all (${hidden} more)`}
        </button>
      )}
      <ChipList label="Synonyms" words={entry.y} onSelect={onSelect} />
      <ChipList label="Antonyms" words={entry.a} onSelect={onSelect} />
    </section>
  );
}

export default function Dictionary() {
  const [lang, setLang] = useState(initialLanguage);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('idle');
  const [result, setResult] = useState(null);
  const [notFound, setNotFound] = useState(null);
  const [error, setError] = useState('');
  const [recent, setRecent] = useState(initialRecent);
  const requestRef = useRef(0);
  const inputRef = useRef(null);
  const voice = useSpeechVoice(DICTIONARY_LANGUAGES[lang].speechLang);

  function changeLanguage(next) {
    if (next === lang) return;
    requestRef.current++;
    setLang(next);
    writeStorage(LANG_KEY, next);
    setQuery('');
    setResult(null);
    setNotFound(null);
    setStatus('idle');
    inputRef.current?.focus();
  }

  async function lookUp(rawWord) {
    const word = rawWord.trim();
    if (!word) return;
    const requestId = ++requestRef.current;
    setQuery(word);
    setStatus('loading');
    setError('');

    try {
      const found = await lookupWord(lang, word);
      if (requestId !== requestRef.current) return;

      if (!found) {
        const suggestions = await suggestWords(lang, word);
        if (requestId !== requestRef.current) return;
        setResult(null);
        setNotFound({ word, suggestions });
        setStatus('done');
        return;
      }

      setResult(found);
      setNotFound(null);
      setStatus('done');
      setRecent((previous) => {
        const next = [{ lang, word: found.word }, ...previous.filter((item) => !(item.lang === lang && item.word === found.word))]
          .slice(0, MAX_RECENT * 3);
        writeStorage(RECENT_KEY, next);
        return next;
      });
    } catch {
      if (requestId !== requestRef.current) return;
      setResult(null);
      setError('Could not load the dictionary data. Please reload the page and try again.');
      setStatus('error');
    }
  }

  function speak(text) {
    if (!voice) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    window.speechSynthesis.speak(utterance);
  }

  function clearRecent() {
    const next = recent.filter((item) => item.lang !== lang);
    setRecent(next);
    writeStorage(RECENT_KEY, next);
  }

  const recentForLang = recent.filter((item) => item.lang === lang).slice(0, MAX_RECENT);
  const firstEntry = result?.entries[0];
  const otherMatches = result?.matches?.filter((word) => word !== result.word) ?? [];
  const credit = CREDITS[lang];

  return (
    <div className="edu-calculator dictionary">
      <div className="calculator-header">
        <h2>Dictionary</h2>
        <p className="calculator-description">English, Hindi and Marathi — works offline, no internet needed</p>
      </div>

      <div className="calculator-body">
        <div className="edu-row dictionary-languages" role="group" aria-label="Dictionary language">
          {Object.entries(DICTIONARY_LANGUAGES).map(([code, info]) => (
            <button key={code} type="button" className={code === lang ? 'active' : ''} aria-pressed={code === lang}
              onClick={() => changeLanguage(code)}>
              {info.nativeLabel === info.label ? info.label : `${info.nativeLabel} · ${info.label}`}
            </button>
          ))}
        </div>

        <form className="dictionary-search" onSubmit={(event) => { event.preventDefault(); lookUp(query); }}>
          <input
            ref={inputRef}
            type="search"
            className="calculator-input"
            aria-label="Word to look up"
            placeholder={PLACEHOLDERS[lang]}
            lang={lang}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            autoFocus
          />
          <button type="submit" className="edu-action" disabled={!query.trim() || status === 'loading'}>
            {status === 'loading' ? 'Searching…' : 'Search'}
          </button>
        </form>

        {lang !== 'en' && (
          <p className="dictionary-hint">
            Meanings are in English. Type in Devanagari or in Roman letters (e.g. <em>{lang === 'hi' ? 'pani' : 'ghar'}</em>).
          </p>
        )}

        {recentForLang.length > 0 && (
          <div className="dictionary-word-list">
            <span className="dictionary-word-list-label">Recent:</span>
            {recentForLang.map((item) => (
              <button key={item.word} type="button" className="dictionary-chip" onClick={() => lookUp(item.word)}>{item.word}</button>
            ))}
            <button type="button" className="dictionary-clear" onClick={clearRecent}>Clear</button>
          </div>
        )}

        {status === 'error' && <p className="dictionary-error" role="alert">{error}</p>}

        {status === 'done' && notFound && (
          <div className="dictionary-error" role="alert">
            No entry found for “{notFound.word}”.
            {notFound.suggestions.length > 0
              ? <ChipList label="Did you mean" words={notFound.suggestions} onSelect={lookUp} />
              : ' Check the spelling and try again.'}
          </div>
        )}

        {status === 'done' && result && (
          <div className="dictionary-result" aria-live="polite" lang={lang}>
            <div className="dictionary-headword">
              <h3>{result.word}</h3>
              {firstEntry?.r && <span className="dictionary-roman">{firstEntry.r}</span>}
              {firstEntry?.i && <span className="dictionary-phonetic">{firstEntry.i}</span>}
              {voice && (
                <button type="button" className="dictionary-audio" aria-label={`Read ${result.word} aloud`}
                  onClick={() => speak(result.word)}>
                  🔊 Listen
                </button>
              )}
            </div>

            {result.via?.inflection && (
              <p className="dictionary-note">“{result.via.inflection}” is a form of <strong>{result.word}</strong>.</p>
            )}
            <ChipList label="Other matches" words={otherMatches} onSelect={lookUp} />

            {result.entries.map((entry, index) => (
              <Entry key={`${lang}-${result.word}-${index}`} entry={entry} onSelect={lookUp}
                showHeader={index > 0 && (entry.i !== firstEntry.i || entry.r !== firstEntry.r)} />
            ))}
          </div>
        )}

        <p className="dictionary-source">
          Data: {credit.text}, <a href={`${import.meta.env.BASE_URL}dictionary/${lang}/LICENSE.txt`} target="_blank" rel="noopener noreferrer">{credit.license}</a>
        </p>
      </div>
    </div>
  );
}
