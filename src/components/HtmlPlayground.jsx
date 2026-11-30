import { useState, useRef, useEffect } from 'react';
import './EducationCalculator.css';
import TextExpandModal from './TextExpandModal';

const DEFAULT_HTML = `<div class="container">
  <h1>Hello World</h1>
  <p>Edit the HTML, CSS, and JS to see live changes.</p>
  <button id="btn">Click Me</button>
  <div id="output"></div>
</div>`;

const DEFAULT_CSS = `.container {
  font-family: system-ui, sans-serif;
  max-width: 600px;
  margin: 20px auto;
  padding: 20px;
  text-align: center;
}

h1 {
  color: #1f2937;
}

button {
  padding: 10px 24px;
  font-size: 16px;
  border: none;
  border-radius: 8px;
  background: #4b5563;
  color: white;
  cursor: pointer;
  margin-top: 12px;
}

button:hover {
  background: #374151;
}

#output {
  margin-top: 16px;
  font-size: 18px;
  font-weight: 600;
  color: #10b981;
}`;

const DEFAULT_JS = `let count = 0;
const btn = document.getElementById('btn');
const output = document.getElementById('output');

btn.addEventListener('click', () => {
  count++;
  output.textContent = 'Clicked ' + count + ' times';
});`;

const HtmlPlayground = () => {
  const [htmlCode, setHtmlCode] = useState(DEFAULT_HTML);
  const [cssCode, setCssCode] = useState(DEFAULT_CSS);
  const [jsCode, setJsCode] = useState(DEFAULT_JS);
  const [activeTab, setActiveTab] = useState('html');
  const [autoRun, setAutoRun] = useState(true);
  const [expandModal, setExpandModal] = useState(null); // 'html' | 'css' | 'js' | null
  const iframeRef = useRef(null);
  const timerRef = useRef(null);

  const buildSrcdoc = () => {
    return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>${cssCode}</style>
</head>
<body>
${htmlCode}
<script>
try {
${jsCode}
} catch(e) {
  document.body.innerHTML += '<pre style="color:red;padding:10px;font-size:13px;">Error: ' + e.message + '</pre>';
}
</script>
</body>
</html>`;
  };

  const runCode = () => {
    if (iframeRef.current) {
      iframeRef.current.srcdoc = buildSrcdoc();
    }
  };

  useEffect(() => {
    if (!autoRun) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(runCode, 500);
    return () => clearTimeout(timerRef.current);
  }, [htmlCode, cssCode, jsCode, autoRun]);

  const getActiveCode = () => {
    if (activeTab === 'html') return htmlCode;
    if (activeTab === 'css') return cssCode;
    return jsCode;
  };

  const setActiveCode = (val) => {
    if (activeTab === 'html') setHtmlCode(val);
    else if (activeTab === 'css') setCssCode(val);
    else setJsCode(val);
  };

  const loadExample = (type) => {
    if (type === 'default') {
      setHtmlCode(DEFAULT_HTML);
      setCssCode(DEFAULT_CSS);
      setJsCode(DEFAULT_JS);
    } else if (type === 'todo') {
      setHtmlCode(`<div class="app">
  <h2>Todo List</h2>
  <div class="input-row">
    <input type="text" id="todoInput" placeholder="Add a task..." />
    <button id="addBtn">Add</button>
  </div>
  <ul id="todoList"></ul>
</div>`);
      setCssCode(`.app {
  font-family: system-ui, sans-serif;
  max-width: 400px;
  margin: 20px auto;
  padding: 20px;
}
h2 { color: #1f2937; margin-bottom: 16px; }
.input-row { display: flex; gap: 8px; margin-bottom: 16px; }
input {
  flex: 1; padding: 10px; border: 1px solid #d1d5db;
  border-radius: 8px; font-size: 14px;
}
button {
  padding: 10px 16px; border: none; border-radius: 8px;
  background: #4b5563; color: white; cursor: pointer; font-weight: 600;
}
ul { list-style: none; padding: 0; }
li {
  padding: 10px; margin-bottom: 6px; background: #f3f4f6;
  border-radius: 8px; display: flex; justify-content: space-between;
  align-items: center;
}
li .del { color: #ef4444; cursor: pointer; font-weight: 700; }`);
      setJsCode(`const input = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const list = document.getElementById('todoList');

function addTodo() {
  const text = input.value.trim();
  if (!text) return;
  const li = document.createElement('li');
  li.innerHTML = text + '<span class="del">x</span>';
  li.querySelector('.del').onclick = () => li.remove();
  list.appendChild(li);
  input.value = '';
}

addBtn.onclick = addTodo;
input.onkeydown = (e) => { if (e.key === 'Enter') addTodo(); };`);
    } else if (type === 'animation') {
      setHtmlCode(`<canvas id="canvas" width="400" height="300"></canvas>`);
      setCssCode(`body { margin: 0; display: flex; justify-content: center; padding: 20px; }
canvas { border: 1px solid #e5e7eb; border-radius: 8px; background: #0f172a; }`);
      setJsCode(`const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const particles = [];

for (let i = 0; i < 50; i++) {
  particles.push({
    x: Math.random() * 400,
    y: Math.random() * 300,
    r: Math.random() * 3 + 1,
    dx: (Math.random() - 0.5) * 2,
    dy: (Math.random() - 0.5) * 2,
  });
}

function animate() {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.1)';
  ctx.fillRect(0, 0, 400, 300);

  particles.forEach(p => {
    p.x += p.dx;
    p.y += p.dy;
    if (p.x < 0 || p.x > 400) p.dx *= -1;
    if (p.y < 0 || p.y > 300) p.dy *= -1;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = '#60a5fa';
    ctx.fill();
  });

  requestAnimationFrame(animate);
}
animate();`);
    } else if (type === 'form') {
      setHtmlCode(`<form id="form" class="form">
  <h2>Contact Form</h2>
  <label>Name</label>
  <input type="text" id="name" placeholder="Your name" required />
  <label>Email</label>
  <input type="email" id="email" placeholder="you@example.com" required />
  <label>Message</label>
  <textarea id="msg" rows="3" placeholder="Write something..."></textarea>
  <button type="submit">Send</button>
  <div id="result"></div>
</form>`);
      setCssCode(`.form {
  font-family: system-ui, sans-serif;
  max-width: 400px; margin: 20px auto; padding: 20px;
}
h2 { color: #1f2937; margin-bottom: 16px; }
label { display: block; font-size: 13px; font-weight: 600; color: #374151; margin: 12px 0 4px; }
input, textarea {
  width: 100%; padding: 10px; border: 1px solid #d1d5db;
  border-radius: 8px; font-size: 14px; box-sizing: border-box;
}
button {
  margin-top: 16px; padding: 12px 24px; border: none; border-radius: 8px;
  background: #4b5563; color: white; font-size: 15px; font-weight: 600;
  cursor: pointer; width: 100%;
}
#result { margin-top: 12px; padding: 10px; border-radius: 8px; font-weight: 600; text-align: center; }`);
      setJsCode(`document.getElementById('form').onsubmit = (e) => {
  e.preventDefault();
  const name = document.getElementById('name').value;
  const email = document.getElementById('email').value;
  const result = document.getElementById('result');
  result.style.background = '#f0fdf4';
  result.style.color = '#16a34a';
  result.textContent = 'Thanks ' + name + '! We will reach you at ' + email;
};`);
    }
  };

  const tabs = [
    { key: 'html', label: 'HTML' },
    { key: 'css', label: 'CSS' },
    { key: 'js', label: 'JS' },
  ];

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>HTML / CSS / JS Playground</h2>
        <p className="calculator-description">Write HTML, CSS, and JavaScript with live preview</p>
      </div>

      <div className="calculator-body">
        {/* Editor */}
        <div style={{ background: '#1e293b', borderRadius: '14px', overflow: 'hidden' }}>
          {/* Tab bar */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '8px 12px',
            background: '#334155',
            borderBottom: '1px solid #475569'
          }}>
            <div style={{ display: 'flex', gap: '4px' }}>
              {tabs.map(t => (
                <button
                  key={t.key}
                  onClick={() => setActiveTab(t.key)}
                  style={{
                    padding: '6px 16px',
                    border: 'none',
                    borderRadius: '6px',
                    background: activeTab === t.key ? '#1e293b' : 'transparent',
                    color: activeTab === t.key ? '#fff' : '#94a3b8',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: 600
                  }}
                >{t.label}</button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#94a3b8', cursor: 'pointer' }}>
                <input type="checkbox" checked={autoRun} onChange={(e) => setAutoRun(e.target.checked)} style={{ cursor: 'pointer' }} />
                Auto-run
              </label>
              {!autoRun && (
                <button
                  onClick={runCode}
                  style={{
                    padding: '5px 12px',
                    border: 'none',
                    borderRadius: '6px',
                    background: '#4b5563',
                    color: '#fff',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 600
                  }}
                >Run</button>
              )}
              <button
                onClick={() => setExpandModal(activeTab)}
                style={{
                  padding: '5px 8px',
                  border: '1px solid #475569',
                  borderRadius: '6px',
                  background: 'transparent',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center'
                }}
                title="Expand"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="15 3 21 3 21 9" /><polyline points="9 21 3 21 3 15" />
                  <line x1="21" y1="3" x2="14" y2="10" /><line x1="3" y1="21" x2="10" y2="14" />
                </svg>
              </button>
            </div>
          </div>

          {/* Code area */}
          <textarea
            value={getActiveCode()}
            onChange={(e) => setActiveCode(e.target.value)}
            spellCheck={false}
            style={{
              width: '100%',
              minHeight: '200px',
              padding: '16px',
              background: '#1e293b',
              color: '#e2e8f0',
              border: 'none',
              outline: 'none',
              fontFamily: "'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace",
              fontSize: '14px',
              lineHeight: '1.6',
              resize: 'vertical',
              boxSizing: 'border-box'
            }}
          />
        </div>

        {/* Preview */}
        <div style={{
          border: '1px solid #e5e7eb',
          borderRadius: '12px',
          overflow: 'hidden',
          background: '#fff'
        }}>
          <div style={{
            padding: '8px 16px',
            background: '#f9fafb',
            borderBottom: '1px solid #e5e7eb',
            fontSize: '13px',
            fontWeight: 600,
            color: '#6b7280'
          }}>
            Preview
          </div>
          <iframe
            ref={iframeRef}
            sandbox="allow-scripts"
            style={{
              width: '100%',
              minHeight: '300px',
              border: 'none',
              display: 'block'
            }}
            title="preview"
          />
        </div>
      </div>

      {/* Quick Examples */}
      <div className="quick-examples">
        <p className="examples-title">Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => loadExample('default')}>Hello World</button>
          <button className="example-button" onClick={() => loadExample('todo')}>Todo App</button>
          <button className="example-button" onClick={() => loadExample('animation')}>Canvas Animation</button>
          <button className="example-button" onClick={() => loadExample('form')}>Contact Form</button>
        </div>
      </div>

      {/* Expand Modals */}
      {expandModal && (
        <TextExpandModal
          isOpen={true}
          onClose={() => setExpandModal(null)}
          value={expandModal === 'html' ? htmlCode : expandModal === 'css' ? cssCode : jsCode}
          onChange={(val) => {
            if (expandModal === 'html') setHtmlCode(val);
            else if (expandModal === 'css') setCssCode(val);
            else setJsCode(val);
          }}
          title={`Edit ${expandModal.toUpperCase()}`}
          mode="code"
        />
      )}
    </div>
  );
};

export default HtmlPlayground;
