import { useState, Suspense, Component, type ReactNode, type ErrorInfo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, Loader } from '@react-three/drei';
import * as THREE from 'three';
import FileSystem from './components/FileSystem';
import { type FileNode } from './types';
import './index.css';

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean, error: Error | null }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 20, background: '#222', color: '#f55', height: '100vh', whiteSpace: 'pre-wrap' }}>
          <h1>Something went wrong.</h1>
          <p>{this.state.error?.toString()}</p>
        </div>
      );
    }

    return this.props.children;
  }
}

function App() {
  const [path, setPath] = useState('C:/'); // Default path
  const [data, setData] = useState<FileNode | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleScan = async (overridePath?: string) => {
    const targetPath = (typeof overridePath === 'string' && overridePath) ? overridePath : path;
    setLoading(true);
    setError(null);
    try {
      // Assume backend is on port 8000
      const res = await fetch(`http://127.0.0.1:8000/api/scan?path=${encodeURIComponent(targetPath)}`);
      if (!res.ok) throw new Error('Scan failed');
      const json = await res.json();
      setData(json);
      if (typeof overridePath === 'string' && overridePath) setPath(overridePath); // Synchronize state
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ErrorBoundary>
      <div className="ui-panel">
        <h2 style={{ marginTop: 0 }}>Storage Universe</h2>
        <input
          type="text"
          value={path}
          onChange={(e) => setPath(e.target.value)}
          placeholder="Path to scan (e.g. C:/)"
        />
        <button onClick={() => handleScan()} disabled={loading}>
          {loading ? 'Scanning...' : 'Scan Directory'}
        </button>
        {error && <p style={{ color: 'red' }}>{error}</p>}

        <div style={{ marginTop: '20px', fontSize: '12px', color: '#aaa' }}>
          <strong>Key:</strong><br />
          <span style={{ color: '#ffbd2e' }}>●</span> Folder<br />
          <span style={{ color: '#ff5555' }}>●</span> Video<br />
          <span style={{ color: '#50fa7b' }}>●</span> Image<br />
          <span style={{ color: '#f1fa8c' }}>●</span> Audio<br />
          <span style={{ color: '#8be9fd' }}>●</span> Code<br />
        </div>
      </div>


      <Canvas camera={{ position: [50, 50, 50], fov: 60 }} dpr={[1, 2]}>
        <color attach="background" args={['#050510']} />

        <Suspense fallback={null}>
          <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} />
          <ambientLight intensity={0.5} />
          <pointLight position={[-10, -10, -10]} intensity={0.5} />

          {data && <FileSystem node={data} onNavigate={(p) => handleScan(p)} />}

          <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        </Suspense>

        <OrbitControls makeDefault />
      </Canvas>
      <Loader />

    </ErrorBoundary>
  );
}

export default App;
