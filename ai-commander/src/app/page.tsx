'use client';

import { useState, useEffect } from 'react';

interface Model {
  id: string;
  name: string;
  provider: 'lmstudio' | 'ollama';
  loaded: boolean;
  details?: any;
}

export default function Home() {
  const [models, setModels] = useState<Model[]>([]);
  const [loading, setLoading] = useState(true);
  const [output, setOutput] = useState<string>('');
  const [isExecuting, setIsExecuting] = useState(false);

  const fetchModels = async () => {
    try {
      const res = await fetch('/api/models');
      const data = await res.json();
      setModels(data.models || []);
    } catch (e) {
      console.error('Failed to fetch models', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchModels();
    const interval = setInterval(fetchModels, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleManage = async (action: 'load' | 'unload', key: string) => {
    setIsExecuting(true);
    setOutput(`Executing ${action} for ${key}...`);
    try {
      const res = await fetch('/api/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, key }),
      });
      const data = await res.json();
      setOutput(data.stdout || data.error || 'Action completed.');
      fetchModels();
    } catch (e: any) {
      setOutput(`Error: ${e.message}`);
    } finally {
      setIsExecuting(false);
    }
  };

  const runTask = async (task: string) => {
    setIsExecuting(true);
    setOutput(`Running task: ${task}...`);
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task }),
      });
      const data = await res.json();
      setOutput(data.stdout || data.error || 'Task completed.');
    } catch (e: any) {
      setOutput(`Error: ${e.message}`);
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <main style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <header style={{ marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
            AI <span className="accent-blue">Command Center</span>
          </h1>
          <p style={{ opacity: 0.6 }}>Local Inference Management & Orchestration</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <div className="glass-card" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-green)' }}></div>
            <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>SYSTEM READY</span>
          </div>
        </div>
      </header>

      <section style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '2rem' }}>
        {/* Models Grid */}
        <div>
          <h2 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', opacity: 0.8 }}>Model Universe</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
            {loading ? (
              <p>Scanning local models...</p>
            ) : models.map((model) => (
              <div key={model.id} className="glass-card" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <span className="status-badge" style={{
                    background: model.provider === 'lmstudio' ? 'rgba(0, 163, 255, 0.1)' : 'rgba(0, 255, 136, 0.1)',
                    color: model.provider === 'lmstudio' ? 'var(--accent-blue)' : 'var(--accent-green)',
                    border: `1px solid ${model.provider === 'lmstudio' ? 'rgba(0, 163, 255, 0.2)' : 'rgba(0, 255, 136, 0.2)'}`
                  }}>
                    {model.provider}
                  </span>
                  {model.loaded && <span className="status-badge online">Active</span>}
                </div>
                <h3 style={{ marginBottom: '0.5rem' }}>{model.name}</h3>
                <p style={{ fontSize: '0.8rem', opacity: 0.5, marginBottom: '1.5rem', wordBreak: 'break-all' }}>{model.id}</p>

                {model.provider === 'lmstudio' && (
                  <button
                    className={model.loaded ? 'secondary' : 'primary'}
                    style={{ width: '100%' }}
                    onClick={() => handleManage(model.loaded ? 'unload' : 'load', model.id)}
                    disabled={isExecuting}
                  >
                    {model.loaded ? 'Unload Model' : 'Load Model'}
                  </button>
                )}

                {model.provider === 'ollama' && (
                  <button className="secondary" style={{ width: '100%', cursor: 'default' }} disabled>
                    Ollama Managed
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Action Panel */}
        <aside>
          <h2 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', opacity: 0.8 }}>Quick Actions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <button className="secondary glass-card" style={{ textAlign: 'left', padding: '1rem' }} onClick={() => runTask('check')}>
              🔍 Check System Health
            </button>
            <button className="secondary glass-card" style={{ textAlign: 'left', padding: '1rem' }} onClick={() => runTask('setup')}>
              🛠️ Run Setup Bootstrap
            </button>
          </div>

          <div className="glass-card" style={{ marginTop: '2rem', padding: '1rem' }}>
            <h3 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', opacity: 0.7 }}>Terminal Output</h3>
            <pre style={{
              fontSize: '0.75rem',
              background: 'rgba(0,0,0,0.3)',
              padding: '0.5rem',
              borderRadius: '4px',
              maxHeight: '300px',
              overflowY: 'auto',
              whiteSpace: 'pre-wrap',
              fontFamily: 'monospace'
            }}>
              {output || 'No output yet...'}
            </pre>
          </div>
        </aside>
      </section>

      <footer style={{ marginTop: '4rem', opacity: 0.3, fontSize: '0.8rem', textAlign: 'center' }}>
        AI Commander v1.0 • Connected to LM Studio 0.4.0+ & Ollama
      </footer>
    </main>
  );
}
