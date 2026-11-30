import { useState, useMemo } from 'react';
import './EducationCalculator.css';

const WordCharacterCounter = () => {
  const [text, setText] = useState('');

  const analysis = useMemo(() => {
    const charCount = text.length;
    const charNoSpaces = text.replace(/\s/g, '').length;
    const words = text.trim() === '' ? [] : text.trim().split(/\s+/);
    const wordCount = words.length;
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const sentenceCount = sentences.length;
    const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);
    const paragraphCount = text.trim() === '' ? 0 : paragraphs.length;

    const totalWordLength = words.reduce((sum, w) => sum + w.replace(/[^a-zA-Z0-9]/g, '').length, 0);
    const avgWordLength = wordCount > 0 ? (totalWordLength / wordCount).toFixed(1) : '0';

    const readingTime = wordCount / 200;
    const speakingTime = wordCount / 130;

    const wordFreq = {};
    words.forEach(w => {
      const clean = w.toLowerCase().replace(/[^a-z0-9'-]/g, '');
      if (clean.length > 0) {
        wordFreq[clean] = (wordFreq[clean] || 0) + 1;
      }
    });
    const topWords = Object.entries(wordFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const limits = [
      { name: 'Twitter/X', limit: 280, over: charCount > 280 },
      { name: 'SMS', limit: 160, over: charCount > 160 },
      { name: 'Instagram Caption', limit: 2200, over: charCount > 2200 },
    ];

    return { charCount, charNoSpaces, wordCount, sentenceCount, paragraphCount, avgWordLength, readingTime, speakingTime, topWords, limits };
  }, [text]);

  const formatTime = (minutes) => {
    if (minutes < 1) {
      const secs = Math.round(minutes * 60);
      return `${secs} sec`;
    }
    const mins = Math.floor(minutes);
    const secs = Math.round((minutes - mins) * 60);
    return secs > 0 ? `${mins} min ${secs} sec` : `${mins} min`;
  };

  const loadExample = (txt) => {
    setText(txt);
  };

  const examples = [
    { label: 'Tweet-length text', text: 'Just shipped a new feature that lets users analyze their text in real time. Character counts, word frequency, reading time and more. Check it out!' },
    { label: 'SMS-length text', text: 'Hey! Running 10 min late. Traffic is terrible today. See you soon at the coffee shop. Save me a seat!' },
    { label: 'Lorem Ipsum paragraph', text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.' },
    { label: 'Multi-paragraph article', text: 'The art of writing clearly is one of the most valuable skills anyone can develop. Whether you are drafting an email, composing a report, or writing a blog post, clarity matters above all else.\n\nGood writing starts with understanding your audience. Who will read your words? What do they already know? What do they need to learn? These questions should guide every sentence you write.\n\nBrevity is the soul of wit, as Shakespeare wrote. Cut unnecessary words. Use active voice. Keep sentences short when possible. Your readers will thank you.\n\nFinally, always revise. The first draft is never the best draft. Read your work aloud, check for awkward phrasing, and polish until every word earns its place.' },
    { label: 'Instagram caption', text: 'Sunset vibes from the rooftop. There is something magical about watching the sky change colors while the city lights slowly come alive below. These moments remind me why I love living here. Every evening is a new painting, and tonight was a masterpiece of orange, pink, and purple. Grateful for this view and this life. #sunset #citylife #rooftop #goldenHour #grateful #photography #skyline #eveningVibes' },
  ];

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Word & Character Counter</h2>
        <p className="calculator-description">Analyze your text for character count, word frequency, reading time, and platform limits</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Your Text</label>
            <textarea
              className="calculator-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type or paste your text here..."
              rows={8}
              style={{ resize: 'vertical', minHeight: '120px' }}
            />
          </div>
        </div>

        <div className="calculator-results">
          <div className="result-card primary">
            <div className="result-label">Characters</div>
            <div className="result-value primary-value">{analysis.charCount.toLocaleString()}</div>
          </div>
          <div className="result-card">
            <div className="result-label">Characters (no spaces)</div>
            <div className="result-value">{analysis.charNoSpaces.toLocaleString()}</div>
          </div>
          <div className="result-card">
            <div className="result-label">Words</div>
            <div className="result-value">{analysis.wordCount.toLocaleString()}</div>
          </div>
          <div className="result-card">
            <div className="result-label">Sentences</div>
            <div className="result-value">{analysis.sentenceCount}</div>
          </div>
          <div className="result-card">
            <div className="result-label">Paragraphs</div>
            <div className="result-value">{analysis.paragraphCount}</div>
          </div>
          <div className="result-card">
            <div className="result-label">Avg Word Length</div>
            <div className="result-value">{analysis.avgWordLength} chars</div>
          </div>
          <div className="result-card">
            <div className="result-label">Reading Time (200 wpm)</div>
            <div className="result-value">{formatTime(analysis.readingTime)}</div>
          </div>
          <div className="result-card">
            <div className="result-label">Speaking Time (130 wpm)</div>
            <div className="result-value">{formatTime(analysis.speakingTime)}</div>
          </div>
        </div>

        {analysis.topWords.length > 0 && (
          <div className="result-card" style={{ gridColumn: '1 / -1' }}>
            <div className="result-label" style={{ marginBottom: '12px' }}>Most Used Words (Top 5)</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {analysis.topWords.map(([word, count], i) => (
                <span key={i} style={{
                  background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '20px',
                  padding: '6px 14px', fontSize: '14px', fontWeight: 600, color: '#166534'
                }}>
                  {word} <span style={{ opacity: 0.6 }}>({count})</span>
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="result-card" style={{ gridColumn: '1 / -1' }}>
          <div className="result-label" style={{ marginBottom: '12px' }}>Platform Character Limits</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {analysis.limits.map((lim, i) => {
              const pct = Math.min((analysis.charCount / lim.limit) * 100, 100);
              return (
                <div key={i}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '13px', fontWeight: 600 }}>
                    <span>{lim.name}</span>
                    <span style={{ color: lim.over ? '#dc2626' : '#16a34a' }}>
                      {analysis.charCount} / {lim.limit} {lim.over ? '(over limit!)' : ''}
                    </span>
                  </div>
                  <div style={{ height: '8px', background: '#f3f4f6', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{
                      width: `${pct}%`, height: '100%', borderRadius: '4px',
                      background: lim.over ? '#dc2626' : pct > 80 ? '#f59e0b' : '#22c55e',
                      transition: 'width 0.3s ease'
                    }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="quick-examples" style={{ padding: '16px' }}>
          <p className="examples-title" style={{ fontWeight: 600, marginBottom: '10px', fontSize: '14px', color: '#374151' }}>Try an example:</p>
          <div className="examples-grid">
            {examples.map((ex, i) => (
              <button key={i} className="example-button" onClick={() => loadExample(ex.text)}
                style={{ padding: '8px 14px', fontSize: '13px', border: '1px solid #e5e7eb', borderRadius: '8px', background: '#fff', cursor: 'pointer', textAlign: 'left' }}>
                {ex.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WordCharacterCounter;
