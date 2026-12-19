
import { AppConfig } from './types';

export const APPS: AppConfig[] = [
  { id: 'calls', label: 'Calls', isEssential: true },
  { id: 'messages', label: 'Messages', isEssential: false },
  { id: 'utilities', label: 'Utilities', isEssential: true },
  { id: 'focus', label: 'Focus Mode', isEssential: true },
];

export const FRICTION_DELAY = 15; // seconds
export const APP_TIME_LIMIT_DEFAULT = 60; // seconds for non-essential core apps
export const UTILITIES_SESSION_LIMIT = 600; // 10 minutes session for everything in Utilities
export const TYPICAL_DAILY_USAGE = 14400; // 4 hours in seconds (avg. phone use)

export const STORAGE_KEY = 'monophone_usage_v1';
