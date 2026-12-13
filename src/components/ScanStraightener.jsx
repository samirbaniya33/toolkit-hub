import { useEffect, useRef, useState } from 'react';
import { emptyCrop, initialScanCorners, renderScanPage, validScanCorners } from '../utils/documentScan';

const cornerNames = ['Top left', 'Top right', 'Bottom right', 'Bottom left'];
const keyOffsets = {
  ArrowUp: [0, -1], ArrowRight: [1, 0], ArrowDown: [0, 1], ArrowLeft: [-1, 0],
};

function clamp(value) {
  return Math.max(0, Math.min(1, value));
}

export default function ScanStraightener({ blob, corners, onApply, onCancel }) {
  const [draft, setDraft] = useState(corners ?? initialScanCorners);
  const [previewWidth, setPreviewWidth] = useState(0);
  const [error, setError] = useState(false);
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const dragRef = useRef(null);
  const valid = validScanCorners(draft);

  useEffect(() => {
    let active = true;
    renderScanPage({ blob, crop: emptyCrop, rotation: 0, mode: 'color' }, 640).then((rendered) => {
      if (!active) return;
      const canvas = canvasRef.current;
      canvas.width = rendered.width;
      canvas.height = rendered.height;
      canvas.getContext('2d').drawImage(rendered, 0, 0);
      setPreviewWidth(rendered.width);
    }).catch(() => {
      if (active) setError(true);
    });
    return () => { active = false; };
  }, [blob]);

  function moveCorner(index, getPoint) {
    setDraft((current) => current.map((point, cornerIndex) => {
      if (cornerIndex !== index) return point;
      const { x, y } = getPoint(point);
      return { x: clamp(x), y: clamp(y) };
    }));
  }

  function beginDrag(event, corner) {
    if (event.button !== 0 || dragRef.current) return;
    const bounds = stageRef.current.getBoundingClientRect();
    dragRef.current = {
      id: event.pointerId,
      offsetX: (event.clientX - bounds.left) / bounds.width - corner.x,
      offsetY: (event.clientY - bounds.top) / bounds.height - corner.y,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function dragCorner(event, index) {
    const drag = dragRef.current;
    if (drag?.id !== event.pointerId) return;
    const bounds = stageRef.current.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - drag.offsetX;
    const y = (event.clientY - bounds.top) / bounds.height - drag.offsetY;
    moveCorner(index, () => ({ x, y }));
  }

  function moveWithKey(event, index) {
    const offset = keyOffsets[event.key];
    if (!offset) return;
    event.preventDefault();
    const step = event.shiftKey ? 0.05 : 0.005;
    moveCorner(index, ({ x, y }) => ({ x: x + offset[0] * step, y: y + offset[1] * step }));
  }

  return (
    <section className="scanner-straightener" aria-labelledby="scanner-straightener-title">
      <h4 id="scanner-straightener-title">Straighten page</h4>
      <p>Drag the four handles to the corners of the paper. You can also focus a handle and use the arrow keys.</p>
      {error && <p className="scanner-error" role="alert">The original photo could not be opened.</p>}
      {!previewWidth && !error && <p role="status">Opening photo…</p>}
      <div className="scanner-corner-stage" ref={stageRef} hidden={!previewWidth} style={{ width: previewWidth }}>
        <canvas ref={canvasRef} role="img" aria-label="Original photo for corner selection" />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polygon className={valid ? '' : 'invalid'} points={draft.map(({ x, y }) => `${x * 100},${y * 100}`).join(' ')} />
        </svg>
        {draft.map((corner, index) => (
          <button key={cornerNames[index]} type="button" className="scanner-corner"
            aria-label={`${cornerNames[index]} corner`} style={{ left: `${corner.x * 100}%`, top: `${corner.y * 100}%` }}
            onPointerDown={(event) => beginDrag(event, corner)}
            onPointerMove={(event) => dragCorner(event, index)}
            onLostPointerCapture={() => { dragRef.current = null; }}
            onKeyDown={(event) => moveWithKey(event, index)} />
        ))}
      </div>
      {!valid && <p className="scanner-error" role="status">Keep the four corners in order around the page.</p>}
      <div className="scanner-actions">
        <button type="button" className="btn-apply" disabled={!previewWidth || !valid}
          onClick={() => onApply(draft)}>Apply straightening</button>
        <button type="button" className="btn-secondary" disabled={!previewWidth}
          onClick={() => setDraft(initialScanCorners)}>Reset handles</button>
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
      </div>
    </section>
  );
}
