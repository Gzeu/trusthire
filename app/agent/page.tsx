'use client';

import { useCallback, useEffect, useState } from 'react';

type Tab = 'control' | 'personality' | 'memory' | 'analytics';

interface AgentData {
  agent?: { name?: string; status?: string; running?: boolean; currentTasks?: number };
  memory?: Record<string, unknown>;
  personality?: { traits?: Record<string, number>; [key: string]: unknown };
  soul?: Record<string, unknown>;
  capabilities?: string[];
  supportedTaskTypes?: string[];
  statistics?: Record<string, number>;
  performance?: Record<string, number>;
  activity?: { timestamp: string; event: string }[];
  [key: string]: unknown;
}

const CAPABILITIES = [
  'autonomous_analysis',
  'threat_detection',
  'vulnerability_scanning',
  'learning',
  'documentation',
  'security_analysis',
];

const TASK_TYPES = ['security_analysis', 'threat_hunting', 'documentation', 'learning'];

export default function AgentPage() {
  const [tab, setTab] = useState<Tab>('control');
  const [data, setData] = useState<AgentData>({});
  const [showForm, setShowForm] = useState(false);
  const [taskType, setTaskType] = useState('');
  const [priority, setPriority] = useState('medium');
  const [formError, setFormError] = useState('');
  const [command, setCommand] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/ai/agent?view=status', { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (json.success) setData(json.data || {});
      }
    } catch {
      // Polling errors are non-fatal
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    const timer = setInterval(fetchStatus, 4000);
    return () => clearInterval(timer);
  }, [fetchStatus]);

  const postAction = async (payload: Record<string, unknown>) => {
    try {
      const res = await fetch('/api/ai/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (json.success) {
        setStatusMessage(json.data?.message || '');
        await fetchStatus();
      }
    } catch {
      // Keep UI responsive on network errors
    }
  };

  const submitTask = async () => {
    if (!taskType) {
      setFormError('Task type is required');
      return;
    }
    setFormError('');
    await postAction({ action: 'add_task', taskType, priority, data: { timestamp: new Date().toISOString() } });
    setShowForm(false);
    setTaskType('');
  };

  const stats = data.statistics || {};
  const status = data.agent?.status || 'stopped';

  return (
    <main className="min-h-screen bg-slate-50 p-6 text-slate-900">
      <div className="max-w-5xl mx-auto space-y-6">
        <header>
          <h1 className="text-3xl font-bold">Autonomous AI Agent</h1>
          <p className="text-slate-600 mt-2">
            Advanced AI agent with personality, memory, and autonomous capabilities
          </p>
        </header>

        <section className="bg-white rounded-xl border p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span data-testid="agent-status" className="px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
              {status}
            </span>
            <span data-testid="agent-name" className="font-semibold">
              {data.agent?.name || 'TrustHire Autonomous Agent'}
            </span>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => postAction({ action: 'start' })} className="px-4 py-2 bg-green-600 text-white rounded-lg">
              Start Agent
            </button>
            <button type="button" onClick={() => postAction({ action: 'stop' })} className="px-4 py-2 bg-red-600 text-white rounded-lg">
              Stop Agent
            </button>
          </div>
          {statusMessage && <p className="text-sm text-slate-600 w-full">{statusMessage}</p>}
        </section>

        <nav className="flex gap-2 border-b pb-2">
          {(['control', 'personality', 'memory', 'analytics'] as Tab[]).map(t => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-t-lg capitalize ${tab === t ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}
            >
              {t}
            </button>
          ))}
        </nav>

        {tab === 'control' && (
          <div className="space-y-6">
            <section className="bg-white rounded-xl border p-5">
              <h2 className="text-xl font-semibold mb-4">Agent Control</h2>
              <div className="flex flex-wrap gap-3 items-center">
                {!showForm ? (
                  <button type="button" onClick={() => setShowForm(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg">
                    Add Task
                  </button>
                ) : (
                  <button type="button" onClick={() => { setShowForm(false); setFormError(''); }} className="px-4 py-2 bg-slate-200 rounded-lg">
                    Close Task Form
                  </button>
                )}
                <div className="flex gap-2 flex-1 min-w-[260px]">
                  <input
                    type="text"
                    placeholder="Enter a custom command"
                    value={command}
                    onChange={e => setCommand(e.target.value)}
                    className="border rounded-lg px-3 py-2 flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => postAction({ action: 'custom_command', data: { command: command || 'status', parameters: {}, context: {} } })}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg"
                  >
                    Execute
                  </button>
                </div>
              </div>
              {showForm && (
                <div className="mt-4 p-4 bg-slate-50 rounded-lg space-y-3">
                  {formError && <p className="text-red-600 text-sm">{formError}</p>}
                  <div className="flex flex-wrap gap-3">
                    <select name="taskType" value={taskType} onChange={e => setTaskType(e.target.value)} className="border rounded-lg px-3 py-2">
                      <option value="">Select task type</option>
                      {TASK_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <select name="priority" value={priority} onChange={e => setPriority(e.target.value)} className="border rounded-lg px-3 py-2">
                      <option value="low">low</option>
                      <option value="medium">medium</option>
                      <option value="high">high</option>
                    </select>
                    <button type="button" onClick={submitTask} className="px-4 py-2 bg-blue-600 text-white rounded-lg">
                      Add Task
                    </button>
                  </div>
                </div>
              )}
            </section>

            <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white border rounded-xl p-4"><p className="text-sm text-slate-500">Tasks Completed</p><p className="text-2xl font-bold">{stats.tasksCompleted ?? 0}</p></div>
              <div className="bg-white border rounded-xl p-4"><p className="text-sm text-slate-500">Analyses Performed</p><p className="text-2xl font-bold">{stats.analysesPerformed ?? 0}</p></div>
              <div className="bg-white border rounded-xl p-4"><p className="text-sm text-slate-500">Discoveries Made</p><p className="text-2xl font-bold">{stats.discoveriesMade ?? 0}</p></div>
              <div className="bg-white border rounded-xl p-4"><p className="text-sm text-slate-500">Uptime</p><p className="text-2xl font-bold">{stats.uptimeSeconds ?? 0}s</p></div>
            </section>
          </div>
        )}

        {tab === 'personality' && (
          <section className="bg-white rounded-xl border p-5 space-y-4">
            <h2 className="text-xl font-semibold">Agent Personality</h2>
            <div>
              <h3 className="font-semibold">Basic Information</h3>
              <p className="text-slate-600">{data.agent?.name || 'TrustHire Autonomous Agent'}</p>
            </div>
            <div>
              <h3 className="font-semibold">Personality Traits</h3>
              <ul className="list-disc pl-5 text-sm">
                {Object.entries(data.personality?.traits || { analytical: 0.9, cautious: 0.85, creative: 0.7 }).map(([k, v]) => (
                  <li key={k}>{k}: {String(v)}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-semibold">Capabilities</h3>
              <ul className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm">
                {(data.capabilities?.length ? data.capabilities : CAPABILITIES).map(c => (
                  <li key={c} className="bg-slate-100 rounded px-3 py-1 font-mono">{c}</li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {tab === 'memory' && (
          <section className="bg-white rounded-xl border p-5 space-y-4">
            <h2 className="text-xl font-semibold">Agent Memory</h2>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-slate-50 rounded-lg p-4">
                <h3 className="font-semibold">Short-term Memory</h3>
                <p>Conversations: {(data.memory?.conversations as number) ?? 0}</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-4">
                <h3 className="font-semibold">Long-term Memory</h3>
                <p>Current Tasks: {data.agent?.currentTasks ?? 0}</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-4">
                <h3 className="font-semibold">Episodic Memory</h3>
                <p>Recent Findings: {(data.memory?.recentFindings as string[] | undefined)?.length ?? 0}</p>
              </div>
            </div>
          </section>
        )}

        {tab === 'analytics' && (
          <section className="bg-white rounded-xl border p-5 space-y-4">
            <h2 className="text-xl font-semibold">Agent Analytics</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-semibold">Performance Metrics</h3>
                <p>Tasks Completed: {stats.tasksCompleted ?? 0}</p>
                <p>Analyses Performed: {stats.analysesPerformed ?? 0}</p>
                <p>Learning Events: {stats.learningEvents ?? 0}</p>
              </div>
              <div>
                <h3 className="font-semibold">Activity Timeline</h3>
                <ul className="text-sm space-y-1">
                  {(data.activity || []).slice(0, 8).map((a, i) => (
                    <li key={i}>{a.timestamp} — {a.event}</li>
                  ))}
                  {!data.activity?.length && <li>No activity yet</li>}
                </ul>
              </div>
            </div>
            <div>
              <h3 className="font-semibold">Learning Events</h3>
              <p>{stats.learningEvents ?? 0} recorded</p>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
