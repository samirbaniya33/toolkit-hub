import { useState, useRef, useEffect } from 'react';
import SampleFilesButton from './SampleFilesButton';
import './PhotoEditor.css'; // Reusing styles

const VideoFrameExtractor = () => {
    const [videoUrl, setVideoUrl] = useState(null);
    const [capturedFrames, setCapturedFrames] = useState([]);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const videoRef = useRef(null);
    const canvasRef = useRef(null);

    useEffect(() => () => {
        if (videoUrl) URL.revokeObjectURL(videoUrl);
    }, [videoUrl]);

    const loadVideo = (file) => {
        if (!file) return;
        setVideoUrl(URL.createObjectURL(file));
        setCapturedFrames([]);
        setCurrentTime(0);
        setDuration(0);
    };

    const captureFrame = () => {
        if (!videoRef.current || !canvasRef.current) return;

        const video = videoRef.current;
        if (video.readyState < 2) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        // Set canvas dimensions to match video
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        // Draw video frame to canvas
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Get data URL
        const dataUrl = canvas.toDataURL('image/jpeg', 0.95);

        setCapturedFrames(prev => [{
            id: Date.now(),
            url: dataUrl,
            timestamp: video.currentTime,
            name: `frame_${video.currentTime.toFixed(2).replace('.', '_')}.jpg`
        }, ...prev]);
    };

    const handleTimeUpdate = () => {
        if (videoRef.current) {
            setCurrentTime(videoRef.current.currentTime);
        }
    };

    const handleLoadedMetadata = () => {
        if (videoRef.current) {
            setDuration(videoRef.current.duration);
        }
    };

    const downloadFrame = (frame) => {
        const link = document.createElement('a');
        link.href = frame.url;
        link.download = frame.name;
        link.click();
    };

    const formatTime = (time) => {
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        const ms = Math.floor((time % 1) * 100);
        return `${minutes}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
    };

    return (
        <div className="photo-editor">
            <style>{`
                @media (max-width: 768px) {
                    .video-extractor-grid {
                        grid-template-columns: 1fr !important;
                    }
                    .video-frames-grid {
                        grid-template-columns: 1fr 1fr !important;
                    }
                }
            `}</style>
            <div className="editor-header">
                <h2>Video Frame Extractor</h2>
                <p>Extract high-quality still images from your videos locally.</p>
            </div>

            <div className="editor-workspace video-extractor-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 2fr) 1fr', gap: '20px' }}>

                {/* Left: Player & Controls */}
                <div className="controls-panel" style={{ height: 'fit-content' }}>

                    {!videoUrl ? (
                        <div className="upload-area" style={{ padding: '60px' }}>
                            <input
                                type="file"
                                accept="video/*"
                                onChange={(event) => loadVideo(event.target.files[0])}
                                style={{ marginBottom: '10px' }}
                            />
                            <p>Select a video file (MP4, WebM, MOV)</p>
                            <SampleFilesButton className="btn-secondary" formats={['video']}
                                label="Try sample video" onLoad={([file]) => loadVideo(file)} />
                        </div>
                    ) : (
                        <div>
                            <video
                                ref={videoRef}
                                src={videoUrl}
                                controls
                                style={{ width: '100%', borderRadius: '8px', background: '#f9fafb' }}
                                onTimeUpdate={handleTimeUpdate}
                                onLoadedMetadata={handleLoadedMetadata}
                                crossOrigin="anonymous"
                            />

                            <div className="control-group" style={{ marginTop: '15px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                                    <span style={{ fontFamily: 'monospace', fontSize: '1.2rem' }}>{formatTime(currentTime)} / {formatTime(duration)}</span>
                                    <button
                                        className="btn-apply"
                                        onClick={captureFrame}
                                        style={{ background: '#3b82f6', border: 'none' }}
                                    >
                                         Capture Frame
                                    </button>
                                </div>
                                <p style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                                    Tip: Pause the video at the exact moment you want to capture.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Hidden Canvas for Processing */}
                    <canvas ref={canvasRef} style={{ display: 'none' }} />

                </div>

                {/* Right: Gallery */}
                <div className="controls-panel" style={{ maxHeight: '80vh', overflowY: 'auto' }}>
                    <h3>Captured Frames ({capturedFrames.length})</h3>

                    {capturedFrames.length === 0 ? (
                        <div style={{ color: '#64748b', textAlign: 'center', padding: '20px' }}>
                            No frames captured yet.
                        </div>
                    ) : (
                        <div className="video-frames-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                            {capturedFrames.map(frame => (
                                <div key={frame.id} className="frame-card" style={{ background: '#f9fafb', padding: '5px', borderRadius: '4px' }}>
                                    <img src={frame.url} alt="captured" style={{ width: '100%', height: 'auto', borderRadius: '2px' }} />
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '5px' }}>
                                        <span style={{ fontSize: '0.7rem', color: '#6b7280' }}>{formatTime(frame.timestamp)}</span>
                                        <button
                                            onClick={() => downloadFrame(frame)}
                                            style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '1rem' }}
                                            title="Download"
                                        >
                                            Download
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default VideoFrameExtractor;
