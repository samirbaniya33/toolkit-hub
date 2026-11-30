import { useState, useMemo } from 'react';
import './EducationCalculator.css';

const EXAMPLES = [
  { label: 'Blog Post', title: 'How to Build a Modern React App in 2026', description: 'Learn step-by-step how to create a production-ready React application with hooks, routing, and state management.', keywords: 'react, web development, javascript, tutorial', url: 'https://example.com/blog/react-app-2026', image: 'https://example.com/images/react-blog.jpg', siteName: 'DevBlog', author: 'Jane Doe', twitter: '@janedoe' },
  { label: 'Product Page', title: 'Premium Wireless Headphones - SoundMax Pro', description: 'Experience crystal-clear audio with our flagship noise-canceling headphones. 40-hour battery life, premium comfort.', keywords: 'headphones, wireless, noise-canceling, audio', url: 'https://example.com/products/soundmax-pro', image: 'https://example.com/images/headphones.jpg', siteName: 'TechStore', author: 'TechStore', twitter: '@techstore' },
  { label: 'Portfolio', title: 'Alex Chen - Full Stack Developer Portfolio', description: 'Full stack developer specializing in React, Node.js, and cloud architecture. View my projects and get in touch.', keywords: 'portfolio, developer, full stack, react, nodejs', url: 'https://alexchen.dev', image: 'https://alexchen.dev/og-image.jpg', siteName: 'Alex Chen', author: 'Alex Chen', twitter: '@alexchen_dev' },
  { label: 'Landing Page', title: 'TaskFlow - Project Management Made Simple', description: 'Streamline your workflow with TaskFlow. Collaborate, track progress, and ship faster. Free for teams up to 10.', keywords: 'project management, productivity, team collaboration', url: 'https://taskflow.io', image: 'https://taskflow.io/og-banner.jpg', siteName: 'TaskFlow', author: 'TaskFlow Inc', twitter: '@taskflow' },
  { label: 'News Article', title: 'Global Tech Summit 2026: Key Highlights', description: 'A comprehensive summary of the biggest announcements from the Global Tech Summit, including AI breakthroughs and sustainability initiatives.', keywords: 'tech summit, AI, technology news, 2026', url: 'https://technews.com/summit-2026', image: 'https://technews.com/images/summit.jpg', siteName: 'TechNews Daily', author: 'Sarah Kim', twitter: '@technewsdaily' },
  { label: 'Restaurant', title: 'Bella Cucina - Authentic Italian Restaurant in NYC', description: 'Enjoy handmade pasta, wood-fired pizza, and fine Italian wines in the heart of Manhattan. Reservations available.', keywords: 'italian restaurant, NYC, pasta, pizza, dining', url: 'https://bellacucina.nyc', image: 'https://bellacucina.nyc/og.jpg', siteName: 'Bella Cucina', author: 'Bella Cucina', twitter: '@bellacucinanyc' },
];

