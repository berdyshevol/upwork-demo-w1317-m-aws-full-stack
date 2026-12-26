export type Provider = 'anthropic' | 'openai' | 'google';
export type StoredProvider = Provider | 'mock';

export interface ByokConfig {
  provider: StoredProvider;
  apiKey: string;
  model: string;
}

export const BYOK_KEY = 'byok';
export const BYOK_HINT = 'Choose a provider and paste your API key in Settings to enable live AI.';

export const PROVIDERS: { id: Provider; label: string; models: string[] }[] = [
  { id: 'anthropic', label: 'Anthropic', models: ['claude-haiku-4-5', 'claude-sonnet-4-6', 'claude-opus-4-7'] },
  { id: 'openai', label: 'OpenAI', models: ['gpt-4o-mini', 'gpt-4o', 'o1-mini'] },
  { id: 'google', label: 'Google', models: ['gemini-2.0-flash', 'gemini-2.5-pro'] },
];

export function loadByok(): ByokConfig | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(BYOK_KEY);
    if (!raw) return null;
    const c = JSON.parse(raw) as Partial<ByokConfig>;
    if (!c.provider || !c.apiKey || !c.model) return null;
    return { provider: c.provider, apiKey: c.apiKey, model: c.model };
  } catch {
    return null;
  }
}
