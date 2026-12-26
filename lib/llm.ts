'use client';

import { generateText, type LanguageModel } from 'ai';
import { createAnthropic } from '@ai-sdk/anthropic';
import { createOpenAI } from '@ai-sdk/openai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import type { ByokConfig } from './byok';

/**
 * Returns a model bound to the VISITOR's own key. Calls go browser -> provider
 * directly; the key never touches our server and is never logged.
 */
export function getModel(cfg: ByokConfig): LanguageModel {
  const browserOpts = { apiKey: cfg.apiKey, dangerouslyAllowBrowser: true } as { apiKey: string };
  switch (cfg.provider) {
    case 'anthropic':
      return createAnthropic({
        ...browserOpts,
        headers: { 'anthropic-dangerous-direct-browser-access': 'true' },
      })(cfg.model);
    case 'openai':
      return createOpenAI(browserOpts)(cfg.model);
    case 'google':
      return createGoogleGenerativeAI(browserOpts)(cfg.model);
    default:
      throw new Error(`Unknown provider ${cfg.provider}`);
  }
}

/** Single entry point for BYOK generation. `mock` is the deterministic test sentinel. */
export async function generateWithByok(cfg: ByokConfig, prompt: string, mock: () => string): Promise<string> {
  if (cfg.provider === 'mock') return mock();
  const { text } = await generateText({ model: getModel(cfg), prompt, maxOutputTokens: 120 });
  return text.trim();
}
