'use client';

import { useState } from 'react';

interface ScanFormProps {
  kind: 'url' | 'github' | 'linkedin' | 'forms';
  title: string;
  description: string;
  label: string;
  placeholder: string;
  apiPath: string;
  fieldName?: string;
}

export default function ScanForm({ kind, title, description, label, placeholder, apiPath, fieldName = 'url' }: ScanFormProps) {
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResult('');
    const trimmed = value.trim();
    if (!trimmed) {
      setError('Please enter a value to scan');
      return;
    }
    if (kind === 'url' && !/^https?:\/\//i.test(trimmed)) {
      setError('Please enter a valid URL');
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(apiPath, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [fieldName]: trimmed, type: kind }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error || 'Scan could not be completed');
      } else {
        setResult(data.summary || data.message || 'Scan completed successfully.');
      }
    } catch {
      setError('Scan service is temporarily unavailable');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 p-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <header>
          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="text-slate-600 mt-2">{description}</p>
        </header>
        <form onSubmit={submit} noValidate className="bg-white border rounded-xl p-6 space-y-4">
          <label htmlFor="scan-input" className="block text-sm font-medium">{label}</label>
          <input
            id="scan-input"
            type={kind === 'url' ? 'url' : 'text'}
            value={value}
            onChange={e => setValue(e.target.value)}
            placeholder={placeholder}
            className="w-full border rounded-lg px-3 py-2"
          />
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          {result && <p role="status" className="text-sm text-green-700">{result}</p>}
          <button type="submit" disabled={busy} className="px-4 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-60">
            {busy ? 'Scanning...' : 'Start Scan'}
          </button>
          <p className="text-xs text-slate-500">
            {'Submitted values are sent to this application\'s server (' + apiPath + ') to perform the security scan.'}
          </p>
        </form>
      </div>
    </main>
  );
}
