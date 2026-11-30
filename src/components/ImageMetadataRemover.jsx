import { useState, useRef } from 'react';
import './PhotoEditor.css';

const ImageMetadataRemover = () => {
    const [file, setFile] = useState(null);
    const [originalSize, setOriginalSize] = useState(0);
    const [cleanedSize, setCleanedSize] = useState(0);
    const [cleanUrl, setCleanUrl] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [removedTags, setRemovedTags] = useState([]);

    const fileInputRef = useRef(null);

    const handleFileSelect = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            setOriginalSize(selectedFile.size);
            setCleanedSize(0);
            setCleanUrl(null);
            setRemovedTags([]);
        }
    };

    const removeMetadata = async () => {
        if (!file) return;

        setIsProcessing(true);
        const arrayBuffer = await file.arrayBuffer();
        const dataView = new DataView(arrayBuffer);
        const newBytes = [];
        const removedInfo = [];

        // Check if it's a JPEG
        if (dataView.getUint8(0) === 0xFF && dataView.getUint8(1) === 0xD8) {
            // It's a JPEG. Parse segments.
            let offset = 2; // Skip SOI (FF D8)
            newBytes.push(0xFF, 0xD8);

            while (offset < dataView.byteLength) {
                // Check for end of file or invalid marker
                if (offset + 1 >= dataView.byteLength) break;

                const marker1 = dataView.getUint8(offset);
                const marker2 = dataView.getUint8(offset + 1);

                if (marker1 !== 0xFF) {
                    // Not a marker, maybe entropy encoded data (scan), just copy the rest
                    // Actually, after SOS (FF DA), it's all image data until EOI (FF D9)
                    // But we should just copy byte by byte if we lost sync, or just copy the rest of buffer
                    // For simplicity in this viewer-less scrubber, we copy everything else once we hit SOS
                    for (let i = offset; i < dataView.byteLength; i++) {
                        newBytes.push(dataView.getUint8(i));
                    }
                    break;
                }

                if (marker2 === 0xDA) {
                    // SOS (Start of Scan) - image data starts here. Copy the rest and stop.
                    for (let i = offset; i < dataView.byteLength; i++) {
                        newBytes.push(dataView.getUint8(i));
                    }
                    break;
                }

                // Read segment length (2 bytes, big endian)
                if (offset + 3 >= dataView.byteLength) break; // Safety check
                const len = dataView.getUint16(offset + 2, false); // Length includes the 2 bytes for length itself

                // Identify marker type
                // APP1 (Exif) is FF E1
                // APP2 (ICC) is FF E2
                // COM (Comment) is FF FE
                // APP0 (JFIF) is FF E0 - usually keep this
                // APP1 - APP15 are FF E1 - FF EF

                if (marker2 === 0xE1) {
                    removedInfo.push('Exif Data (APP1)');
                    // Skip this segment
                } else if (marker2 === 0xE2) {
                    removedInfo.push('ICC Profile (APP2)'); // Optional: make this togglable? For now, strip for max privacy.
                    // Skip
                } else if (marker2 === 0xFE) {
                    removedInfo.push('User Comment (COM)');
                    // Skip
                } else if (marker2 >= 0xE0 && marker2 <= 0xEF) {
                    // Other APP segments (App0 JFIF usually safe, but others might range)
                    // We keep APP0 (JFIF) usually 0xE0
                    if (marker2 === 0xE0) {
                        // Keep JFIF
                        for (let i = 0; i < len + 2; i++) {
                            newBytes.push(dataView.getUint8(offset + i));
                        }
                    } else {
                        removedInfo.push(`App Segment (APP${marker2 - 0xE0})`);
                        // Skip
                    }
                } else {
                    // Copy other segments (DQT, DHT, SOF0, etc.)
                    for (let i = 0; i < len + 2; i++) {
                        newBytes.push(dataView.getUint8(offset + i));
                    }
                }

                offset += len + 2; // Jump to next marker
            }
        } else {
            // PNG or other. Just warning for now.
            // For PNG, metadata is in 'tEXt', 'zTXt', 'iTXt' chunks.
            // This simple implementation focuses on JPEG.
            removedInfo.push('Format not fully supported for stripping. Copied as-is.');
            for (let i = 0; i < arrayBuffer.byteLength; i++) {
                newBytes.push(dataView.getUint8(i));
            }
        }

        const blob = new Blob([new Uint8Array(newBytes)], { type: file.type });
        setCleanedSize(blob.size);
        setCleanUrl(URL.createObjectURL(blob));
        setRemovedTags(removedInfo);
        setIsProcessing(false);
    };

    const downloadCleanFile = () => {
        if (!cleanUrl) return;
        const link = document.createElement('a');
        link.href = cleanUrl;
        link.download = `clean_${file.name}`;
        link.click();
    };

    return (
        <div className="photo-editor">
            <div className="editor-header">
                <h2>Metadata Scrubber</h2>
                <p>Remove hidden Exif data, GPS location, and camera details from your photos.</p>
            </div>

            <div className="editor-workspace" style={{ display: 'block', maxWidth: '600px', margin: '0 auto' }}>
                <div className="controls-panel" style={{ width: '100%', padding: '30px' }}>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg, image/jpg"
                        onChange={handleFileSelect}
                        style={{ display: 'none' }}
                    />

                    {!file ? (
                        <div
                            className="upload-area"
                            onClick={() => fileInputRef.current?.click()}
                            style={{ border: '2px dashed #6366f1', background: 'rgba(99, 102, 241, 0.1)' }}
                        >
                            <div className="upload-icon"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg></div>
                            <h3>Select JPEG Image</h3>
                            <p>Supports .jpg, .jpeg</p>
                        </div>
                    ) : (
                        <div className="file-preview" style={{ textAlign: 'center' }}>
                            <div style={{ margin: '20px 0', padding: '15px', background: 'rgba(0, 0, 0, 0.03)', borderRadius: '10px' }}>
                                <p style={{ margin: '5px 0', fontSize: '1.1rem', color: '#374151' }}>{file.name}</p>
                                <p style={{ margin: '0', fontSize: '0.9rem', color: '#6b7280' }}>Original Size: {(originalSize / 1024).toFixed(1)} KB</p>
                            </div>

                            {!cleanUrl ? (
                                <button
                                    className="btn-apply"
                                    onClick={removeMetadata}
                                    disabled={isProcessing}
                                    style={{ fontSize: '1.1rem', padding: '12px 30px', background: 'linear-gradient(135deg, #ef4444, #f97316)' }}
                                >
                                    {isProcessing ? 'Scrubbing...' : 'Remove Metadata'}
                                </button>
                            ) : (
                                <div className="result-area">
                                    <div style={{ margin: '20px 0', padding: '15px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '10px' }}>
                                        <h3 style={{ color: '#10b981', margin: '0 0 10px 0' }}>Metadata Removed!</h3>
                                        <p style={{ margin: '5px 0', color: '#6b7280' }}>Values removed:</p>
                                        <ul style={{ listStyle: 'none', padding: 0, color: '#fca5a5' }}>
                                            {removedTags.length > 0 ? removedTags.map((tag, i) => (
                                                <li key={i}>- {tag}</li>
                                            )) : <li>No metadata found to remove.</li>}
                                        </ul>
                                        <p style={{ marginTop: '10px', fontSize: '0.9rem', color: '#6b7280' }}>New Size: {(cleanedSize / 1024).toFixed(1)} KB (Saved {((originalSize - cleanedSize) / 1024).toFixed(1)} KB)</p>
                                    </div>

                                    <div className="action-buttons" style={{ flexDirection: 'row', justifyContent: 'center', gap: '15px' }}>
                                        <button className="btn-download" onClick={downloadCleanFile}>
                                            Download Clean Image
                                        </button>
                                        <button className="btn-secondary" onClick={() => { setFile(null); setCleanUrl(null); }}>
                                            Process Another
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    <div style={{ marginTop: '30px', fontSize: '0.8rem', color: '#64748b', textAlign: 'center' }}>
                        <p><strong>Note:</strong> Currently supports JPEG files. This tool removes Exif (Camera, GPS) and other hidden application data segments.</p>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default ImageMetadataRemover;
