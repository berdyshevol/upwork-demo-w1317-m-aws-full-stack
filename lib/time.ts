import { DateTime } from 'luxon';

/** Display format shared by the UI and the acceptance tests. */
export const SLOT_FORMAT = 'ccc, LLL d · h:mm a';

export function formatInZone(iso: string, zone: string): string {
  return DateTime.fromISO(iso, { setZone: true }).setZone(zone).setLocale('en-US').toFormat(SLOT_FORMAT);
}

export function zoneAbbrev(iso: string, zone: string): string {
  return DateTime.fromISO(iso, { setZone: true }).setZone(zone).setLocale('en-US').toFormat('ZZZZ');
}

export function isValidZone(zone: string | null | undefined): zone is string {
  if (!zone) return false;
  return DateTime.now().setZone(zone).isValid;
}

export function zoneCity(zone: string): string {
  const last = zone.split('/').pop() ?? zone;
  return last.replace(/_/g, ' ');
}

/** Curated list for the selector; the detected zone is added if missing. */
export const COMMON_ZONES = [
  'America/Los_Angeles',
  'America/Denver',
  'America/Chicago',
  'America/New_York',
  'America/Bogota',
  'America/Mexico_City',
  'America/Sao_Paulo',
  'Europe/London',
  'Europe/Madrid',
  'Europe/Paris',
  'Europe/Berlin',
  'Europe/Rome',
  'Africa/Lagos',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Shanghai',
  'Asia/Tokyo',
  'Australia/Sydney',
  'UTC',
];
