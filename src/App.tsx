import React, { useRef, useState, useCallback } from 'react';
import './App.css';

interface CapturedFace {
  id: string;
  timestamp: Date;
  imageData: string;
}

const App: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [capturedFaces, setCapturedFaces] = useState<CapturedFace[]>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const startCamera = useCallback(async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
      }
    } catch (err) {
      setError('Camera access denied');
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (videoRef.current?.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
      setCameraActive(false);
    }
  }, []);

  const captureFace = useCallback(() => {
    if (!videoRef.current) return;

    const canvas = document.createElement('canvas');
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);
    setCapturedFaces([...capturedFaces, {
      id: `face_${Date.now()}`,
      timestamp: new Date(),
      imageData: canvas.toDataURL('image/jpeg', 0.95),
    }]);
  }, [capturedFaces]);

  const downloadFace = (face: CapturedFace) => {
    const link = document.createElement('a');
    link.href = face.imageData;
    link.download = `FaceID_${face.timestamp.getTime()}.jpg`;
    link.click();
  };

  const latestFace = capturedFaces.length > 0 ? capturedFaces[capturedFaces.length - 1] : null;

  return (
    <div className="app">
      <div className="bg-animation"></div>
      <div className="bg-gradient"></div>

      <header className="header-advanced">
        <div className="header-container">
          <div className="header-left">
            <div className="logo-advanced">
              <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                <circle cx="50" cy="50" r="45" stroke="#00ff88" strokeWidth="2" fill="none"/>
                <circle cx="35" cy="40" r="6" fill="#00ff88"/>
                <circle cx="65" cy="40" r="6" fill="#00ff88"/>
                <path d="M 35 60 Q 50 70 65 60" stroke="#00ff88" strokeWidth="3" fill="none" strokeLinecap="round"/>
              </svg>
            </div>
            <div>
              <h1 className="main-title">
                <span className="title-gradient">Face</span>ID
              </h1>
              <p className="subtitle-text">Advanced Facial Recognition & Capture System</p>
            </div>
          </div>
          <div className="header-stats">
            <div className="stat">
              <span className="stat-number">{capturedFaces.length}</span>
              <span className="stat-label">Captures</span>
            </div>
            <div className="stat">
              <span className="stat-number">{cameraActive ? '✓' : '○'}</span>
              <span className="stat-label">Status</span>
            </div>
          </div>
        </div>
      </header>

      <main className="main-content">
        <div className="panel-left">
          <div className="card card-elevated camera-section">
            <div className="card-label">Live Feed</div>
            <div className="camera-wrapper">
              {!cameraActive && !error && (
                <div className="camera-placeholder">
                  <div className="placeholder-icon">📷</div>
                  <p>Camera Inactive</p>
                  <span>Click "Start Capture" below</span>
                </div>
              )}
              {error && (
                <div className="camera-error">
                  <div className="error-icon">⚠️</div>
                  <p>{error}</p>
                </div>
              )}
              {cameraActive && (
                <>
                  <video ref={videoRef} autoPlay playsInline muted className="video-stream" />
                  <div className="camera-overlay">
                    <div className="recording-indicator">
                      <span className="pulse"></span>
                      <span>LIVE</span>
                    </div>
                    <div className="face-guide">
                      <svg viewBox="0 0 300 300">
                        <circle cx="150" cy="150" r="80" fill="none" stroke="#00ff88" strokeWidth="2" strokeDasharray="10,10"/>
                      </svg>
                      <p>Center Your Face</p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="controls-advanced">
            {!cameraActive ? (
              <button onClick={startCamera} className="btn btn-primary btn-large">
                <span className="btn-icon">▶</span>
                <span className="btn-text">START CAPTURE</span>
                <span className="btn-shine"></span>
              </button>
            ) : (
              <div className="btn-group-horizontal">
                <button onClick={captureFace} className="btn btn-success btn-large">
                  <span className="btn-icon">📸</span>
                  <span className="btn-text">CAPTURE</span>
                </button>
                <button onClick={stopCamera} className="btn btn-danger btn-large">
                  <span className="btn-icon">⏹</span>
                  <span className="btn-text">STOP</span>
                </button>
              </div>
            )}
          </div>

          {latestFace && (
            <div className="card card-elevated latest-section">
              <div className="card-label">Latest Capture</div>
              <div className="latest-image-wrapper">
                <img src={latestFace.imageData} alt="latest" className="latest-image" />
                <div className="image-overlay-info">
                  <span className="capture-time">
                    🕐 {latestFace.timestamp.toLocaleTimeString()}
                  </span>
                </div>
              </div>
              <div className="latest-actions">
                <button onClick={() => downloadFace(latestFace)} className="btn btn-outline">
                  <span>⬇</span> Download
                </button>
                <button onClick={() => setCapturedFaces(capturedFaces.slice(0, -1))} className="btn btn-outline-danger">
                  <span>✕</span> Remove
                </button>
              </div>
            </div>
          )}
        </div>

        {capturedFaces.length > 0 && (
          <div className="panel-right">
            <div className="card card-elevated gallery-section">
              <div className="gallery-header">
                <h2>Photo Gallery</h2>
                <div className="gallery-info">
                  <span className="count-badge">{capturedFaces.length}</span>
                </div>
              </div>

              <div className="gallery-grid">
                {capturedFaces.map((face, index) => (
                  <div
                    key={face.id}
                    className="gallery-item"
                    onMouseEnter={() => setHoveredId(face.id)}
                    onMouseLeave={() => setHoveredId(null)}
                  >
                    <div className="item-number">{capturedFaces.length - index}</div>
                    <img src={face.imageData} alt={`photo-${index}`} className="item-image" />
                    <div className={`item-overlay ${hoveredId === face.id ? 'active' : ''}`}>
                      <p className="item-time">{face.timestamp.toLocaleTimeString()}</p>
                      <div className="item-actions">
                        <button
                          onClick={() => downloadFace(face)}
                          className="action-btn action-download"
                          title="Download"
                        >
                          ⬇
                        </button>
                        <button
                          onClick={() => setCapturedFaces(capturedFaces.filter(f => f.id !== face.id))}
                          className="action-btn action-delete"
                          title="Delete"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button onClick={() => setCapturedFaces([])} className="btn btn-clear-all">
                Clear All Gallery
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="footer-stats">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📸</div>
            <div className="stat-content">
              <span className="stat-value">{capturedFaces.length}</span>
              <span className="stat-name">Total Captures</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⚡</div>
            <div className="stat-content">
              <span className="stat-value">{cameraActive ? 'Active' : 'Ready'}</span>
              <span className="stat-name">System Status</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🎯</div>
            <div className="stat-content">
              <span className="stat-value">HD</span>
              <span className="stat-name">Image Quality</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✓</div>
            <div className="stat-content">
              <span className="stat-value">Secure</span>
              <span className="stat-name">Local Storage</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;