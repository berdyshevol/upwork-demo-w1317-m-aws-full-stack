'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { isValidZone } from '@/lib/time';

const PREF = 'lm-tz';

/** Update one query param in place — no navigation, no reload. */
export function setQueryParam(key: string, value: string | null) {
  const params = new URLSearchParams(window.location.search);
  if (value) params.set(key, value); else params.delete(key);
  const qs = params.toString();
  window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`);
}

/**
 * Visitor timezone: ?tz= in the URL wins, then the visitor's saved preference,
 * then the browser-detected zone. Returns null until known on the client.
 */
export function useVisitorTz() {
  const params = useSearchParams();
  const fromUrl = params.get('tz');
  const urlTz = isValidZone(fromUrl) ? fromUrl : null;
  const [fallback, setFallback] = useState<string | null>(null);

  useEffect(() => {
    if (urlTz) return;
    let tz: string | null = null;
    try { tz = localStorage.getItem(PREF); } catch { /* private mode */ }
    if (!isValidZone(tz)) tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    setFallback(tz);
  }, [urlTz]);

  const setTz = useCallback((tz: string) => {
    try { localStorage.setItem(PREF, tz); } catch { /* ignore */ }
    setFallback(tz);
    setQueryParam('tz', tz);
  }, []);

  return { tz: urlTz ?? fallback, setTz };
}

export function withTz(href: string, tz: string | null) {
  if (!tz) return href;
  return `${href}${href.includes('?') ? '&' : '?'}tz=${encodeURIComponent(tz)}`;
}