const MetaTagGenerator = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [keywords, setKeywords] = useState('');
  const [url, setUrl] = useState('');
  const [image, setImage] = useState('');
  const [siteName, setSiteName] = useState('');
  const [author, setAuthor] = useState('');
  const [twitter, setTwitter] = useState('');
  const [copied, setCopied] = useState(false);

  const generatedHTML = useMemo(() => {
    const lines = [];
    lines.push('<!-- Basic Meta Tags -->');
    if (title) lines.push(`<title>${title}</title>`);
    if (description) lines.push(`<meta name="description" content="${description}" />`);
    if (keywords) lines.push(`<meta name="keywords" content="${keywords}" />`);
    if (author) lines.push(`<meta name="author" content="${author}" />`);

    lines.push('');
    lines.push('<!-- Open Graph Tags -->');
    if (title) lines.push(`<meta property="og:title" content="${title}" />`);
    if (description) lines.push(`<meta property="og:description" content="${description}" />`);
    if (image) lines.push(`<meta property="og:image" content="${image}" />`);
    if (url) lines.push(`<meta property="og:url" content="${url}" />`);
    lines.push(`<meta property="og:type" content="website" />`);
    if (siteName) lines.push(`<meta property="og:site_name" content="${siteName}" />`);

    lines.push('');
    lines.push('<!-- Twitter Card Tags -->');
    lines.push(`<meta name="twitter:card" content="summary_large_image" />`);
    if (title) lines.push(`<meta name="twitter:title" content="${title}" />`);
    if (description) lines.push(`<meta name="twitter:description" content="${description}" />`);
    if (image) lines.push(`<meta name="twitter:image" content="${image}" />`);
    if (twitter) lines.push(`<meta name="twitter:site" content="${twitter}" />`);

    if (url) {
      lines.push('');
      lines.push('<!-- Canonical URL -->');
      lines.push(`<link rel="canonical" href="${url}" />`);
    }

    return lines.join('\n');
  }, [title, description, keywords, url, image, siteName, author, twitter]);

  const copyHTML = () => {
    navigator.clipboard.writeText(generatedHTML);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadExample = (ex) => {
    setTitle(ex.title);
    setDescription(ex.description);
    setKeywords(ex.keywords);
    setUrl(ex.url);
    setImage(ex.image);
    setSiteName(ex.siteName);
    setAuthor(ex.author);
    setTwitter(ex.twitter);
  };

  const truncateUrl = (u) => {
    try {
      const parsed = new URL(u);
      return parsed.hostname + parsed.pathname;
    } catch {
      return u || 'example.com';
    }
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Meta Tag Generator</h2>
        <p className="calculator-description">Generate SEO meta tags, Open Graph, and Twitter Card tags for your pages</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">
              Page Title
              <span style={{ float: 'right', fontWeight: 400, color: title.length > 60 ? '#e74c3c' : '#7f8c8d' }}>
                {title.length}/60
              </span>
            </label>
            <input
              className="calculator-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Your page title"
              maxLength={100}
            />
          </div>
          <div className="input-group">
            <label className="input-label">
              Meta Description
              <span style={{ float: 'right', fontWeight: 400, color: description.length > 160 ? '#e74c3c' : '#7f8c8d' }}>
                {description.length}/160
              </span>
            </label>
            <textarea
              className="calculator-input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A brief description of your page"
              rows={3}
              maxLength={300}
              style={{ resize: 'vertical' }}
            />
          </div>
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Keywords (comma-separated)</label>
              <input
                className="calculator-input"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="react, web development, tutorial"
              />
            </div>
            <div className="input-group">
              <label className="input-label">Canonical URL</label>
              <input
                className="calculator-input"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com/page"
              />
            </div>
          </div>
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">OG Image URL</label>
              <input
                className="calculator-input"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://example.com/image.jpg"
              />
            </div>
            <div className="input-group">
              <label className="input-label">Site Name</label>
              <input
                className="calculator-input"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                placeholder="My Website"
              />
            </div>
          </div>
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Author</label>
              <input
                className="calculator-input"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="John Doe"
              />
            </div>
            <div className="input-group">
              <label className="input-label">Twitter Handle</label>
              <input
                className="calculator-input"
                value={twitter}
                onChange={(e) => setTwitter(e.target.value)}
                placeholder="@username"
              />
            </div>
          </div>
          <div className="edu-row" style={{ flexWrap: 'wrap' }}>
            {EXAMPLES.map((ex, i) => (
              <button key={i} onClick={() => loadExample(ex)}>{ex.label}</button>
            ))}
          </div>
        </div>

        {title && (
          <div className="calculator-results" style={{ display: 'block' }}>
            {/* Google Search Preview */}
            <div className="result-card" style={{ marginBottom: 16 }}>
              <div className="result-label" style={{ marginBottom: 12 }}>Google Search Preview</div>
              <div style={{ maxWidth: 600, fontFamily: 'Arial, sans-serif' }}>
                <div style={{ fontSize: 20, color: '#1a0dab', fontWeight: 400, lineHeight: 1.3, cursor: 'pointer', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {title.length > 60 ? title.substring(0, 60) + '...' : title}
                </div>
                <div style={{ fontSize: 14, color: '#006621', lineHeight: 1.5 }}>
                  {truncateUrl(url)}
                </div>
                <div style={{ fontSize: 13, color: '#545454', lineHeight: 1.5 }}>
                  {description.length > 160 ? description.substring(0, 160) + '...' : description}
                </div>
              </div>
            </div>

            {/* Social Card Preview */}
            <div className="result-card" style={{ marginBottom: 16 }}>
              <div className="result-label" style={{ marginBottom: 12 }}>Social Card Preview</div>
              <div style={{ maxWidth: 500, border: '1px solid #e5e7eb', borderRadius: 12, overflow: 'hidden' }}>
                <div style={{ height: 200, background: image ? `url(${image}) center/cover no-repeat` : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {!image && <span style={{ color: 'white', fontSize: 14, opacity: 0.8 }}>OG Image Placeholder</span>}
                </div>
                <div style={{ padding: 16, background: '#f8fafc' }}>
                  <div style={{ fontSize: 12, color: '#7f8c8d', textTransform: 'uppercase', marginBottom: 4 }}>{truncateUrl(url)}</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#2c3e50', marginBottom: 4 }}>{title}</div>
                  <div style={{ fontSize: 13, color: '#5a6c7d', lineHeight: 1.4 }}>
                    {description.length > 120 ? description.substring(0, 120) + '...' : description}
                  </div>
                </div>
              </div>
            </div>

            {/* Character Count Indicators */}
            <div className="result-card" style={{ marginBottom: 16 }}>
              <div className="result-label" style={{ marginBottom: 12 }}>SEO Status</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: title.length <= 60 ? '#4CAF50' : '#e74c3c' }} />
                  <span style={{ fontSize: 14, color: '#2c3e50' }}>Title: {title.length} characters {title.length > 60 ? '(too long, may be truncated)' : '(good)'}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: description.length > 0 && description.length <= 160 ? '#4CAF50' : description.length === 0 ? '#f39c12' : '#e74c3c' }} />
                  <span style={{ fontSize: 14, color: '#2c3e50' }}>Description: {description.length} characters {description.length > 160 ? '(too long)' : description.length === 0 ? '(missing)' : '(good)'}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: url ? '#4CAF50' : '#f39c12' }} />
                  <span style={{ fontSize: 14, color: '#2c3e50' }}>Canonical URL: {url ? 'set' : 'missing'}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: image ? '#4CAF50' : '#f39c12' }} />
                  <span style={{ fontSize: 14, color: '#2c3e50' }}>OG Image: {image ? 'set' : 'missing'}</span>
                </div>
              </div>
            </div>

            {/* Generated HTML */}
            <div className="result-card">
              <div className="result-label" style={{ marginBottom: 12 }}>Generated HTML</div>
              <pre style={{ background: '#1e293b', color: '#e2e8f0', padding: 16, borderRadius: 8, fontSize: 12, overflow: 'auto', fontFamily: 'monospace', lineHeight: 1.6, whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
{generatedHTML}
              </pre>
              <button className="edu-action" onClick={copyHTML} style={{ marginTop: 12 }}>
                {copied ? 'Copied!' : 'Copy All HTML'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MetaTagGenerator;
