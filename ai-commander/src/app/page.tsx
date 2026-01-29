'use client';

import { useState, useEffect, useRef } from 'react';

interface Model {
  id: string;
  name: string;
  provider: 'lmstudio' | 'ollama';
  loaded: boolean;
  details?: unknown;
}

interface HealthStatus {
  aider: boolean;
  ollama: boolean;
  lmstudio: boolean;
  models: {
    llama32: boolean;
    llama31: boolean;
  };
}

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<'models' | 'skills' | 'playground'>('models');
  const [models, setModels] = useState<Model[]>([]);
  const [loading, setLoading] = useState(true);
  const [output, setOutput] = useState<string>('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [auditReport, setAuditReport] = useState<string | null>(null);
  const terminalRef = useRef<HTMLPreElement>(null);

  // Playground state
  const [pgModel, setPgModel] = useState<string>('');
  const [pgProvider, setPgProvider] = useState<'ollama' | 'lmstudio'>('ollama');
  const [pgMessages, setPgMessages] = useState<ChatMessage[]>([]);
  const [pgInput, setPgInput] = useState('');

  const fetchModels = async () => {
    try {
      const res = await fetch('/api/models');
      const data = await res.json();
      setModels(data.models || []);

      // Derive simple health from models
      const hasOllama = data.models.some((m: Model) => m.provider === 'ollama');
      const hasLMStudio = data.models.some((m: Model) => m.provider === 'lmstudio');
      const hasLlama32 = data.models.some((m: Model) => m.id.includes('llama3.2'));
      const hasLlama31 = data.models.some((m: Model) => m.id.includes('llama3.1'));

      setHealth(prev => ({
        aider: prev?.aider ?? true, // Assume true if we've run setup
        ollama: hasOllama,
        lmstudio: hasLMStudio,
        models: { llama32: hasLlama32, llama31: hasLlama31 }
      }));
    } catch (e) {
      console.error('Failed to fetch models', e);
    } finally {
      setLoading(false);
    }
  };

  const fetchReport = async () => {
    try {
      const res = await fetch('/api/report');
      if (res.ok) {
        const data = await res.json();
        setAuditReport(data.content);
      }
    } catch (e) {
      console.error('Failed to fetch report', e);
    }
  };

  useEffect(() => {
    fetchModels();
    fetchReport();
    const interval = setInterval(fetchModels, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [output]);

  const handleManage = async (action: 'load' | 'unload', key: string) => {
    setIsExecuting(true);
    const timestamp = new Date().toLocaleTimeString();
    setOutput(prev => prev + `\n[${timestamp}] Executing ${action} for ${key}...`);
    try {
      const res = await fetch('/api/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, key }),
      });
      const data = await res.json();
      setOutput(prev => prev + `\n${data.stdout || data.error || 'Action completed.'}`);
      fetchModels();
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      setOutput(prev => prev + `\nError: ${message}`);
    } finally {
      setIsExecuting(false);
    }
  };

  const runSkill = async (skill: string, args: Record<string, unknown> = {}) => {
    setIsExecuting(true);
    const timestamp = new Date().toLocaleTimeString();
    setOutput(prev => prev + `\n[${timestamp}] Launching skill: ${skill}...`);
    try {
      const res = await fetch('/api/skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skill, args }),
      });
      const data = await res.json();
      setOutput(prev => prev + `\n${data.stdout || data.error || 'Skill completed.'}`);
      if (skill === 'audit') fetchReport();
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      setOutput(prev => prev + `\nError: ${message}`);
    } finally {
      setIsExecuting(false);
    }
  };

  const runTask = async (task: string) => {
    setIsExecuting(true);
    const timestamp = new Date().toLocaleTimeString();
    setOutput(prev => prev + `\n[${timestamp}] Running task: ${task}...`);
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task }),
      });
      const data = await res.json();
      setOutput(prev => prev + `\n${data.stdout || data.error || 'Task completed.'}`);
      if (task === 'check' || task === 'setup') fetchModels();
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      setOutput(prev => prev + `\nError: ${message}`);
    } finally {
      setIsExecuting(false);
    }
  };

  const handleSendMessage = async () => {
    if (!pgInput || !pgModel) return;
    const newMessages: ChatMessage[] = [...pgMessages, { role: 'user', content: pgInput }];
    setPgMessages(newMessages);
    setPgInput('');
    setIsExecuting(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: pgProvider, model: pgModel, messages: newMessages }),
      });
      const data = await res.json();
      setPgMessages([...newMessages, { role: 'assistant', content: data.content }]);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      setPgMessages([...newMessages, { role: 'assistant', content: `Error: ${message}` }]);
    } finally {
      setIsExecuting(false);
    }
  };

  const clearTerminal = () => setOutput('');

  return (
    <main style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto', color: '#fff' }}>
      <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', letterSpacing: '-0.03em' }}>
            LOCAL AI <span className="accent-blue">HUB</span>
          </h1>
          <p style={{ opacity: 0.6, fontSize: '1rem' }}>Inference, Skills, & Playground</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <div className="glass-card" style={{ padding: '0.6rem 1.2rem', display: 'flex', alignItems: 'center', gap: '0.6rem', border: '1px solid rgba(0, 255, 136, 0.3)' }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--accent-green)', boxShadow: '0 0 12px var(--accent-green)' }}></div>
            <span style={{ fontSize: '0.9rem', fontWeight: 700, letterSpacing: '0.05em' }}>SYSTEM READY</span>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <nav style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <TabButton active={activeTab === 'models'} onClick={() => setActiveTab('models')}>Models</TabButton>
        <TabButton active={activeTab === 'skills'} onClick={() => setActiveTab('skills')}>Skill Explorer</TabButton>
        <TabButton active={activeTab === 'playground'} onClick={() => setActiveTab('playground')}>Playground</TabButton>
      </nav>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem' }}>
        <section>
          {activeTab === 'models' && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 600 }}>Model Universe</h2>
                <span style={{ fontSize: '0.8rem', opacity: 0.4 }}>{models.length} Models Detected</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {loading ? (
                  <div className="glass-card" style={{ padding: '2rem', textAlign: 'center', gridColumn: '1/-1' }}>
                    <p className="accent-blue" style={{ fontWeight: 600 }}>Scanning local inference endpoints...</p>
                  </div>
                ) : models.map((model) => (
                  <ModelCard key={model.id} model={model} isExecuting={isExecuting} onManage={handleManage} />
                ))}
              </div>
            </>
          )}

          {activeTab === 'skills' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                <div className="glass-card" style={{ padding: '2rem' }}>
                  <h3>Senior Dev Audit</h3>
                  <p style={{ opacity: 0.6, fontSize: '0.9rem', margin: '1rem 0' }}>Analyze code against best practices (RSC, security, performance).</p>
                  <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.5rem' }}>Audit Target Model:</label>
                  <select
                    style={{ background: '#111', color: '#fff', border: '1px solid #333', padding: '0.5rem', width: '100%', borderRadius: '4px', marginBottom: '1.5rem' }}
                    onChange={(e) => setPgModel(e.target.value)}
                  >
                    {models.filter(m => m.loaded || m.provider === 'ollama').map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                  <button className="primary" style={{ width: '100%' }} onClick={() => runSkill('audit', { model: pgModel, strict: true })}>Launch Audit</button>
                </div>

                <div className="glass-card" style={{ padding: '2rem' }}>
                  <h3>System Benchmark</h3>
                  <p style={{ opacity: 0.6, fontSize: '0.9rem', margin: '1rem 0' }}>Measure tokens/sec and latency across all active models.</p>
                  <button className="secondary" style={{ width: '100%', marginTop: 'auto' }} onClick={() => runSkill('benchmark')}>Run Benchmarks</button>
                </div>
              </div>

              {auditReport && (
                <div className="glass-card" style={{ padding: '2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h3 className="accent-blue">Latest Audit Report</h3>
                    <button style={{ fontSize: '0.7rem', opacity: 0.5 }} onClick={() => setAuditReport(null)}>HIDE</button>
                  </div>
                  <pre style={{ background: '#000', padding: '1rem', borderRadius: '8px', fontSize: '0.85rem', whiteSpace: 'pre-wrap', maxHeight: '500px', overflowY: 'auto' }}>
                    {auditReport}
                  </pre>
                </div>
              )}
            </div>
          )}

          {activeTab === 'playground' && (
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: '600px' }}>
              <div style={{ padding: '1rem', borderBottom: '1px solid #222', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <select
                  value={pgProvider}
                  onChange={(e) => setPgProvider(e.target.value as 'ollama' | 'lmstudio')}
                  style={{ background: '#111', color: '#fff', border: '1px solid #333' }}
                >
                  <option value="ollama">Ollama</option>
                  <option value="lmstudio">LM Studio</option>
                </select>
                <select
                  style={{ background: '#111', color: '#fff', border: '1px solid #333', flex: 1 }}
                  onChange={(e) => setPgModel(e.target.value)}
                  value={pgModel}
                >
                  <option value="">Select a model...</option>
                  {models.filter(m => m.provider === pgProvider).map(m => (
                    <option key={m.id} value={m.id}>{m.name} {m.loaded ? ' (Loaded)' : ''}</option>
                  ))}
                </select>
                <button onClick={() => setPgMessages([])} style={{ fontSize: '0.8rem', opacity: 0.5 }}>Reset</button>
              </div>

              <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {pgMessages.length === 0 && <p style={{ opacity: 0.3, textAlign: 'center', marginTop: '20%' }}>Start a conversation with your local model...</p>}
                {pgMessages.map((msg, i) => (
                  <div key={i} style={{
                    alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                    maxWidth: '80%',
                    padding: '0.8rem 1.2rem',
                    borderRadius: '16px',
                    background: msg.role === 'user' ? 'var(--accent-blue)' : '#222',
                    color: '#fff'
                  }}>
                    {msg.content}
                  </div>
                ))}
                {isExecuting && <div style={{ alignSelf: 'flex-start', opacity: 0.5 }}>Thinking...</div>}
              </div>

              <div style={{ padding: '1.5rem', borderTop: '1px solid #222', display: 'flex', gap: '1rem' }}>
                <input
                  type="text"
                  value={pgInput}
                  onChange={(e) => setPgInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Type a message..."
                  style={{ flex: 1, background: '#111', border: '1px solid #333', color: '#fff', padding: '0.8rem', borderRadius: '8px' }}
                />
                <button className="primary" onClick={handleSendMessage} disabled={isExecuting}>Send</button>
              </div>
            </div>
          )}
        </section>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="glass-card" style={{ padding: '1rem' }}>
            <h3 style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>Health Center</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <HealthItem label="Ollama" status={health?.ollama} />
              <HealthItem label="LM Studio" status={health?.lmstudio} />
              <HealthItem label="Aider" status={health?.aider} />
            </div>
            <button className="secondary" style={{ width: '100%', padding: '4px', fontSize: '0.7rem', marginTop: '1rem' }} onClick={() => runTask('check')}>RUN HEALTH CHECK</button>
          </div>

          <div className="glass-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ padding: '1rem', borderBottom: '1px solid #222', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.7rem', opacity: 0.5 }}>RUNTIME LOGS</span>
              <button onClick={clearTerminal} style={{ fontSize: '0.5rem' }}>CLEAR</button>
            </div>
            <pre ref={terminalRef} style={{ padding: '1rem', flex: 1, overflowY: 'auto', fontSize: '0.75rem', background: '#000', margin: 0, fontFamily: 'monospace' }}>
              {output || '> Ready...'}
            </pre>
          </div>
        </aside>
      </div>

      <footer style={{ marginTop: '4rem', opacity: 0.2, fontSize: '0.8rem', textAlign: 'center', paddingBottom: '2rem' }}>
        AI COMMANDER CORE • SCALE LOCAL INFERENCE • VER 1.1
      </footer>

      <style jsx>{`
        @keyframes blink {
          50% { opacity: 0; }
        }
        .accent-blue { color: var(--accent-blue); }
        select { outline: none; transition: border 0.3s; }
        select:focus { border-color: var(--accent-blue) !important; }
      `}</style>
    </main>
  );
}

interface TabButtonProps {
  children: React.ReactNode;
  active: boolean;
  onClick: () => void;
}

function TabButton({ children, active, onClick }: TabButtonProps) {
  return (
    <button
      onClick={onClick}
      style={{
        background: active ? 'rgba(0, 163, 255, 0.1)' : 'transparent',
        color: active ? 'var(--accent-blue)' : '#888',
        border: active ? '1px solid var(--accent-blue)' : '1px solid transparent',
        transition: 'all 0.3s'
      }}
    >
      {children}
    </button>
  );
}

interface ModelCardProps {
  model: Model;
  isExecuting: boolean;
  onManage: (action: 'load' | 'unload', key: string) => void;
}

function ModelCard({ model, isExecuting, onManage }: ModelCardProps) {
  return (
    <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
        <span className="status-badge" style={{
          background: model.provider === 'lmstudio' ? 'rgba(0, 163, 255, 0.1)' : 'rgba(0, 255, 136, 0.1)',
          color: model.provider === 'lmstudio' ? 'var(--accent-blue)' : 'var(--accent-green)',
          border: `1px solid ${model.provider === 'lmstudio' ? 'rgba(0, 163, 255, 0.2)' : 'rgba(0, 255, 136, 0.2)'}`
        }}>
          {model.provider}
        </span>
        {model.loaded ? (
          <span className="status-badge online" style={{ boxShadow: '0 0 10px rgba(0, 255, 136, 0.2)' }}>Active</span>
        ) : (
          <span className="status-badge offline">Standby</span>
        )}
      </div>

      <h3 style={{ marginBottom: '0.5rem', fontSize: '1.1rem' }}>{model.name}</h3>
      <code style={{ fontSize: '0.7rem', opacity: 0.4, marginBottom: '1.5rem', background: 'rgba(255,255,255,0.05)', padding: '4px 8px', borderRadius: '4px', wordBreak: 'break-all' }}>
        {model.id}
      </code>

      <div style={{ marginTop: 'auto' }}>
        {model.provider === 'lmstudio' && (
          <button
            className={model.loaded ? 'secondary' : 'primary'}
            style={{ width: '100%', padding: '10px' }}
            onClick={() => onManage(model.loaded ? 'unload' : 'load', model.id)}
            disabled={isExecuting}
          >
            {model.loaded ? 'Unload Model' : 'Load into Memory'}
          </button>
        )}

        {model.provider === 'ollama' && (
          <button className="secondary" style={{ width: '100%', cursor: 'default', opacity: 0.8 }} disabled>
            Auto-scaling
          </button>
        )}
      </div>
    </div>
  );
}

interface HealthItemProps {
  label: string;
  status: boolean | undefined;
}

function HealthItem({ label, status }: HealthItemProps) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
      <span style={{ opacity: 0.6 }}>{label}</span>
      <div style={{ width: 8, height: 8, borderRadius: '50%', background: status ? 'var(--accent-green)' : '#333' }}></div>
    </div>
  );
}
