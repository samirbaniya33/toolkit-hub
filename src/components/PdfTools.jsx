import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import SampleFilesButton from './SampleFilesButton';
import './PhotoEditor.css'; // Reusing style

const PdfTools = () => {
    const [mode, setMode] = useState('merge'); // 'merge' or 'split'
    const [files, setFiles] = useState([]);
    const [splitFile, setSplitFile] = useState(null);
    const [splitRange, setSplitRange] = useState('');
    const [processing, setProcessing] = useState(false);

    // --- Merge Logic ---
    const addMergeFiles = (items) => {
        const newFiles = Array.from(items).map(file => ({
            id: Date.now() + Math.random(),
            file,
            name: file.name
        }));
        setFiles((current) => [...current, ...newFiles]);
    };

    const moveFile = (index, direction) => {
        const newFiles = [...files];
        if (direction === 'up' && index > 0) {
            [newFiles[index], newFiles[index - 1]] = [newFiles[index - 1], newFiles[index]];
        } else if (direction === 'down' && index < files.length - 1) {
            [newFiles[index], newFiles[index + 1]] = [newFiles[index + 1], newFiles[index]];
        }
        setFiles(newFiles);
    };

    const removeFile = (index) => {
        setFiles(files.filter((_, i) => i !== index));
    };

    const mergePdfs = async () => {
        if (files.length < 2) {
            alert("Please select at least 2 PDF files to merge.");
            return;
        }
        setProcessing(true);
        try {
            const mergedPdf = await PDFDocument.create();

            for (const item of files) {
                const arrayBuffer = await item.file.arrayBuffer();
                const pdf = await PDFDocument.load(arrayBuffer);
                const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
                copiedPages.forEach((page) => mergedPdf.addPage(page));
            }

            const pdfBytes = await mergedPdf.save();
            downloadBlob(pdfBytes, 'merged_document.pdf');
        } catch (err) {
            console.error(err);
            alert("Error merging PDFs. Ensure files are valid and not encrypted.");
        }
        setProcessing(false);
    };

    // --- Split Logic ---
    const handleSplitUpload = (e) => {
        const file = e.target.files[0];
        if (file) setSplitFile(file);
    };

    const splitPdf = async () => {
        if (!splitFile) return;
        setProcessing(true);
        try {
            const arrayBuffer = await splitFile.arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            const totalPages = pdf.getPageCount();

            // Parse Range (e.g., "1-3, 5")
            const pagesToExtract = parsePageRange(splitRange, totalPages);

            if (pagesToExtract.length === 0) {
                alert("Invalid page range or no pages selected.");
                setProcessing(false);
                return;
            }

            const newPdf = await PDFDocument.create();
            const copiedPages = await newPdf.copyPages(pdf, pagesToExtract);
            copiedPages.forEach((page) => newPdf.addPage(page));

            const pdfBytes = await newPdf.save();
            downloadBlob(pdfBytes, `split_${splitFile.name}`);
        } catch (err) {
            console.error(err);
            alert("Error splitting PDF.");
        }
        setProcessing(false);
    };

    const parsePageRange = (rangeStr, maxPages) => {
        const pages = new Set();
        const parts = rangeStr.split(',').map(s => s.trim());

        parts.forEach(part => {
            if (part.includes('-')) {
                const [start, end] = part.split('-').map(Number);
                if (!isNaN(start) && !isNaN(end)) {
                    for (let i = start; i <= end; i++) {
                        if (i >= 1 && i <= maxPages) pages.add(i - 1); // 0-indexed
                    }
                }
            } else {
                const num = Number(part);
                if (!isNaN(num) && num >= 1 && num <= maxPages) {
                    pages.add(num - 1);
                }
            }
        });
        return Array.from(pages).sort((a, b) => a - b);
    };

    const downloadBlob = (bytes, filename) => {
        const blob = new Blob([bytes], { type: 'application/pdf' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        link.click();
    };

    return (
        <div className="photo-editor">
            <div className="editor-header">
                <h2>PDF Tools</h2>
                <p>Merge, Split, and Organize PDF documents offline.</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '800px', margin: '0 auto' }}>

                <div style={{
                    display: 'inline-flex',
                    border: '1px solid #e5e7eb',
                    borderRadius: '10px',
                    overflow: 'hidden',
                    alignSelf: 'center'
                }}>
                    <button
                        onClick={() => setMode('merge')}
                        style={{
                            padding: '10px 24px',
                            border: 'none',
                            background: mode === 'merge' ? '#4b5563' : 'transparent',
                            color: mode === 'merge' ? '#fff' : '#6b7280',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: 600
                        }}
                    >Merge PDFs</button>
                    <button
                        onClick={() => setMode('split')}
                        style={{
                            padding: '10px 24px',
                            border: 'none',
                            background: mode === 'split' ? '#4b5563' : 'transparent',
                            color: mode === 'split' ? '#fff' : '#6b7280',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: 600
                        }}
                    >Split PDF</button>
                </div>

                <div style={{ padding: '24px', background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px' }}>
                    {mode === 'merge' && (
                        <div>
                            <div className="file-upload-area" style={{ border: '2px dashed #d1d5db', padding: '20px', textAlign: 'center', marginBottom: '20px' }}>
                                <input type="file" accept=".pdf" multiple onChange={(event) => addMergeFiles(event.target.files)} style={{ display: 'none' }} id="merge-upload" />
                                <label htmlFor="merge-upload" className="btn-secondary" style={{ cursor: 'pointer' }}>+ Add PDF Files</label>
                                {!files.length && <SampleFilesButton formats={['pdf', 'pdfAppendix']} onLoad={addMergeFiles}
                                    label="Try sample PDFs" className="btn-secondary" />}
                            </div>

                            {files.length > 0 && (
                                <ul style={{ listStyle: 'none', padding: 0 }}>
                                    {files.map((f, i) => (
                                        <li key={f.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#e2e8f0', padding: '10px', marginBottom: '5px', borderRadius: '4px' }}>
                                            <span style={{ color: '#374151' }}>{i + 1}. {f.name}</span>
                                            <div style={{ display: 'flex', gap: '5px' }}>
                                                <button onClick={() => moveFile(i, 'up')} disabled={i === 0}>Up</button>
                                                <button onClick={() => moveFile(i, 'down')} disabled={i === files.length - 1}>Down</button>
                                                <button onClick={() => removeFile(i)} style={{ color: '#ef4444' }}>Remove</button>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}

                            <button
                                className="btn-apply"
                                onClick={mergePdfs}
                                disabled={files.length < 2 || processing}
                                style={{ width: '100%', marginTop: '20px', opacity: files.length < 2 ? 0.5 : 1 }}
                            >
                                {processing ? 'Merging...' : 'Merge PDFs'}
                            </button>
                        </div>
                    )}

                    {mode === 'split' && (
                        <div>
                            <div style={{ marginBottom: '20px' }}>
                                <input type="file" accept=".pdf" onChange={handleSplitUpload} style={{ display: 'none' }} id="split-upload" />
                                {splitFile ? (
                                    <div style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        padding: '8px 12px',
                                        background: '#f3f4f6',
                                        border: '1px solid #e5e7eb',
                                        borderRadius: '8px',
                                        maxWidth: '100%'
                                    }}>
                                        <label htmlFor="split-upload" style={{ cursor: 'pointer', color: '#374151', fontSize: '14px', wordBreak: 'break-all' }}>
                                            {splitFile.name}
                                        </label>
                                        <button
                                            onClick={() => { setSplitFile(null); setSplitRange(''); }}
                                            style={{
                                                background: 'none',
                                                border: 'none',
                                                color: '#9ca3af',
                                                cursor: 'pointer',
                                                fontSize: '18px',
                                                lineHeight: 1,
                                                padding: '0 2px',
                                                flexShrink: 0
                                            }}
                                        >&times;</button>
                                    </div>
                                ) : (
                                    <label htmlFor="split-upload" style={{
                                        display: 'block',
                                        border: '2px dashed #d1d5db',
                                        borderRadius: '10px',
                                        padding: '24px',
                                        textAlign: 'center',
                                        cursor: 'pointer',
                                        color: '#6b7280',
                                        fontSize: '15px'
                                    }}>
                                        + Upload PDF File
                                    </label>
                                )}
                            </div>

                            {!splitFile && <SampleFilesButton formats={['pdf']} className="btn-secondary" onLoad={([file]) => {
                                setSplitFile(file);
                                setSplitRange('2');
                            }} />}

                            {splitFile && (
                                <div className="control-group">
                                    <label style={{ color: '#374151', marginBottom: '5px', display: 'block' }}>Pages to Extract (e.g. "1-3, 5, 8-10")</label>
                                    <input
                                        type="text"
                                        value={splitRange}
                                        onChange={(e) => setSplitRange(e.target.value)}
                                        placeholder="1, 3-5, 8"
                                        style={{ width: '100%', padding: '10px', background: '#f9fafb', border: '1px solid #e5e7eb', color: '#374151', borderRadius: '4px' }}
                                    />
                                    <p style={{ fontSize: '0.8rem', color: '#6b7280', marginTop: '5px' }}>Enter page numbers or ranges to save the selected pages in one PDF.</p>
                                </div>
                            )}

                            <button
                                className="btn-apply"
                                onClick={splitPdf}
                                disabled={!splitFile || !splitRange || processing}
                                style={{ width: '100%', marginTop: '20px', opacity: (!splitFile || !splitRange) ? 0.5 : 1 }}
                            >
                                {processing ? 'Processing...' : 'Extract Pages'}
                            </button>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default PdfTools;
