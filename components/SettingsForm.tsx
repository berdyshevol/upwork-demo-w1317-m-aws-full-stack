'use client';

import { useEffect, useState } from 'react';
import { BYOK_KEY, PROVIDERS, loadByok, type Provider } from '@/lib/byok';
import { Button, Card, Select } from './ui';

export default function SettingsForm() {
  const [provider, setProvider] = useState<Provider>('anthropic');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState(PROVIDERS[0].models[0]);
  const [status, setStatus] = useState<string | null>(null);
  const meta = PROVIDERS.find((p) => p.id === provider)!;

  useEffect(() => {
    const c = loadByok();
    const p = PROVIDERS.find((x) => x.id === c?.provider);
    if (c && p) {
      setProvider(p.id);
      setApiKey(c.apiKey);
      setModel(p.models.includes(c.model) ? c.model : p.models[0]);
    }
  }, []);

  const changeProvider = (id: Provider) => {
    setProvider(id);
    setModel(PROVIDERS.find((p) => p.id === id)!.models[0]);
    setStatus(null);
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem(BYOK_KEY, JSON.stringify({ provider, apiKey: apiKey.trim(), model }));
    setStatus(`Saved. Match notes now use your ${meta.label} key.`);
  };

  const clear = () => {
    localStorage.removeItem(BYOK_KEY);
    setApiKey('');
    setStatus('Key cleared from this browser.');
  };

  return (
    <Card className="mt-6 p-5">
      <form onSubmit={save} className="space-y-4">
        <div>
          <label htmlFor="provider" className="mb-1 block text-sm font-medium">Provider</label>
          <Select id="provider" value={provider} onChange={(e) => changeProvider(e.target.value as Provider)}>
            {PROVIDERS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </Select>
        </div>
        <div>
          <label htmlFor="apikey" className="mb-1 block text-sm font-medium">{meta.label} API key</label>
          <input
            id="apikey"
            type="password"
            autoComplete="off"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder={provider === 'anthropic' ? 'sk-ant-…' : provider === 'openai' ? 'sk-…' : 'AIza…'}
            className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </div>
        <div>
          <label htmlFor="model" className="mb-1 block text-sm font-medium">Model</label>
          <Select id="model" value={model} onChange={(e) => setModel(e.target.value)}>
            {meta.models.map((m, i) => <option key={m} value={m}>{m}{i === 0 ? ' (default)' : ''}</option>)}
          </Select>
        </div>
        <div className="flex gap-2">
          <Button type="submit" disabled={!apiKey.trim()}>Save</Button>
          <Button type="button" variant="outline" onClick={clear}>Clear</Button>
        </div>
        {status && <p role="status" className="text-sm text-emerald-700">{status}</p>}
      </form>
    </Card>
  );
}
