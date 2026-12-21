import { useRef, useState } from 'react';
import { downloadFile } from '../utils/converters';
import SampleFilesButton from './SampleFilesButton';
import './PhotoEditor.css';

const acceptedImages = 'image/*,.heic,.heif,.tif,.tiff,.avif,.bmp,.svg';

export default function ImagesToPdf() {
  const nextId = useRef(0);
  const [images, setImages] = useState([]);
  const [output, setOutput] = useState(null);
  const [error, setError] = useState('');
  const [working, setWorking] = useState(false);

  function updateImages(nextImages) {
    setImages(nextImages);
    setOutput(null);
    setError('');
  }

  function addImages(files) {
    const added = Array.from(files, (file) => ({ file, id: nextId.current++ }));
    if (added.length) updateImages([...images, ...added]);
  }

  function moveImage(index, offset) {
    const next = [...images];
    const target = index + offset;
    [next[index], next[target]] = [next[target], next[index]];
    updateImages(next);
  }

  async function createPdf() {
    setWorking(true);
    setError('');
    setOutput(null);
    try {
      const { imagesToPdf } = await import('../utils/batchImagePdf');
      setOutput(await imagesToPdf(images.map(({ file }) => file)));
    } catch (reason) {
      setError(reason.message);
    } finally {
      setWorking(false);
    }
  }

  return (
    <section className="photo-editor">
      <div className="editor-header">
        <h2>Multiple Images to PDF</h2>
        <p>Add photos or scans and arrange them in page order.</p>
      </div>
      <div className="control-group">
        <label htmlFor="pdf-image-files">Add images</label>
        <input id="pdf-image-files" type="file" multiple accept={acceptedImages} onChange={(event) => {
          addImages(event.target.files);
          event.target.value = '';
        }} disabled={working} />
        {!images.length && <SampleFilesButton formats={['png', 'jpeg']} onLoad={addImages}
          label="Try sample images" className="btn-secondary" />}
      </div>
      {images.length > 0 && (
        <ol>
          {images.map(({ file, id }, index) => (
            <li key={id}>
              <div className="top-actions">
                <span style={{ overflowWrap: 'anywhere' }}>{file.name}</span>
                <div className="right-actions">
                  <button type="button" className="btn-secondary" disabled={working || index === 0}
                    onClick={() => moveImage(index, -1)} aria-label={`Move page ${index + 1} up`}>Up</button>
                  <button type="button" className="btn-secondary" disabled={working || index === images.length - 1}
                    onClick={() => moveImage(index, 1)} aria-label={`Move page ${index + 1} down`}>Down</button>
                  <button type="button" className="btn-secondary" disabled={working}
                    onClick={() => updateImages(images.filter((image) => image.id !== id))}
                    aria-label={`Remove page ${index + 1}`}>Remove</button>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
      <div className="top-actions">
        <button type="button" className="btn-apply" disabled={!images.length || working} onClick={createPdf}>
          {working ? 'Creating PDF…' : 'Create PDF'}
        </button>
        {output && (
          <button type="button" className="btn-secondary" onClick={() => downloadFile(output, 'images.pdf')}>Download PDF</button>
        )}
      </div>
      {error && <p className="message error" role="alert">{error}</p>}
    </section>
  );
}
