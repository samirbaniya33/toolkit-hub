import { useEffect, useMemo, useRef, useState } from 'react';
import { canSaveConstitution, isConstitutionSaved, loadConstitution, saveConstitution } from '../utils/constitutionData';
import './EducationCalculator.css';
import './ConstitutionReader.css';

const RESULTS_PER_BATCH = 20;

function findMatches(edition, rawQuery) {
  const query = rawQuery.trim().toLowerCase();
  if (!edition || !query) return [];
  const article = query.match(/^(?:article\s+)?(\d+[a-z]*)$/)?.[1].toUpperCase();
  const location = article && edition.articles[article];
  if (location) {
    const [page, line] = location;
    return [{ page, line, label: `Article ${article}`, excerpt: edition.pages[page - edition.firstPage][line] }];
  }

  return edition.pages.flatMap((lines, index) => {
    const text = lines.join(' ');
    const offset = text.toLowerCase().indexOf(query);
    if (offset < 0) return [];
    const page = edition.firstPage + index;
    return [{
      page,
      line: lines.findIndex((_, lineIndex) => lines.slice(0, lineIndex + 1).join(' ').length > offset),
      label: `Page ${page - edition.firstPage + 1}`,
      excerpt: text.slice(Math.max(0, offset - 35), offset + query.length + 75).trim(),
    }];
  });
}

export default function ConstitutionReader() {
  const [edition, setEdition] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [query, setQuery] = useState('');
  const [position, setPosition] = useState(null);
  const [resultLimit, setResultLimit] = useState(RESULTS_PER_BATCH);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const readTarget = useRef(null);
  const results = useMemo(() => findMatches(edition, query), [edition, query]);

  useEffect(() => {
    let active = true;
    loadConstitution().then((data) => {
      if (active) setEdition(data);
    }).catch(() => {
      if (active) setLoadError(true);
    });
    if (canSaveConstitution) isConstitutionSaved().then((ready) => {
      if (active) setSaved(ready);
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (position) readTarget.current?.focus();
  }, [position]);

  async function saveOffline() {
    setSaving(true);
    setNotice('');
    try {
      await saveConstitution();
      setSaved(true);
      setNotice('Saved for offline use in this browser.');
    } catch {
      setNotice('Could not save for offline use. Reconnect and try again.');
    } finally {
      setSaving(false);
    }
  }

  const page = position?.page ?? edition?.firstPage;
  const pageIndex = edition ? page - edition.firstPage : 0;
  const section = edition?.sections.findLast((entry) => entry.page <= page);
  const sectionLabel = section?.label ?? '';
  const lines = edition?.pages[pageIndex] ?? [];
  const targetLine = position?.line ?? -1;

  async function copyCitation() {
    const articleLabel = position?.label?.startsWith('Article ') ? `${position.label}, ` : '';
    const citation = `Constitution of India, ${articleLabel}p. ${pageIndex + 1} (as of ${edition.date}).`;
    try {
      await navigator.clipboard.writeText(citation);
      setNotice('Citation copied.');
    } catch {
      setNotice(citation);
    }
  }

  return (
    <div className="edu-calculator constitution-reader">
      <div className="calculator-header">
        <h2>Constitution of India</h2>
        <p className="calculator-description">Search the Preamble, Articles and Schedules in English.</p>
      </div>
      {loadError && <p role="alert">Could not load the Constitution. Reconnect and reload the page.</p>}
      {!edition && !loadError && <p role="status">Loading the Constitution…</p>}
      {edition && (
        <div className="calculator-body">
          <div className="calculator-inputs constitution-controls">
            <div className="input-group">
              <label htmlFor="constitution-search">Search</label>
              <input id="constitution-search" type="search" placeholder="Try Article 21 or fundamental rights"
                value={query} onChange={(event) => {
                  setQuery(event.target.value);
                  setResultLimit(RESULTS_PER_BATCH);
                }} />
            </div>
            <div className="input-group">
              <label htmlFor="constitution-section">Browse sections</label>
              <select id="constitution-section" value={section?.page ?? page} onChange={(event) => setPosition({ page: Number(event.target.value) })}>
                {edition.sections.map((entry) => <option key={entry.page} value={entry.page}>{entry.label}</option>)}
              </select>
            </div>
            <div className="constitution-source">
              <span>English edition · As of {edition.date}</span>
              <a href="https://www.legislative.gov.in/documents/constitution-of-india" target="_blank" rel="noreferrer">Official source</a>
              {canSaveConstitution && (
                <button className="edu-action" type="button" onClick={saveOffline} disabled={saved || saving}>
                  {saved ? 'Saved offline' : saving ? 'Saving…' : 'Save for offline use'}
                </button>
              )}
            </div>
            {query.trim() && (
              <div className="constitution-matches">
                <p role="status">{results.length ? `${results.length} matching ${results.length === 1 ? 'page' : 'pages'}` : 'No matches.'}</p>
                <ul>
                  {results.slice(0, resultLimit).map((match) => (
                    <li key={match.page}>
                      <button type="button" onClick={() => setPosition(match)}>
                        <strong>{match.label}</strong><span>{match.excerpt}</span>
                      </button>
                    </li>
                  ))}
                </ul>
                {results.length > resultLimit && (
                  <button className="edu-action" type="button" onClick={() => setResultLimit(resultLimit + RESULTS_PER_BATCH)}>Show more</button>
                )}
              </div>
            )}
          </div>
          <article className="result-card constitution-reading">
            <div className="constitution-page-header">
              <h3 ref={targetLine < 0 ? readTarget : null} tabIndex={-1}>{position?.label?.startsWith('Article ') ? position.label : sectionLabel}</h3>
              <button className="edu-action" type="button" onClick={copyCitation}>Copy citation</button>
            </div>
            <div className="constitution-text">
              {lines.map((line, index) => index === targetLine
                ? <mark key={index} ref={readTarget} tabIndex={-1}>{line}</mark>
                : <span key={index}>{line}</span>)}
            </div>
            <div className="constitution-pagination">
              <button className="edu-action" type="button" disabled={pageIndex === 0} onClick={() => setPosition({ page: page - 1 })}>Previous</button>
              <span>Page {pageIndex + 1} of {edition.pages.length}</span>
              <button className="edu-action" type="button" disabled={pageIndex === edition.pages.length - 1} onClick={() => setPosition({ page: page + 1 })}>Next</button>
            </div>
          </article>
          {notice && <p className="constitution-notice" role="status">{notice}</p>}
        </div>
      )}
    </div>
  );
}
